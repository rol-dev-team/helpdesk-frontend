import React, { useState, useEffect, useContext, useMemo } from "react";
import DataTable from "react-data-table-component";
import { useFormik } from "formik";
import { defaultThemes } from "react-data-table-component";
import { Link, useNavigate } from "react-router-dom";
import moment from "moment";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandshakeSimple } from "@fortawesome/free-solid-svg-icons";
import {
  faBusinessTimeIcon,
  faUserClockIcon,
  faUserTieIcon,
  iconMapping,
  plusIcon,
  refreshIcon,
  USER_TICKET_VALIDATION_MESSAGES,
} from "../../../../data/data";

import { OffcanvasForTicketMerge } from "./../OffcanvasForTicketMerge";
import {
  assignValidationSchema,
  mergeTicketSchema,
} from "./../../../../schema/ValidationSchemas";
import { SelectDropdown } from "../SelectDropdown";
import { OffcanvasForTicketAssign } from "../OffcanvasForTicketAssign";
import {
  fetchAllTeam,
  fetchTeamBySubCategory,
} from "../../../../api/api-client/settings/teamApi";
import {
  errorMessage,
  successMessage,
  warningMessage,
} from "../../../../api/api-config/apiResponseMessage";
import { getStatus } from "../../../../api/api-client/utilityApi";
import {
  assignTeamAndStore,
  changeStatusByStatusIdAndTicketNumber,
  fetchCommentsByTicketNumber,
  fetchSelfTicket,
  isTicketReal,
  selfTicketToTicket,
} from "../../../../api/api-client/ticketApi";
import { userContext } from "../../../context/UserContext";
import { getWarningMessage, truncateString } from "../../../../utils/utility";
import { ExportToExcel } from "../ExportToExcel";
import { useUserRolePermissions } from "../../../custom-hook/useUserRolePermissions";
import { IsLoadingContext } from "../../../context/LoaderContext";
import { text } from "@fortawesome/fontawesome-svg-core";
// import ReactTooltip from "react-tooltip";

