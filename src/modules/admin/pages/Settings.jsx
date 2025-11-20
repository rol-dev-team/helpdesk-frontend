import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faBuilding,
    faBuildingUser,
    faUser,
    faUsers,
    faList,
    faSitemap,
    faUserTie,
} from "@fortawesome/free-solid-svg-icons";
import {
    branchIcon,
    emailIcon,
    faBuildingIcon,
    faBuildingUserIcon,
    faUserTieIcon,
    handShakeIcon,
    networkIcon,
    plusIcon,
    roleIcon,
    settingIcon,
} from "../../../data/data";
import { OrganaizationHeader } from "../components/settings/OrganaizationHeader";
import { DepartmentHeader } from "../components/settings/DepartmentHeader";
import { TeamHeader } from "../components/settings/TeamHeader";
import { AgentHeader } from "../components/settings/AgentHeader";
import { ClientHeader } from "../components/settings/ClientHeader";
import { RoleHeader } from "../components/settings/RoleHeader";
import { EmailHeader } from "../components/settings/EmailHeader";
import { AddNewAgent } from "../components/settings/AddNewAgent";
import { AddNewOrganization } from "./../components/settings/AddNewOrganization";
import { AddNewDepartment } from "./../components/settings/AddNewDepartment";
import { AddNewTeam } from "./../components/settings/AddNewTeam";
import { AddNewClient } from "./../components/settings/AddNewClient";
import { AddNewRole } from "./../components/settings/AddNewRole";
import { AddNewEmail } from "./../components/settings/AddNewEmail";
import { SettingsDataTable } from "../components/SettingsDataTable";
import { AddNewCategory } from "../components/settings/AddNewCategory";
import { AddNewSubCategory } from "../components/settings/AddNewSubCategory";
import { CategoryHeader } from "./../components/settings/CategoryHeader";
import { SubCategoryHeader } from "./../components/settings/SubCategoryHeader";
import { SLAHeader } from "../components/settings/SLAHeader";
import { AddNewSLA } from "../components/settings/AddNewSLA";
import { EmailNotification } from "./EmailNotification";
import { fetchCompany } from "../../../api/api-client/settings/companyApi";
import { fetchDepartment } from "../../../api/api-client/settings/departmentApi";
import { fetchTeam } from "../../../api/api-client/settings/teamApi";
import { fetchCategory } from "../../../api/api-client/settings/categoryApi";
import { fetchSubCategory } from "../../../api/api-client/settings/subCategoryApi";
import { fetchEmailTemplate } from "../../../api/api-client/settings/emailApi";
import { errorMessage } from "../../../api/api-config/apiResponseMessage";
import { fetchSLA } from "../../../api/api-client/settings/slaApi";
import { fetchAgent } from "../../../api/api-client/settings/agentApi";
import { fetchClient } from "../../../api/api-client/settings/clientApi";
import { useUserRolePermissions } from "../../custom-hook/useUserRolePermissions";
import { NetworkBackboneHeader } from "../components/settings/NetworkBackboneHeader";
import { AddNewElement } from "../components/settings/AddNewElement";
import { AddNewElementList } from "../components/settings/AddNewElementList";
import {
    fetchElement,
    fetchNetworkBackboneEelements,
} from "../../../api/api-client/settings/networkBackboneApi";
import { AddNewBranch } from "../components/settings/AddNewBranch";
import { BranchHeader } from "../components/settings/BranchHeader";
import { fetchBranch } from "../../../api/api-client/settings/branchApi";