export const OpenDataTable = ({
  ticketList,
  setTikcetData,
  activeTab,
  setActiveTab,
  isLoadingTableData,
}) => {
  const { user } = useContext(userContext);
  const navigate = useNavigate();
  const { setIsLoadingContextUpdated } = useContext(IsLoadingContext);
  const { hasPermission } = useUserRolePermissions();
  const [rowsPerPage, setRowsPerPage] = useState(50);

  const [searchText, setSearchText] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [toggledClearRows, setToggleClearRows] = useState(false);
  const [actionButtons, setActionButtons] = useState(false);
  const [statusOptions, setStatusOptions] = useState([]);
  const [statusForAssignOptions, setStatusForAssignOptions] = useState([]);

  const [teamOptions, setTeamOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAssign, setIsLoadingAssign] = useState(false);

  const customStyles = {
    header: {
      style: {
        minHeight: "56px",
      },
    },
    headRow: {
      style: {
        borderTopStyle: "solid",
        borderTopWidth: "1px",
        borderTopColor: defaultThemes.default.divider.default,
        background: "#EBEFF3",
        fontWeight: "bold",
      },
    },
    headCells: {
      style: {
        "&:not(:last-of-type)": {
          borderRightStyle: "solid",
          borderRightWidth: "1px",
          borderRightColor: defaultThemes.default.divider.default,
        },
      },
    },
    rows: {
      style: {
        "&:hover": {
          backgroundColor: "var(--secondary-bg-color)",
          cursor: "pointer",
        },
      },
    },
    cells: {
      style: {
        "&:not(:last-of-type)": {
          borderRightStyle: "solid",
          borderRightWidth: "1px",
          borderRightColor: defaultThemes.default.divider.default,
        },
      },
    },
  };

  const statusColorSet = (Priority) => {
    switch (Priority) {
      case "High":
        return (
          <div>
            <i
              className='bi bi-square-fill me-2'
              style={{
                color: "var(--priority-high-color)",
                fontSize: "8px",
              }}></i>
            {Priority}
          </div>
        );

      case "Low":
        return (
          <div>
            <i
              className='bi bi-square-fill me-2'
              style={{
                color: "var(--priority-low-color)",
                fontSize: "8px",
              }}></i>
            {Priority}
          </div>
        );

      case "Medium":
        return (
          <div>
            <i
              className='bi bi-square-fill me-2'
              style={{
                color: "var(--priority-medium-color)",
                fontSize: "8px",
              }}></i>
            {Priority}
          </div>
        );

      default:
        return Priority;
    }
  };
  // const handleIsTicketReal = (e, tNo) => {
  //   e.preventDefault();

  //   isTicketReal(tNo)
  //     .then((response) => {
  //       if (!response.data.exists) {
  //         return warningMessage({
  //           message: USER_TICKET_VALIDATION_MESSAGES.TICKET_NO_DETAILS,
  //         });
  //       }
  //       navigate(`/admin/ticket-details/${tNo}`);
  //     })
  //     .catch(errorMessage)
  //     .finally(() => {});
  // };

  const handleIsTicketReal = (e, tNo) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      return;
    }

    e.preventDefault();

    isTicketReal(tNo)
      .then((response) => {
        if (!response.data.exists) {
          return warningMessage({
            message: USER_TICKET_VALIDATION_MESSAGES.TICKET_NO_DETAILS,
          });
        }
        navigate(`/admin/ticket-details/${tNo}`);
      })
      .catch(errorMessage)
      .finally(() => {});
  };

  const agentColumns = [
    {
      name: "Ticket No.",
      selector: (row) => row.ticket_number,
      cell: (row) => (
        <div className='w-100' style={{ whiteSpace: "nowrap" }}>
          <a
            href={`/admin/ticket-details/${row.ticket_number}`}
            target='_blank'
            rel='noopener noreferrer'
            className='ticket-link bg-transparent'
            onClick={(e) => handleIsTicketReal(e, row.ticket_number)}>
            <i
              className='bi bi-ticket-detailed me-2'
              style={{
                color: `${row.status_name === "Closed" ? "green" : "#FF3131"} `,
              }}></i>
            <span>{row.ticket_number}</span>

            {row.ticket_partner && (
              <small>
                <i className='fw-normal ms-2' style={{ color: "#00bcd4" }}>
                  Partner
                </i>
              </small>
            )}
          </a>
        </div>
      ),
    },
    {
      name: "Business Entity",
      selector: (row) => row.company_name,
      cell: (row) => <div>{row.company_name}</div>,
      style: { width: "950px", whiteSpace: "nowrap" },
    },

    {
      name: "Raised For",
      selector: (row) => row.client_name,
      cell: (row) => (
        <div>
          <span>{row.client_name}</span>
        </div>
      ),
    },
    {
      name: "SID / UID",
      selector: (row) => row.sid,
      cell: (row) => (
        <div>
          <span>{row.sid ?? "---"}</span>
        </div>
      ),
    },

    {
      name: "Category",
      selector: (row) => row.category_in_english,
      cell: (row) => <div>{statusColorSet(row.category_in_english)}</div>,
    },

    {
      name: "Sub-category",
      selector: (row) => row.sub_category_in_english,
      cell: (row) => (
        <div>
          <i
            className='bi bi-file-text-fill me-2'
            style={{ color: "#1E90FF" }}></i>
          <span>{row.sub_category_in_english}</span>
        </div>
      ),
    },

    {
      name: "Last Comment",
      selector: (row) => row.last_comment,
      cell: (row) => (
        <div title={row.last_comment}>
          {truncateString(row.last_comment, 30)}
        </div>
      ),
    },

    {
      name: "SLA F.Response",
      selector: (row) => row.fr_response_status_name,
      cell: (row) => (
        <div
          className={`rounded text-center d-flex flex-column p-1 ${
            row.fr_response_status_name === "violated"
              ? "bg-danger text-white"
              : row.fr_response_status_name === null
              ? ""
              : "bg-success text-white"
          }`}>
          {row.fr_response_status_name}
          <p>{row.fr_due_time ?? "---"}</p>
        </div>
      ),
    },
    {
      name: "SLA Resolved",
      selector: (row) => row.srv_time_status_name,
      cell: (row) => (
        <div
          className={`rounded d-flex text-center flex-column p-1 ${
            row.srv_time_status_name === "violated"
              ? "bg-danger text-white"
              : row.srv_time_status_name === null
              ? ""
              : "bg-success text-white"
          }`}>
          <p>{row.srv_time_status_name ?? "---"}</p>
          <p>{row.srv_due_time}</p>
        </div>
      ),
    },
    {
      name: "Assigned Team",
      selector: (row) => row.team_name,
      cell: (row) => (
        <div style={{ whiteSpace: "wrap" }}>
          <i className='bi bi-people-fill me-2' style={{ color: "gray" }}></i>
          <span>{row.team_name}</span>
        </div>
      ),
    },

    {
      name: "Age",
      selector: (row) => row.ticket_age,
      cell: (row) => (
        <div style={{ whiteSpace: "nowrap" }}>
          <i className='bi bi-clock me-2' style={{ color: "gray" }}></i>
          <span>{row.ticket_age}</span>
        </div>
      ),
    },

    {
      name: "Status",
      selector: (row) => row.status_name,
      cell: (row) => (
        <div>
          <i
            className={`${iconMapping[row.status_name]} me-2`}
            style={{
              color: `${row.status_name === "Closed" ? "green" : ""}`,
            }}></i>{" "}
          {row.status_name}
        </div>
      ),
    },

    {
      name: "Created By",
      selector: (row) => row.created_by,
      cell: (row) => <div>{row.created_by}</div>,
    },

    ...(activeTab === "closed"
      ? [
          {
            name: "Closed By",
            selector: (row) => row.status_update_by,
            cell: (row) => <div>{row.status_update_by}</div>,
          },
        ]
      : []),
    {
      name: "Created Date",
      selector: (row) => moment(row.created_at).format("lll"),
      cell: (row) => <div>{moment(row.created_at).format("lll")}</div>,
    },
    {
      name: "Last Updated",
      selector: (row) => moment(row.updated_at).format("lll"),
      cell: (row) => <div>{moment(row.updated_at).format("lll")}</div>,
    },
  ];

  const clientColumns = [
    {
      name: "Ticket No.",
      selector: (row) => row.ticket_number,
      cell: (row) => (
        <div className='w-100' style={{ whiteSpace: "nowrap" }}>
          <a
            href={`/admin/ticket-details/${row.ticket_number}`}
            target='_blank'
            rel='noopener noreferrer'
            className='ticket-link bg-transparent'
            onClick={(e) => handleIsTicketReal(e, row.ticket_number)}>
            <i
              className='bi bi-ticket-detailed me-2'
              style={{
                color: `${row.status_name === "Closed" ? "green" : "#FF3131"} `,
              }}></i>
            <span>{row.ticket_number} </span>

            {row.source_type === "Self-Ticket" ? (
              <small>
                <i className='fw-normal ms-2' style={{ color: "#00bcd4" }}>
                  Self
                </i>
              </small>
            ) : (
              ""
            )}
          </a>
        </div>
      ),
    },

    {
      name: "Business Entity",
      selector: (row) => row.company_name,
      cell: (row) => (
        <div style={{ width: "950px", whiteSpace: "nowrap" }}>
          {row.company_name}
        </div>
      ),
    },

    {
      name: "Raised For",
      selector: (row) => row.client_name,
      cell: (row) => (
        <div>
          <span>{row.client_name}</span>
        </div>
      ),
    },

    {
      name: "SID / UID",
      selector: (row) => row.sid,
      cell: (row) => (
        <div>
          <span>{row.sid ?? "---"}</span>
        </div>
      ),
      omit: (row) => row.business_entity_id !== 8,
    },

    {
      name: "Category",
      selector: (row) => row.category_in_english,
      cell: (row) => statusColorSet(row.category_in_english),
    },

    {
      name: "Sub-category",
      selector: (row) => row.sub_category_in_english,
      cell: (row) => (
        <div>
          <i
            className='bi bi-file-text-fill me-2'
            style={{ color: "#1E90FF" }}></i>
          <span>{row.sub_category_in_english}</span>
        </div>
      ),
    },

    {
      name: "Age",
      selector: (row) => row.ticket_age,
      cell: (row) => (
        <div>
          <i className='bi bi-clock me-2' style={{ color: "gray" }}></i>
          <span>{row.ticket_age}</span>
        </div>
      ),
    },

    {
      name: "Status",
      selector: (row) => row.status_name,
      cell: (row) => (
        <div>
          <i
            className={`${iconMapping[row.status_name]} me-2`}
            style={{
              color: `${row.status_name === "Closed" ? "green" : ""}`,
            }}></i>{" "}
          {row.status_name}
        </div>
      ),
    },
    {
      name: "Created By",
      selector: (row) => row.created_by,
      cell: (row) => <div>{row.created_by}</div>,
    },
    ...(activeTab === "closed"
      ? [
          {
            name: "Closed By",
            selector: (row) => row.status_update_by,

            cell: (row) => <div>{row.status_update_by}</div>,
          },
        ]
      : []),
    {
      name: "Created Date",
      selector: (row) => moment(row.created_at).format("lll"),
      cell: (row) => <div>{moment(row.created_at).format("lll")}</div>,
    },
    {
      name: "Last Updated",
      selector: (row) => moment(row.updated_at).format("lll"),
      cell: (row) => <div>{moment(row.updated_at).format("lll")}</div>,
    },
  ];

  const customerColumns = [
    {
      name: "Ticket No.",
      selector: (row) => row.ticket_number,
      cell: (row) => (
        <div className='w-100' style={{ whiteSpace: "nowrap" }}>
          <a
            href={`/admin/ticket-details/${row.ticket_number}`}
            target='_blank'
            rel='noopener noreferrer'
            className='ticket-link bg-transparent'
            onClick={(e) => handleIsTicketReal(e, row.ticket_number)}>
            <i
              className='bi bi-ticket-detailed me-2'
              style={{
                color: `${row.status_name === "Closed" ? "green" : "#FF3131"} `,
              }}></i>
            <span>{row.ticket_number}</span>
          </a>
        </div>
      ),
    },

    // {
    //   name: "Business Entity",
    //   selector: (row) => row.company_name,
    //   cell: (row) => (
    //     <div style={{ width: "950px", whiteSpace: "nowrap" }}>
    //       {row.company_name}
    //     </div>
    //   ),
    // },

    {
      name: "Category",
      selector: (row) => row.category_in_english,
      cell: (row) => statusColorSet(row.category_in_english),
    },

    {
      name: "Sub-category",
      selector: (row) => row.sub_category_in_english,
      cell: (row) => (
        <div>
          <i
            className='bi bi-file-text-fill me-2'
            style={{ color: "#1E90FF" }}></i>
          <span>{row.sub_category_in_english}</span>
        </div>
      ),
    },
    {
      name: "SID / UID",
      selector: (row) => row.sid,
      cell: (row) => (
        <div>
          <span>{row.sid ?? "---"}</span>
        </div>
      ),
      omit: (row) => row.business_entity_id !== 8,
    },
    {
      name: "Age",
      selector: (row) => row.ticket_age,
      cell: (row) => (
        <div>
          <i className='bi bi-clock me-2' style={{ color: "gray" }}></i>
          <span>{row.ticket_age}</span>
        </div>
      ),
    },

    {
      name: "Status",
      selector: (row) => row.status_name,
      cell: (row) => (
        <div>
          <i
            className={`${iconMapping[row.status_name]} me-2`}
            style={{
              color: `${row.status_name === "Closed" ? "green" : ""}`,
            }}></i>{" "}
          {row.status_name}
        </div>
      ),
    },

    {
      name: "Created By",
      selector: (row) => row.created_by,
      cell: (row) => <div>{row.created_by}</div>,
    },
    ...(activeTab === "closed"
      ? [
          {
            name: "Closed By",
            selector: (row) => row.status_update_by,
            cell: (row) => <div>{row.status_update_by}</div>,
          },
        ]
      : []),

    {
      name: "Created Date",
      selector: (row) => moment(row.created_at).format("lll"),
      cell: (row) => <div>{moment(row.created_at).format("lll")}</div>,
    },
    {
      name: "Last Updated",
      selector: (row) => moment(row.updated_at).format("lll"),
      cell: (row) => <div>{moment(row.updated_at).format("lll")}</div>,
    },
  ];

  const filteredData = useMemo(() => {
    return (
      ticketList &&
      ticketList.filter((ticket) => {
        const ticketNumber = String(ticket.ticket_number || "");
        const client_name = (ticket.client_name || "").toLowerCase();
        const category_in_english = (
          ticket.category_in_english || ""
        ).toLowerCase();
        const sub_category_in_english = (
          ticket.sub_category_in_english || ""
        ).toLowerCase();
        const team = (ticket.team_name || "").toLowerCase();
        const created_by = (ticket.created_by || "").toLowerCase();
        const sid = (ticket.sid || "").toLowerCase();
        const closed_by = (ticket.status_update_by || "").toLowerCase();
        const last_comment = (ticket.last_comment || "").toLowerCase();

        const match =
          ticketNumber.includes(searchText) ||
          client_name.includes(searchText.toLowerCase()) ||
          category_in_english.includes(searchText.toLowerCase()) ||
          sub_category_in_english.includes(searchText.toLowerCase()) ||
          team.includes(searchText.toLowerCase()) ||
          created_by.includes(searchText.toLowerCase()) ||
          closed_by.includes(searchText.toLowerCase()) ||
          sid.includes(searchText.toLowerCase()) ||
          last_comment.includes(searchText.toLowerCase());

        return match;
      })
    );
  }, [ticketList, searchText]);

  useEffect(() => {
    fetchAllTeam()
      .then((response) => {
        setTeamOptions(
          response.data.map((option) => ({
            value: option.id,
            label: option.team_name,
          }))
        );
      })
      .catch(errorMessage)
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const fetchStatusOptions = () => {
      getStatus().then((response) => {
        setStatusOptions(response.data);
        setStatusForAssignOptions(
          response.data
            .filter(
              (option) =>
                option.status_name !== "Closed" &&
                option.status_name !== "Request Resolved"
            )
            .map((option) => ({
              value: option.id,
              label: option.status_name,
            }))
        );

        const defaultStatus = response.data.find(
          (option) => option.id === selectedRows[0]?.status_id
        );

        if (defaultStatus) {
          formikAssign.setFieldValue("statusId", defaultStatus.id);
        }
      });
    };

    Promise.all([fetchStatusOptions()])
      .catch(errorMessage)
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleGetRowId = ({ selectedRows }) => {
    setSelectedRows(selectedRows);
  };
  const handleClearRows = () => {
    setToggleClearRows(!toggledClearRows);
  };
  const handleChangeRowsPerPage = (newRowsPerPage) => {
    setRowsPerPage(newRowsPerPage);
  };
  const [primaryIndex, setPrimaryIndex] = useState(null);
  const [markAsReadActionShow, setMarkAsReadActionShow] = useState(false);
  const [selectedMergeTickets, setSelectedMergeTickets] = useState([]);

  const [showOffcanvas, setShowOffcanvas] = useState(false);
  const [showOffcanvasTicketAssign, setShowOffcanvasTicketAssign] =
    useState(false);
  const [offcanvasContent, setOffcanvasContent] = useState("");
  const [offcanvasTitle, setOffcanvasTitle] = useState("");

  const [offcanvasSubTitle, setOffcanvasSubTitle] = useState("");

  const handleShowOffcanvas = (title, text) => {
    setOffcanvasTitle("");
    setOffcanvasSubTitle("");
    setOffcanvasTitle(title);
    setOffcanvasSubTitle(text);
    setShowOffcanvas(true);
  };
  const handleAssignTicket = (title, text) => {
    const warning = getWarningMessage(selectedRows.length);
    if (warning) {
      warningMessage({ message: warning });
      return;
    }

    const selectedTicketNo = selectedRows[0]?.ticket_number;
    if (selectedTicketNo) {
      formikAssign.setFieldValue("ticketNumber", selectedTicketNo);
    }

    setOffcanvasTitle("");
    setOffcanvasSubTitle("");
    setOffcanvasTitle(title);
    setOffcanvasSubTitle(text);
    setShowOffcanvasTicketAssign(true);
  };

  const handleCloseOffcanvas = () => setShowOffcanvas(false);
  const handleTicketAssignCloseOffcanvas = () =>
    setShowOffcanvasTicketAssign(false);

  const options = [
    { value: "ticket-1", label: "ticket-1" },
    { value: "ticket-2", label: "ticket-2" },
    { value: "ticket-3", label: "ticket-3" },
  ];

  const formik = useFormik({
    initialValues: {
      selectedTicket: null, // Initialize with null or appropriate default
    },
    onSubmit: (values) => {
      console.log("Form data:", values);
    },
  });

  const formikAssign = useFormik({
    initialValues: {
      ticketNumber: "",
      userId: user?.id || "",
      teamId: "",
      statusId: 1,
      comment: "",
      attachedFile: "",
      isInternal: 1,
    },

    validationSchema: assignValidationSchema,
    onSubmit: (values, { resetForm }) => {
      const formData = new FormData();
      formData.append("ticketNumber", values.ticketNumber);
      formData.append("userId", values.userId);
      formData.append("teamId", values.teamId);
      formData.append("statusId", values.statusId);
      formData.append("comment", values.comment);
      formData.append("isInternal", values.isInternal);
      if (values.attachedFile) {
        formData.append("attachedFile", values.attachedFile);
      }

      setIsLoadingAssign(true);
      setIsLoadingContextUpdated(true);
      assignTeamAndStore(formData)
        .then((response) => {
          successMessage(response);
        })
        .catch((error) => {
          errorMessage(error);
        })
        .finally(() => {
          setIsLoadingAssign(false);
          setShowOffcanvasTicketAssign(false);
          setToggleClearRows(!toggledClearRows);
          setIsLoadingContextUpdated(false);
          resetForm();
        });
    },
  });

  const handleSelect = (selectedOption) => {
    formik.setFieldValue("selectedTicket", selectedOption);

    // If you need to add selected ticket to the list
    if (selectedOption) {
      setSelectedMergeTickets((prevTickets) => [
        ...prevTickets,
        selectedOption,
      ]);
    }
  };

  const handleRemoveTicket = (index) => {
    setSelectedMergeTickets((prevTickets) =>
      prevTickets.filter((_, i) => i !== index)
    );

    // If the primary item is removed, reset the primaryIndex
    if (primaryIndex === index) {
      setPrimaryIndex(null);
    }
  };

  // Set the primary ticket
  const handleSetPrimary = (index) => {
    setPrimaryIndex(index);
  };

  const handleStatusChange = (status) => {
    const warning = getWarningMessage(selectedRows.length);
    if (warning) {
      warningMessage({ message: warning });
      return;
    }

    // const isClientOrCustomer =
    //   user?.type === "Client" || user?.type === "Customer";
    // const isOwner = selectedRows[0]?.user_id === user?.id;
    // if (isClientOrCustomer && !isOwner) {
    //   return warningMessage({
    //     message: USER_TICKET_VALIDATION_MESSAGES.COLOSE_ALLOW,
    //   });
    // }

    // const isClient = user?.type === "Client";
    // const isSelfTicket = selectedRows?.[0]?.source_type === "Self-Ticket";

    // const loginUserTeamId = user?.user_teams;
    // const canCloseTicket = loginUserTeamId.includes(selectedRows?.[0]?.team_id);
    // if (!canCloseTicket) {
    //   return warningMessage({
    //     message: USER_TICKET_VALIDATION_MESSAGES.COLOSE_ALLOW,
    //   });
    // }

    const isAgent = user?.type === "Agent";
    const isClient = user?.type === "Client";
    const isSelfTicket = selectedRows?.[0]?.source_type === "Self-Ticket";
    if (isAgent && !user?.user_teams?.includes(selectedRows?.[0]?.team_id)) {
      return warningMessage({
        message: USER_TICKET_VALIDATION_MESSAGES.COLOSE_ALLOW,
      });
    }
    if (
      isClient &&
      (!isSelfTicket || selectedRows?.[0]?.team_id !== user?.team_id)
    ) {
      return warningMessage({
        message: USER_TICKET_VALIDATION_MESSAGES.COLOSE_ALLOW,
      });
    }

    setIsLoadingContextUpdated(true);
    const selectedTicketNo = selectedRows[0]?.ticket_number;
    changeStatusByStatusIdAndTicketNumber(status, selectedTicketNo, user?.id)
      .then((response) => {
        successMessage(response);
      })
      .catch(errorMessage)
      .finally(() => {
        setToggleClearRows(!toggledClearRows);
        setIsLoadingContextUpdated(false);
      });
  };

  const handleColumns = () => {
    const columnsMap = {
      Agent: agentColumns,
      Client: clientColumns,
      Customer: customerColumns,
    };

    return columnsMap[user?.type];
  };

  const handleSelfTicket = () => {
    fetchSelfTicket({
      businessEntity: user?.default_entity_id,
      userId: user?.id,
      status: activeTab,
    })
      .then((response) => {
        setTikcetData(response.data);
      })
      .catch(errorMessage)
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleForwardSelfTicket = () => {
    const warning = getWarningMessage(selectedRows.length);
    if (warning) {
      warningMessage({ message: warning });
      return;
    }
    setIsLoadingContextUpdated(true);
    selfTicketToTicket({ ticket_number: selectedRows[0]?.ticket_number })
      .then((response) => {
        successMessage(response);
      })
      .catch(errorMessage)
      .finally(() => {
        setIsLoadingContextUpdated(false);
      });
  };

  const mergeContent = () => {
    return (
      <section>
        <form onSubmit={formik.handleSubmit}>
          <div className='container-fluid'>
            <div className='row'>
              <div className='col-12'>
                <div className='mb-3'>
                  <SelectDropdown
                    placeholder={"Search ticket..."}
                    options={options}
                    value={formik.values.selectedTicket}
                    onChange={handleSelect}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>

        {selectedMergeTickets.map((item, index) => (
          <Link to='#' className='notification-comment' key={index}>
            <div className='container-fluid'>
              <div className='row d-flex align-items-center'>
                <div className='col-1'>
                  <div className=''>
                    <button
                      type='button'
                      className='bg-transparent'
                      onClick={() => handleRemoveTicket(index)}>
                      <i className='bi bi-dash-circle text-danger'></i>
                    </button>
                  </div>
                </div>

                <div className='col-9 ps-0'>
                  <div className='row'>
                    <div className='col-md-12'>
                      <div className='ticket-number'>
                        <p>
                          <i className='bi bi-ticket-detailed me-2'></i>
                          {item.label}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className='row'>
                    <div className='col-md-12'>
                      <div className='description'>
                        <div className=''>
                          <h6>{item.label}</h6>
                        </div>
                        <div className=''>
                          <p>Complaint | Number Replacement Request</p>
                        </div>
                        <small>created 24hr 59m 59s</small>
                      </div>
                    </div>
                  </div>
                </div>
                <div className='col-2'>
                  <div className='d-flex flex-column align-items-center'>
                    <button
                      type='button'
                      className={`bg-transparent ${
                        index === primaryIndex ? "text-success" : ""
                      }`}
                      onClick={() => handleSetPrimary(index)}>
                      {index === primaryIndex ? (
                        <i className='bi bi-check-circle-fill'></i>
                      ) : (
                        <i className='bi bi-circle'></i>
                      )}
                    </button>
                    <p
                      className={`text-success ${
                        index === primaryIndex ? "fw-bold" : ""
                      }`}
                      style={{ width: "48px", height: "30px" }}>
                      {index === primaryIndex ? "Primary" : "Secondary"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </section>
    );
  };

  const ticketAssign = () => {
    return (
      <section>
        <form onSubmit={formikAssign.handleSubmit}>
          <div className='container-fluid'>
            <div className='row'>
              <div className='col-12'>
                <div className='mb-3'>
                  <SelectDropdown
                    id='teamId'
                    placeholder='Select Team'
                    options={teamOptions}
                    value={formikAssign.values.teamId}
                    onChange={(value) => {
                      formikAssign.setFieldValue("teamId", value);
                    }}
                    disabled={isLoading}
                  />
                </div>

                {formikAssign.touched.teamId && formikAssign.errors.teamId ? (
                  <div className='text-danger'>
                    {formikAssign.errors.teamId}
                  </div>
                ) : null}
              </div>
              <div className='col-12'>
                <div className='mb-3'>
                  <SelectDropdown
                    id='statusId'
                    placeholder='Select status'
                    options={statusForAssignOptions}
                    value={formikAssign.values.statusId}
                    onChange={(value) => {
                      formikAssign.setFieldValue("statusId", value);
                    }}
                    disabled={isLoading}
                  />
                </div>

                {formikAssign.touched.statusId &&
                formikAssign.errors.statusId ? (
                  <div className='text-danger'>
                    {formikAssign.errors.statusId}
                  </div>
                ) : null}
              </div>
              <div className='col-12'>
                <div className='mb-3'>
                  <textarea
                    className='form-control'
                    placeholder='Write comment...'
                    id='comment'
                    value={formikAssign.values.comment}
                    onChange={formikAssign.handleChange}
                    rows='3'></textarea>
                </div>
                {formikAssign.touched.comment && formikAssign.errors.comment ? (
                  <div className='text-danger'>
                    {formikAssign.errors.comment}
                  </div>
                ) : null}
              </div>

              <div className='col-8'>
                <div className=''>
                  <label htmlFor='attachedFile' className='btn-button'>
                    <span
                      style={{
                        transform: "rotate(217deg)",
                        display: "inline-block",
                      }}>
                      {" "}
                      <i className='bi bi-paperclip'></i>
                    </span>
                    Attachment{" "}
                  </label>
                  {formikAssign.values.attachedFile
                    ? formikAssign.values.attachedFile.name
                    : "No file selected"}
                  <input
                    className='form-control'
                    id='attachedFile'
                    type='file'
                    hidden
                    onChange={(e) =>
                      formikAssign.setFieldValue(
                        "attachedFile",
                        e.target.files[0]
                      )
                    }
                  />
                </div>
              </div>
              <div className='d-flex justify-content-end gap-3 bg-light p-3 position-absolute bottom-0 end-0'>
                <button
                  type='button'
                  className='btn-button'
                  onClick={handleTicketAssignCloseOffcanvas}>
                  Cancel
                </button>
                <button type='submit' className='custom-btn-for-canvas'>
                  Save
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>
    );
  };

  return (
    <div className='row pt-3'>
      <div className='col-12'>
        <div className='bg-white px-2'>
          <div className='row mb-2'>
            <div className='col-12 col-sm-6'>
              <div className='d-flex justify-content-start'>
                {hasPermission("Client_Ticket") && (
                  <Link
                    to='/admin/customer-complaint-create'
                    className='custom-btn-link me-2'
                    style={{ width: "90px" }}>
                    {plusIcon}
                    {/* <span className='action-filter-container'>
                      {user?.role_name === "Admin"
                        ? "Client Ticket"
                        : "New Ticket"}
                    </span> */}
                    <span className=''>
                      {user?.role_name === "Admin" ? "Client Ticket" : "Ticket"}
                    </span>
                  </Link>
                )}
                {hasPermission("Create_Ticket") && (
                  <Link
                    to='/admin/add-new-ticket'
                    className='custom-btn-link me-2'>
                    {plusIcon}
                    <span className='action-filter-container'>New Ticket</span>
                  </Link>
                )}
                <div className='input-group w-50 search-input'>
                  <span className='input-group-text' id='searchText1'>
                    <i className='bi bi-search'></i>
                  </span>
                  <input
                    type='text'
                    id='searchText'
                    className='form-control'
                    placeholder='Search'
                    style={{ background: "var(--secondary-bg-color)" }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>
                {user?.type === "Client" && (
                  <div className='dropdown'>
                    <button
                      className='btn py-0 px-1'
                      style={{ backgroundColor: "transparent" }}
                      type='button'
                      onClick={() => ExportToExcel(filteredData)}>
                      <i className='bi bi-file-earmark-excel-fill fs-4 text-success me-1'></i>
                    </button>
                  </div>
                )}

                {/* <button
                  type='button'
                  className='btn-button my-0 me-0 action-filter-btn '
                  onClick={() => setActionButtons(!actionButtons)}>
                  <i className='bi bi-three-dots-vertical'></i>
                </button> */}
              </div>
            </div>
            <div
              className={`col-12 col-sm-6 d-flex justify-content-sm-end justify-content-center mt-sm-0 mt-2 `}>
              <div className='d-flex '>
                {activeTab === "open" && (
                  <>
                    {hasPermission("Self_Ticket") &&
                      user?.type === "Client" && (
                        <div className='dropdown'>
                          <button
                            className='custom-btn me-2'
                            type='button'
                            onClick={() => handleSelfTicket()}>
                            <i className='bi bi-person-fill-down me-1'></i>
                            <span className='action-filter-container'>
                              Self Ticket
                            </span>
                          </button>
                        </div>
                      )}
                    {hasPermission("Status") && (
                      <div className='dropdown'>
                        <button
                          className='custom-btn me-2 dropdown-toggle'
                          type='button'
                          data-bs-toggle='dropdown'
                          aria-expanded='false'>
                          <i className='bi bi-flag-fill me-1'></i>
                          {"Status"}
                        </button>
                        <ul className='dropdown-menu'>
                          {statusOptions &&
                            statusOptions.map((item, index) => {
                              if (item.status_name === "Request Resolved") {
                                return null;
                              }
                              return (
                                <li key={index}>
                                  <button
                                    type='button'
                                    onClick={() => handleStatusChange(item.id)}>
                                    <i
                                      className={`${
                                        iconMapping[item.status_name]
                                      } me-2`}></i>
                                    {item.status_name}
                                  </button>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    )}

                    {hasPermission("Forward_To_HQ") && (
                      <div className='dropdown'>
                        <button
                          className='custom-btn me-2'
                          type='button'
                          onClick={() => handleForwardSelfTicket()}>
                          <i className='bi bi-fast-forward-fill me-1'></i>

                          {"Forward"}
                        </button>
                      </div>
                    )}
                    {hasPermission("Assign") && (
                      <div className='dropdown'>
                        <button
                          className='custom-btn me-2'
                          type='button'
                          onClick={() =>
                            handleAssignTicket(
                              "Assign Ticket",
                              "Forward ticket to the designated team."
                            )
                          }>
                          <i className='bi bi-person-fill-add me-1'></i>
                          {"Assign"}
                        </button>
                      </div>
                    )}
                    {hasPermission("Merge") && (
                      <div className='dropdown d-none'>
                        <button
                          className='custom-btn me-2'
                          type='button'
                          onClick={() =>
                            handleShowOffcanvas(
                              "Merge Tickets",
                              "Secondary tickets will be added to the primary ticket."
                            )
                          }>
                          <i className='bi bi-intersect me-1'></i>
                          {"Merge"}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {activeTab === "closed" && (
                  <div className='dropdown d-none'>
                    <button
                      className='custom-btn me-2'
                      type='button'
                      onClick={() =>
                        handleShowOffcanvas(
                          "Merge Tickets",
                          "Secondary tickets will be added to the primary ticket."
                        )
                      }>
                      <i className='bi bi-repeat me-1'></i>
                      {"Reopen"}
                    </button>
                  </div>
                )}
                {user?.type != "Client" && (
                  <div className='dropdown'>
                    <button
                      className='custom-btn'
                      type='button'
                      onClick={() => ExportToExcel(filteredData)}>
                      <i className='bi bi-file-earmark-excel-fill me-1'></i>
                      {"Export"}
                    </button>
                  </div>
                )}
                {/* <div className='dropdown'>
                  <button
                    className='custom-btn'
                    type='button'
                    onClick={() => ExportToExcel(filteredData)}>
                    <i className='bi bi-file-earmark-excel-fill me-1'></i>
                    {"Export"}
                  </button>
                </div> */}
              </div>
            </div>
          </div>
          <div className='row'>
            <div className='col-12'>
              <div className=''>
                <DataTable
                  columns={handleColumns()}
                  data={filteredData}
                  // data={ticketList}
                  progressPending={isLoadingTableData}
                  fixedHeader
                  fixedHeaderScrollHeight='calc(100vh - 295px)'
                  pagination
                  paginationPerPage={rowsPerPage}
                  paginationRowsPerPageOptions={[50, 75, 100]}
                  onChangeRowsPerPage={handleChangeRowsPerPage}
                  selectableRows
                  onSelectedRowsChange={handleGetRowId}
                  clearSelectedRows={toggledClearRows}
                  customStyles={customStyles}
                  dense
                  responsive
                  persistTableHead
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <OffcanvasForTicketMerge
        show={showOffcanvas}
        onHide={handleCloseOffcanvas}
        icon={
          offcanvasTitle === "Merge Tickets" ? (
            <i className='bi bi-intersect me-2'></i>
          ) : (
            <i className='bi bi-card-text me-2'></i>
          )
        }
        title={offcanvasTitle}
        subTitle={offcanvasSubTitle}
        content={mergeContent()}
      />

      <OffcanvasForTicketAssign
        show={showOffcanvasTicketAssign}
        onHide={handleTicketAssignCloseOffcanvas}
        icon={<i className='bi bi-person-fill-add me-2'></i>}
        title={offcanvasTitle}
        subTitle={offcanvasSubTitle}
        content={ticketAssign()}
      />
    </div>
  );
};