export const Settings = () => {
    const { hasPermission } = useUserRolePermissions();
    const [activeTab, setActiveTab] = useState("organization");
    const [selectedId, setSelectedId] = useState(null);
    const [businessId, setBusinessId] = useState(null);

    const [selectedUserName, setSelectedUserName] = useState(null);
    const [selectedFilter, setSelectedFilter] = useState("");
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSetActiveTab = (
        tab,
        id = null,
        userName = null,
        bentityId = null
    ) => {
        setActiveTab(tab);
        setSelectedId(id);
        setSelectedUserName(userName);
        setBusinessId(bentityId);
    };

    const organizationColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: "Business Entity Name",
            selector: (row) => row.company_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewOrganization", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.company_name}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Prefix",
            selector: (row) => row.prefix,
            sortable: true,
        },
        {
            name: "Website",
            selector: (row) => row.url || "N/A",
            sortable: true,
        },
        {
            name: "Phone",
            selector: (row) => row.phone || "N/A",
            sortable: true,
        },
        {
            name: "Address",
            selector: (row) => row.address || "N/A",
            sortable: true,
        },
        {
            name: "Default Team",
            selector: (row) => row.team_name || "N/A",
            sortable: true,
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i class="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];

    const departmentColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: "Department",
            selector: (row) => row.department_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewDepartment", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.department_name}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];

    const teamColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: "Team Name",
            selector: (row) => row.team_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() => handleSetActiveTab("addNewTeam", row.id)}
                        className="ticket-link-btn"
                    >
                        <span>{row.team_name}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Group Email",
            selector: (row) => row.group_email,
            sortable: true,
        },
        {
            name: "Supervisor",
            selector: (row) => row.supervisor_name,
            sortable: true,
        },
        {
            name: "Department",
            selector: (row) => row.department_name,
            sortable: true,
        },

        {
            name: "Division",
            selector: (row) => row.division_name,
            sortable: true,
        },

        {
            name: "Idle Time",
            selector: (row) =>
                `${row.idle_start_time_str} - ${row.idle_end_time_str}`,
            sortable: true,
        },

        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];

    const agentColumns = [
        // {
        //   name: "Id",
        //   selector: (row) => row.id,
        //   sortable: true,
        // },
        {
            name: "Department",
            selector: (row) => row.department_name,
            sortable: true,
        },
        {
            name: "Division",
            selector: (row) => row.division_name,
            sortable: true,
        },
        {
            name: "Team",
            selector: (row) => row.teams,
            sortable: true,
            cell: (row) => (
                <div>
                    {row.teams && row.teams.length > 0 ? (
                        <ul className="d-flex justify-content-center m-0 p-0">
                            {row.teams.map((team, index) => (
                                <li className="me-2 custom-btn" key={index}>
                                    {team.team_name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <span className="text-danger">No teams</span>
                    )}
                </div>
            ),
        },
        {
            name: "Fullname",
            selector: (row) => row.fullname,
            sortable: true,
        },
        {
            name: "Username",
            selector: (row) => row.username,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewAgent", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.username}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Default Entity",
            selector: (row) => row.company_name,
            sortable: true,
        },
        {
            name: "Account",
            selector: (row) => row.lock,
            sortable: true,
            cell: (row) =>
                row.lock === 0 ? (
                    <span className="text-success">Unlock</span>
                ) : (
                    <span className="text-danger">Locked</span>
                ),
        },
        {
            name: "Status",
            selector: (row) => row.status,
            sortable: true,
            cell: (row) =>
                row.status === 0 ? (
                    <span className="text-danger">Inactive</span>
                ) : (
                    <span className="text-success">Active</span>
                ),
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
        {
            name: "Reset Password",
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <Link
                        to={`/admin/reset-password/${row.id}`}
                        className="ticket-link-btn"
                    >
                        <i className="bi bi-unlock-fill me-2 text-primary"></i>
                        Reset
                    </Link>
                </div>
            ),
        },

        // {
        //   name: "Reset Password",
        //   sortable: true,
        //   cell: (row) => (
        //     <div className='w-100'>
        //       <i className='bi bi-unlock-fill me-2 text-primary'></i>
        //     </div>
        //   ),
        // },
    ];

    const categoryColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: "Business Entity Name",
            selector: (row) => row.company_name,
            sortable: true,
        },
        {
            name: "Category In English",
            selector: (row) => row.category_in_english,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewCategory", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.category_in_english}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Category In Bangla",
            selector: (row) => row.category_in_bangla,
            sortable: true,
        },
        {
            name: "Team",
            selector: (row) => row.teams,
            sortable: true,
            cell: (row) => (
                <div>
                    {row.teams && row.teams.length > 0 ? (
                        <ul className="d-flex justify-content-center m-0 p-0">
                            {row.teams.map((team) => (
                                <li className="me-2 custom-btn" key={team.id}>
                                    {team.team_name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <span className="text-danger">No teams</span>
                    )}
                </div>
            ),
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];

    const subCategoryColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: "Business Entity Name",
            selector: (row) => row.company_name,
            sortable: true,
        },
        {
            name: "Category In English",
            selector: (row) => row.category_in_english,
            sortable: true,
        },

        {
            name: "Category In Bangla",
            selector: (row) => row.category_in_bangla,
            sortable: true,
        },

        {
            name: "Sub Category in English",
            selector: (row) => row.sub_category_in_english,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewSubCategory", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.sub_category_in_english}</span>
                    </button>
                </div>
            ),
        },

        {
            name: "Sub Category in Bangla",
            selector: (row) => row.sub_category_in_bangla,
            sortable: true,
        },
        {
            name: "Team",
            selector: (row) => row.teams,
            sortable: true,
            cell: (row) => (
                <div>
                    {row.teams && row.teams.length > 0 ? (
                        <ul className="d-flex justify-content-center m-0 p-0">
                            {row.teams.map((team) => (
                                <li className="me-2 custom-btn" key={team.id}>
                                    {team.team_name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <span className="text-danger">No teams</span>
                    )}
                </div>
            ),
        },
        {
            name: "Created Date",
            selector: (row) => row.sub_category_created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>
                        {moment(row.sub_category_created_at).format("ll")}
                    </span>
                </div>
            ),
        },
    ];

    const clientColumns = [
        {
            name: "Username",
            selector: (row) => row.username,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab(
                                "addNewClient",
                                row.id,
                                row.username
                            )
                        }
                        className="ticket-link-btn"
                    >
                        <span className="me-2">{row.username}</span>
                        {plusIcon}
                    </button>
                </div>
            ),
        },
        {
            name: "Business Entity",
            selector: (row) => row.company_name,
            sortable: true,
        },

        {
            name: "Client",
            selector: (row) => row.client_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab(
                                "addNewClient",
                                row.id,
                                null,
                                row.business_entity_id
                            )
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.client_name}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
         {
            name: "Reset Password",
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <Link
                        to={`/admin/client-reset-password/${row.id}`}
                        className="ticket-link-btn"
                    >
                        <i className="bi bi-unlock-fill me-2 text-primary"></i>
                        Reset
                    </Link>
                </div>
            ),
        },
    ];

    const SLAColumns = [
        {
            name: "Id",
            selector: (row, index) => index + 1,
            sortable: true,
        },

        {
            name: "Business Entity",
            selector: (row) => row.company_name,
            sortable: true,
        },
        {
            name: "Team",
            selector: (row) => row.team_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <Link
                        to={`/admin/escalate-edit/${row.teamid}`}
                        className="ticket-link-btn"
                    >
                        <span>{row.team_name}</span>
                    </Link>
                </div>
            ),
        },
        {
            name: "Category",
            selector: (row) => row.category_in_english,
            sortable: true,
        },
        {
            name: "Sub-Category",
            selector: (row) => row.sub_category_in_english,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() => handleSetActiveTab("addNewSLA", row.id)}
                        className="ticket-link-btn"
                    >
                        <span>{row.sub_category_in_english}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "First Response",
            selector: (row) => row.fr_res_time_str,
            sortable: true,
        },
        {
            name: "Service Time",
            selector: (row) => row.srv_time_str,
            sortable: true,
        },
        {
            name: "Escalate Status",
            selector: (row) =>
                row.esc_status == 1 ? (
                    <span className="text-success">Active</span>
                ) : (
                    <span className="text-danger">Inactive</span>
                ),
            sortable: true,
        },
        {
            name: "Status",
            selector: (row) =>
                row.status == 1 ? (
                    <span className="text-success">Active</span>
                ) : (
                    <span className="text-danger">Inactive</span>
                ),
            sortable: true,
        },
        {
            name: "Service Time",
            selector: (row) => row.srv_time_str,
            sortable: true,
        },

        // {
        //   name: "SLA Name",
        //   selector: (row) => row.sla_name,
        //   sortable: true,
        //   cell: (row) => (
        //     <div className='w-100'>
        //       <Link to={`/admin/sla-details/${row.id}`}>{row.sla_name}</Link>
        //     </div>
        //   ),
        // },

        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];

    const templateColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },

        {
            name: "Template Name",
            selector: (row) => row.template_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewEmail", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.template_name}</span>
                    </button>
                </div>
            ),
        },

        {
            name: "Status",
            selector: (row) => row.status,
            sortable: true,
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];

    const roleData = [
        {
            Id: 1,
            "Role Name": "Super Admin",
            "Total Agent": "1212",
            "Created Date": "2024-06-01",
        },
        {
            Id: 2,
            "Role Name": "Admin",
            "Total Agent": "1212",
            "Created Date": "2024-06-01",
        },
        {
            Id: 3,
            "Role Name": "Helpdesk",
            "Total Agent": "1212",
            "Created Date": "2024-06-01",
        },
        {
            Id: 4,
            "Role Name": "Customer",
            "Total Agent": "1212",
            "Created Date": "2024-06-01",
        },
        {
            Id: 5,
            "Role Name": "Supervisor",
            "Total Agent": "1212",
            "Created Date": "2024-06-01",
        },
        {
            Id: 6,
            "Role Name": "Agent",
            "Total Agent": "1212",
            "Created Date": "2024-06-01",
        },
    ];
    const roleColumns = [
        {
            name: "Id",
            selector: (row) => row.id,
            sortable: true,
        },

        {
            name: "Role Name",
            selector: (row) => row["Role Name"],
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        type="button"
                        onClick={() => setActiveTab("addNewRole", row.id)}
                        className="ticket-link-btn"
                    >
                        <span>{row["Role Name"]}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Total Agent",
            selector: (row) => row["Total Agent"],
            sortable: true,
        },

        {
            name: "Created Date",
            selector: (row) => row["Created Date"],
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{row["Created Date"]}</span>
                </div>
            ),
        },
    ];

    const networkBackboneColumns = [
        {
            name: "Element Name",
            selector: (row) => row.element_name,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <button
                        disabled={true}
                        type="button"
                        onClick={() =>
                            handleSetActiveTab("addNewElement", row.id)
                        }
                        className="ticket-link-btn"
                    >
                        <span>{row.element_name}</span>
                    </button>
                </div>
            ),
        },
        {
            name: "Element List",
            selector: (row) => row.list_names,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    <ul className="">
                        {row.list_names?.split("||")?.map((item, index) => (
                            <li className="list-group-item" key={index}>
                                <i className="bi bi-check text-success me-2"></i>
                                {item}
                            </li>
                        ))}
                    </ul>

                    {/* <button
            type='button'
            onClick={() => handleSetActiveTab("addNewElementList", row.id)}
            className='ticket-link-btn'>
            <span>{row.list_names}</span>
          </button> */}
                </div>
            ),
        },

        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    <span>{moment(row.created_at).format("ll")}</span>
                </div>
            ),
        },
    ];
    const branchColumns = [
        {
            name: "Business Entity",
            selector: (row) => row.company_name,
            sortable: true,
        },
        {
            name: "Client Name",
            selector: (row) => row.client_name,
            sortable: true,
        },
        // {
        //     name: "Branch Names",
        //     selector: (row) => row.branch_names,
        //     sortable: true,
        //     cell: (row) => (
        //         <div className="w-100 my-2">
        //             {" "}
        //             <ul className="">
        //                 {" "}
        //                 {row.branch_names?.split("||")?.map((item, index) => (
        //                     <li className="list-group-item" key={index}>
        //                         {" "}
        //                         <i className="bi bi-check text-success me-2"></i>{" "}
        //                         {item}{" "}
        //                     </li>
        //                 ))}{" "}
        //             </ul>{" "}
        //         </div>
        //     ),
        // },
        {
            name: "Branch Names",
            selector: (row) => row.branch_names,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    <ul className="">
                        {row.branch_names?.split("||")?.map((item, index) => (
                            <li className="list-group-item" key={index}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleSetActiveTab(
                                            "addNewBranch",
                                            row.branch_id || row.id // ✅ make sure correct id is passed
                                        )
                                    }
                                    className="ticket-link-btn"
                                >
                                    <i className="bi bi-check text-success me-2"></i>
                                    <span>{item}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            ),
        },
        {
            name: "Mobile 1",
            selector: (row) => row.mobile1,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    {" "}
                    <ul className="">
                        {" "}
                        {row.mobile1?.split("||")?.map((item, index) => (
                            <li className="list-group-item" key={index}>
                                {" "}
                                <i className="bi bi-check text-success me-2"></i>{" "}
                                {item}{" "}
                            </li>
                        ))}{" "}
                    </ul>{" "}
                </div>
            ),
        },
        {
            name: "Mobile 2",
            selector: (row) => row.mobile2,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    {" "}
                    <ul className="">
                        {" "}
                        {row.mobile2?.split("||")?.map((item, index) => (
                            <li className="list-group-item" key={index}>
                                {" "}
                                <i className="bi bi-check text-success me-2"></i>{" "}
                                {item}{" "}
                            </li>
                        ))}{" "}
                    </ul>{" "}
                </div>
            ),
        },
        {
            name: "Email 1",
            selector: (row) => row.email1,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    {" "}
                    <ul className="">
                        {" "}
                        {row.email1?.split("||")?.map((item, index) => (
                            <li className="list-group-item" key={index}>
                                {" "}
                                <i className="bi bi-check text-success me-2"></i>{" "}
                                {item}{" "}
                            </li>
                        ))}{" "}
                    </ul>{" "}
                </div>
            ),
        },
        {
            name: "Email 2",
            selector: (row) => row.email2,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    {" "}
                    <ul className="">
                        {" "}
                        {row.email2?.split("||")?.map((item, index) => (
                            <li className="list-group-item" key={index}>
                                {" "}
                                <i className="bi bi-check text-success me-2"></i>{" "}
                                {item}{" "}
                            </li>
                        ))}{" "}
                    </ul>{" "}
                </div>
            ),
        },
        {
            name: "Service Address",
            selector: (row) => row.service_address,
            sortable: true,
            cell: (row) => (
                <div className="w-100 my-2">
                    {" "}
                    <ul className="">
                        {" "}
                        {row.service_address
                            ?.split("||")
                            ?.map((item, index) => (
                                <li className="list-group-item" key={index}>
                                    {" "}
                                    <i className="bi bi-check text-success me-2"></i>{" "}
                                    {item}{" "}
                                </li>
                            ))}{" "}
                    </ul>{" "}
                </div>
            ),
        },
        {
            name: "Created Date",
            selector: (row) => row.created_at,
            sortable: true,
            cell: (row) => (
                <div className="w-100">
                    {" "}
                    <i className="bi bi-calendar-check me-2 text-primary"></i>{" "}
                    <span>{moment(row.created_at).format("ll")}</span>{" "}
                </div>
            ),
        },
    ];

    useEffect(() => {
        setIsLoading(true);
        switch (activeTab) {
            case "organization":
                fetchCompany()
                    .then((response) => {
                        setData(response.result);
                        setSelectedFilter("");
                    })
                    .catch((error) => {
                        toast.error(error.response.data.message, {
                            position: "top-right",
                        });
                    })
                    .finally(() => {
                        setIsLoading(false);
                    });
                break;
            case "department":
                fetchDepartment()
                    .then((response) => {
                        setData(response.result);
                        setSelectedFilter("");
                    })
                    .catch((error) => {
                        toast.error(error.response.data.message, {
                            position: "top-right",
                        });
                    })
                    .finally(() => {
                        setIsLoading(false);
                    });
                break;
            case "team":
                fetchTeam()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });
                break;
            case "category":
                fetchCategory()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });
                break;
            case "subCategory":
                fetchSubCategory()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });
                break;
            case "email":
                fetchEmailTemplate()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });
                break;
            case "SLA":
                fetchSLA()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });

                break;
            case "agent":
                fetchAgent()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });

                break;
            case "client":
                fetchClient()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });

                break;
            case "networkBackbone":
                fetchNetworkBackboneEelements()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });

                break;
            case "branch":
                fetchBranch()
                    .then((response) => {
                        setData(response.data);
                        setSelectedFilter("");
                    })
                    .catch(errorMessage)
                    .finally(() => {
                        setIsLoading(false);
                    });

                break;

            default:
                return;
        }
    }, [activeTab]);

    const handleFilterChange = (value) => {
        setSelectedFilter(value);
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case "organization":
                return (
                    <div className="bg-white">
                        <OrganaizationHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={organizationColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "department":
                return (
                    <div className="bg-white">
                        <DepartmentHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={departmentColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "team":
                return (
                    <div className="bg-white">
                        <TeamHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={teamColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "agent":
                return (
                    <div className="bg-white">
                        <AgentHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />

                        <SettingsDataTable
                            data={data}
                            columns={agentColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "category":
                return (
                    <div className="bg-white">
                        <CategoryHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={categoryColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "subCategory":
                return (
                    <div className="bg-white">
                        <SubCategoryHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={subCategoryColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "SLA":
                return (
                    <div className="bg-white">
                        <SLAHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={SLAColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "client":
                return (
                    <div className="bg-white">
                        <ClientHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={clientColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "role":
                return (
                    <div className="bg-white">
                        <RoleHeader
                            setActiveTab={setActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={roleData}
                            columns={roleColumns}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "email":
                return (
                    <div className="bg-white">
                        <EmailHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={templateColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );

            case "networkBackbone":
                return (
                    <div className="bg-white">
                        <NetworkBackboneHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={networkBackboneColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );

            case "branch":
                return (
                    <div className="bg-white">
                        <BranchHeader
                            setActiveTab={handleSetActiveTab}
                            onFilterChange={handleFilterChange}
                            searchQuery={selectedFilter}
                        />
                        <SettingsDataTable
                            data={data}
                            columns={branchColumns}
                            isLoading={isLoading}
                            setActiveTab={handleSetActiveTab}
                            filterValue={selectedFilter}
                        />
                    </div>
                );
            case "addNewOrganization":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4  animate__animated animate__fadeIn">
                        <AddNewOrganization id={selectedId} />
                    </div>
                );
            case "addNewDepartment":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewDepartment id={selectedId} />
                    </div>
                );
            case "addNewTeam":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewTeam id={selectedId} />
                    </div>
                );
            case "addNewAgent":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewAgent id={selectedId} />
                    </div>
                );
            case "addNewCategory":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewCategory id={selectedId} />
                    </div>
                );
            case "addNewSubCategory":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewSubCategory id={selectedId} />
                    </div>
                );
            case "addNewClient":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewClient
                            id={selectedId}
                            addBusinessEntity={selectedUserName}
                            businessEnId={businessId}
                        />
                    </div>
                );

            case "addNewSLA":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewSLA id={selectedId} />
                    </div>
                );
            case "addNewRole":
                return (
                    <div className="bg-white py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewRole id={selectedId} />
                    </div>
                );
            case "addNewEmail":
                return (
                    <div className="py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewEmail id={selectedId} />
                    </div>
                );
            case "addNewNotification":
                return (
                    <div className="py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <EmailNotification id={selectedId} />
                    </div>
                );
            case "addNewElement":
                return (
                    <div className="py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewElement id={selectedId} />
                    </div>
                );
            case "addNewElementList":
                return (
                    <div className="py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewElementList id={selectedId} />
                    </div>
                );

            // case "addNewBranch":
            //     return (
            //         <div className="py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
            //             <AddNewBranch id={selectedId} />
            //         </div>
            //     );
            case "addNewBranch":
                return (
                    <div className="py-3 px-2 p-sm-4 animate__animated animate__fadeIn">
                        <AddNewBranch id={selectedId} />
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12">
                    <ul className="nav nav-tabs" id="myTab" role="tablist">
                        {hasPermission("Business_Entity") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "organization"
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() => setActiveTab("organization")}
                                    type="button"
                                    role="tab"
                                >
                                    {faBuildingIcon}
                                    Business Entity
                                </button>
                            </li>
                        )}
                        {hasPermission("Department") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "department"
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() => setActiveTab("department")}
                                    type="button"
                                    role="tab"
                                >
                                    {faBuildingUserIcon}
                                    Department
                                </button>
                            </li>
                        )}
                        {hasPermission("Team") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "team" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("team")}
                                    type="button"
                                    role="tab"
                                >
                                    <FontAwesomeIcon
                                        icon={faUsers}
                                        className="me-1"
                                        style={{ color: "lightcoral" }}
                                    />{" "}
                                    Team
                                </button>
                            </li>
                        )}
                        {hasPermission("Agent") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "agent" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("agent")}
                                    type="button"
                                    role="tab"
                                >
                                    <FontAwesomeIcon
                                        icon={faUser}
                                        className="me-1"
                                        style={{ color: "grey" }}
                                    />{" "}
                                    Agent
                                </button>
                            </li>
                        )}
                        {hasPermission("Category") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "category" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("category")}
                                    type="button"
                                    role="tab"
                                >
                                    <FontAwesomeIcon
                                        icon={faList}
                                        className="me-1"
                                        style={{ color: "dodgerblue" }}
                                    />{" "}
                                    Category
                                </button>
                            </li>
                        )}
                        {hasPermission("Sub-Category") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "subCategory"
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() => setActiveTab("subCategory")}
                                    type="button"
                                    role="tab"
                                >
                                    <FontAwesomeIcon
                                        icon={faSitemap}
                                        className="me-1"
                                        style={{ color: "#413e3e" }}
                                    />{" "}
                                    Sub-Category
                                </button>
                            </li>
                        )}
                        {hasPermission("SLA") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "SLA" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("SLA")}
                                    type="button"
                                    role="tab"
                                >
                                    {handShakeIcon}
                                    SLA
                                </button>
                            </li>
                        )}
                        {hasPermission("Client") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "client" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("client")}
                                    type="button"
                                    role="tab"
                                >
                                    {faUserTieIcon}
                                    Client
                                </button>
                            </li>
                        )}
                        {hasPermission("Role") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "role" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("role")}
                                    type="button"
                                    role="tab"
                                >
                                    {roleIcon} Role
                                </button>
                            </li>
                        )}

                        {hasPermission("Email") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "email" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("email")}
                                    type="button"
                                    role="tab"
                                >
                                    {emailIcon} Email
                                </button>
                            </li>
                        )}
                        {hasPermission("Network_&_Backbone") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "networkBackbone"
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        setActiveTab("networkBackbone")
                                    }
                                    type="button"
                                    role="tab"
                                >
                                    {networkIcon} Network & Backbone
                                </button>
                            </li>
                        )}
                        {hasPermission("Network_&_Backbone") && (
                            <li className="nav-item" role="presentation">
                                <button
                                    className={`nav-link ${
                                        activeTab === "branch" ? "active" : ""
                                    }`}
                                    onClick={() => setActiveTab("branch")}
                                    type="button"
                                    role="tab"
                                >
                                    {branchIcon} Branch
                                </button>
                            </li>
                        )}
                    </ul>
                    <div className="tab-content" id="myTabContent">
                        {renderTabContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};
