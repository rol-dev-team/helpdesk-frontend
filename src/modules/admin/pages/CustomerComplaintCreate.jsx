import React, { useContext, useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import { Smile } from "lucide-react";
import { categoryList, faPhoneIcon, subCategoryList } from "../../../data/data";
import {
  errorMessage,
  successMessage,
} from "../../../api/api-config/apiResponseMessage";
import { fetchCompany } from "../../../api/api-client/settings/companyApi";
import { SelectDropdown } from "../components/SelectDropdown";
import { userContext } from "../../context/UserContext";
import {
  fetchClientByDefaultEntity,
  fetchUserSerial,
} from "../../../api/api-client/settings/clientApi";
import {
  fetchCategory,
  fetchCategoryAllForPartner,
  fetchCategoryByDefaultBusinessEntityId,
} from "../../../api/api-client/settings/categoryApi";
import {
  fetchSubcategoryAllForPartner,
  fetchSubCategoryByCategoryId,
} from "../../../api/api-client/settings/subCategoryApi";
import { partnerComplainValidationSchema } from "../../../schema/ValidationSchemas";
import { fetchTeamByDefaultBusinessEntity } from "../../../api/api-client/settings/teamApi";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchWebAppEntityDetails,
  forwardToHQ,
  sendSMSByPartnerNumber,
  storeSelfTicket,
} from "../../../api/api-client/ticketApi";
import {
  dhakaColoClientDetails,
  earthClientDetails,
  raceClientDetails,
} from "../../../api/api-client/prismerpApi";
import { generateStrongPassword } from "../../../utils/utility";
import { fetchDefaultClientRole } from "../../../api/api-client/settings/roleApi";
import { useUserRolePermissions } from "../../custom-hook/useUserRolePermissions";

export const CustomerComplaintCreate = () => {
  const { user } = useContext(userContext);
  const { hasPermission } = useUserRolePermissions();
  const navigate = useNavigate();
  const clearAttachtmentRef = useRef();
  const [businessEntityOptions, setBusinessEntityOptions] = useState([]);
  const [clientOptions, setClientOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [clientName, setClientName] = useState(null);
  const [defaultClientId, setDefaultClientId] = useState(null);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [foundClientInfo, setFoundClientInfo] = useState([]);
  const [clientCount, setClientCount] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [languageLabel, setLanguageLabel] = useState("Bangla");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [defaultBusinessEntityId, setDefaultBusinessEntityId] = useState(null);
  const [submitType, setSubmitType] = useState("");
  const [defaultRoleOptions, setDefaultRoleOptions] = useState([]);

  const isUserCustomer = user?.type === "Customer";
  useEffect(() => {
    setDefaultBusinessEntityId(user?.default_entity_id);
  }, [user?.default_entity_id]);

  useEffect(() => {
    formik.setFieldValue("clientInfo.role", defaultRoleOptions?.[0]?.value);
  }, [defaultClientId]);

  useEffect(() => {
    setIsLoading(true);
    const fetchBusinessEntityOptions = () => {
      fetchCompany({
        userType: user?.type,
        userId: user?.id,
      }).then((response) => {
        setBusinessEntityOptions(
          response.result.map((option) => ({
            value: option.id,
            label: option.company_name,
          }))
        );
      });
    };

    const fetchDefaultroleOptions = () => {
      fetchDefaultClientRole().then((response) => {
        setDefaultRoleOptions(
          response.data.map((option) => ({
            value: option.id,
            label: option.default_type,
          }))
        );
      });
    };

    Promise.all([fetchBusinessEntityOptions(), fetchDefaultroleOptions()])
      .catch(errorMessage)
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (defaultBusinessEntityId != null) {
      // const fetchCategoryByEntity = () => {
      //   fetchCategoryByDefaultBusinessEntityId(defaultBusinessEntityId).then(
      //     (response) => {
      //       setCategoryOptions(response.data);
      //     }
      //   );
      // };

      const fetchCategoryByEntity = () => {
        fetchCategoryAllForPartner(defaultBusinessEntityId).then((response) => {
          setCategoryOptions(response.data);
        });
      };

      const fetchClientByEntity = () => {
        fetchClientByDefaultEntity({
          userType: user?.type,
          userId: user?.id,
          businessEntity: defaultBusinessEntityId,
        }).then((response) => {
          setClientOptions(
            response.data.clients.map((option) => ({
              value: option.client_id,
              label: option.client_name,
            }))
          );

          setDefaultClientId(response.data.clients?.[0]?.client_id);
          setClientCount(response.data.rowCount);
          setClientName(response.data.clients?.[0]?.client_name);
          formik.setFieldValue("client", response.data.clients?.[0]?.client_id);
          formik.setFieldValue(
            "clientInfo.client",
            response.data.clients?.[0]?.client_id
          );
        });
      };

      const fetchTeamByEntity = () => {
        fetchTeamByDefaultBusinessEntity(defaultBusinessEntityId).then(
          (response) => {
            formik.setFieldValue("teamId", response.data.team_id);
          }
        );
      };

      Promise.all([
        fetchCategoryByEntity(),
        fetchClientByEntity(),
        fetchTeamByEntity(),
        fetchUserSerialNumber(defaultBusinessEntityId),
      ])
        .catch(errorMessage)
        .finally(() => {
          formik.setFieldValue(
            "clientInfo.role",
            defaultRoleOptions?.[0]?.value
          );

          formik.setFieldValue("clientInfo.password", generateStrongPassword());
          formik.setFieldValue(
            "clientInfo.businessEntity",
            defaultBusinessEntityId
          );
          formik.setFieldValue(
            "clientInfo.defaultBusinessEntity",
            defaultBusinessEntityId
          );
          formik.setFieldValue("user_id", user?.id);
          formik.setFieldValue("businessEntity", defaultBusinessEntityId);

          setIsLoading(false);
        });
    }
  }, [defaultBusinessEntityId]);

  const handleLanguageLabel = () => {
    setIsChecked(!isChecked);
    setLanguageLabel(!isChecked ? "English" : "Bangla");
  };

  const fetchUserSerialNumber = (entityId) => {
    if (entityId != "") {
      fetchUserSerial(entityId)
        .then((response) => {
          formik.setFieldValue("clientInfo.userName", response.data);
        })
        .catch(errorMessage);
    }
  };

  // useEffect(() => {
  //   if (selectedCategoryId != null) {
  //     setIsLoading(true);
  //     fetchSubCategoryByCategoryId(selectedCategoryId)
  //       .then((response) => {
  //         setSubCategoryOptions(response.data);
  //       })
  //       .catch(errorMessage)
  //       .finally(() => setIsLoading(false));
  //   }
  // }, [selectedCategoryId]);

  useEffect(() => {
    if (selectedCategoryId != null) {
      setIsLoading(true);
      fetchSubcategoryAllForPartner(selectedCategoryId)
        .then((response) => {
          setSubCategoryOptions(response.data);
        })
        .catch(errorMessage)
        .finally(() => setIsLoading(false));
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    if (defaultClientId != null) {
      if (defaultBusinessEntityId == 4) {
        setIsLoading(true);
        fetchUserSerialNumber(defaultBusinessEntityId);
        dhakaColoClientDetails(defaultClientId)
          .then((response) => {
            setFoundClientInfo(response);
            formik.setFieldValue("clientInfo.clientName", response?.name);
            formik.setFieldValue("clientInfo.fullName", response?.name);
            formik.setFieldValue(
              "clientInfo.primaryEmail",
              response?.email || ""
            );
            formik.setFieldValue("clientInfo.secondaryEmail", "");
            formik.setFieldValue(
              "clientInfo.primaryPhone",
              response?.phone || ""
            );
            formik.setFieldValue("clientInfo.secondaryPhone", "");
            formik.setFieldValue(
              "clientInfo.password",
              generateStrongPassword()
            );
            formik.setFieldValue("clientInfo.lock", 0);
            formik.setFieldValue("clientInfo.status", 1);
          })
          .catch(errorMessage)
          .finally(() => setIsLoading(false));
      } else if (defaultBusinessEntityId == 6) {
        setIsLoading(true);
        fetchUserSerialNumber(defaultBusinessEntityId);
        earthClientDetails(defaultClientId)
          .then((response) => {
            setFoundClientInfo(response);
            formik.setFieldValue("clientInfo.clientName", response?.name);
            formik.setFieldValue("clientInfo.fullName", response?.name);
            formik.setFieldValue(
              "clientInfo.primaryEmail",
              response?.email || ""
            );
            formik.setFieldValue("clientInfo.secondaryEmail", "");
            formik.setFieldValue(
              "clientInfo.primaryPhone",
              response?.phone || ""
            );
            formik.setFieldValue("clientInfo.secondaryPhone", "");
            formik.setFieldValue(
              "clientInfo.password",
              generateStrongPassword()
            );
            formik.setFieldValue("clientInfo.lock", 0);
            formik.setFieldValue("clientInfo.status", 1);
          })
          .catch(errorMessage)
          .finally(() => setIsLoading(false));
      } else if (defaultBusinessEntityId == 5) {
        setIsLoading(true);
        fetchUserSerialNumber(defaultBusinessEntityId);
        raceClientDetails(defaultClientId)
          .then((response) => {
            setFoundClientInfo(response);
            formik.setFieldValue("clientInfo.clientName", response?.name);
            formik.setFieldValue("clientInfo.fullName", response?.name);
            formik.setFieldValue(
              "clientInfo.primaryEmail",
              response?.email || ""
            );
            formik.setFieldValue("clientInfo.secondaryEmail", "");
            formik.setFieldValue(
              "clientInfo.primaryPhone",
              response?.phone || ""
            );
            formik.setFieldValue("clientInfo.secondaryPhone", "");
            formik.setFieldValue(
              "clientInfo.password",
              generateStrongPassword()
            );
            formik.setFieldValue("clientInfo.lock", 0);
            formik.setFieldValue("clientInfo.status", 1);
          })
          .catch(errorMessage)
          .finally(() => setIsLoading(false));
      } else if (defaultBusinessEntityId == 8) {
        setIsLoading(true);
        fetchUserSerialNumber(defaultBusinessEntityId);

        fetchWebAppEntityDetails(defaultClientId)
          .then((response) => {
            setFoundClientInfo(response?.[0]);
            formik.setFieldValue(
              "clientInfo.clientName",
              response?.[0]?.entity_name
            );
            formik.setFieldValue(
              "clientInfo.fullName",
              response?.[0]?.entity_name
            );
            formik.setFieldValue(
              "clientInfo.clientType",
              response?.[0]?.entity_type || ""
            );
            formik.setFieldValue(
              "clientInfo.billingSource",
              response?.[0]?.source || ""
            );
            formik.setFieldValue(
              "clientInfo.primaryEmail",
              response?.[0]?.email || ""
            );
            formik.setFieldValue("clientInfo.secondaryEmail", "");
            formik.setFieldValue(
              "clientInfo.primaryPhone",
              response?.[0]?.phone || ""
            );
            formik.setFieldValue("clientInfo.secondaryPhone", "");
            formik.setFieldValue(
              "clientInfo.password",
              generateStrongPassword()
            );
            formik.setFieldValue("clientInfo.lock", 0);
            formik.setFieldValue("clientInfo.status", 1);
          })
          .catch(errorMessage)
          .finally(() => setIsLoading(false));
      }
    }
  }, [defaultClientId]);

  // useEffect(() => {
  //   if (selectedClientId != null) {
  //     setIsLoading(true);
  //     dhakaColoClientDetails(selectedClientId)
  //       .then((response) => {
  //         setFoundClientInfo(response);
  //         formik.setFieldValue("clientInfo.clientName", response?.name);
  //         formik.setFieldValue("clientInfo.fullName", response?.name);
  //         formik.setFieldValue(
  //           "clientInfo.primaryEmail",
  //           response?.email || ""
  //         );
  //         formik.setFieldValue("clientInfo.secondaryEmail", "");
  //         formik.setFieldValue(
  //           "clientInfo.primaryPhone",
  //           response?.phone || ""
  //         );
  //         formik.setFieldValue("clientInfo.secondaryPhone", "");
  //         formik.setFieldValue("clientInfo.password", generateStrongPassword());
  //         formik.setFieldValue("clientInfo.lock", 0);
  //         formik.setFieldValue("clientInfo.status", 1);
  //       })
  //       .catch(errorMessage)
  //       .finally(() => setIsLoading(false));
  //   }
  // }, [selectedClientId]);
  const smsSendForPatner = (smsData) => {
    sendSMSByPartnerNumber(smsData)
      .then((response) => {})
      .catch(errorMessage);
  };
  const formik = useFormik({
    initialValues: {
      clientInfo: {
        userType: "Client",
        businessEntity: "",
        client: "",
        clientName: "",
        clientType: "",
        fullName: "",
        billingSource: "",
        primaryEmail: "",
        secondaryEmail: "",
        primaryPhone: "",
        secondaryPhone: "",
        defaultBusinessEntity: "",
        role: "",
        userName: "",
        password: "",
        lock: 0,
        status: 1,
      },
      user_id: "",
      businessEntity: "",
      client: "",
      category: "",
      subCategory: "",
      sid: "",
      ccEmail: [],
      source: 1,
      teamId: "",
      priority: 3,
      status: 1,
      refTicket: "",
      mobileNumber: "",
      attachment: [],
      descriptions: "",
    },
    validationSchema: partnerComplainValidationSchema,
    onSubmit: (values, { resetForm }) => {
      setIsLoading(true);

      const formData = new FormData();

      Object.keys(values.clientInfo).forEach((key) => {
        formData.append(`clientInfo[${key}]`, values.clientInfo[key]);
      });

      formData.append("user_id", values.user_id);
      formData.append("businessEntity", values.businessEntity);
      formData.append("client", values.client);
      formData.append("sid", "");
      formData.append("ccEmail", []);
      formData.append("source", "");
      formData.append("category", values.category);
      formData.append("subCategory", values.subCategory);
      formData.append("teamId", values.teamId);
      formData.append("priority", values.priority);
      formData.append("status", values.status);
      formData.append("refTicket", "");
      formData.append("mobileNumber", values.mobileNumber);

      const subcateName = subCategoryOptions?.filter(
        (item) => item.id == values.subCategory
      );
      formData.append(
        "subCategoryName",
        subcateName[0]?.sub_category_in_english
      );

      const attachments =
        values.attachment instanceof FileList
          ? Array.from(values.attachment)
          : values.attachment || [];

      attachments.forEach((file, index) => {
        formData.append(`attachment[${index}]`, file);
      });
      formData.append("descriptions", values.descriptions);

      const apiCall =
        submitType === "self_ticket_create" ? storeSelfTicket : forwardToHQ;
      apiCall(formData)
        .then((response) => {
          successMessage(response);
          navigate("/admin/tickets");
          const patnerSMSData = {
            businessEntity: user?.fullname,
            nature: values.subCategory,
            phone: values.mobileNumber,
          };

          if (values.mobileNumber) {
            smsSendForPatner(patnerSMSData);
          }
        })
        .catch(errorMessage)
        .finally(() => {
          setIsLoading(false);
          // setSubCategoryOptions([]);
          // formik.setFieldValue("attachment", []);
          // formik.setFieldValue("descriptions", "");

          // if (clearAttachtmentRef.current) {
          //   clearAttachtmentRef.current.value = "";
          // }
        });
    },
  });
  // console.log(defaultClientId);
  // console.log(userSeriealNumber);
  // console.log(formik.values);
  // console.log(formik.errors);
  // console.log(user);
  // console.log(selectedClientId);
  // console.log(clientOptions);
  // console.log(businessEntityOptions);
  // console.log(foundClientInfo);
  // console.log(formik.values);
  // console.log(businessEntityOptions);
  // console.log(defaultClientId);
  // console.log(selectedClientId);
  // console.log(defaultBusinessEntityId);
  // console.log(user);
  // console.log("Client Name: ", clientName);
  return (
    <section>
      <div className='container-fluid'>
        <div className='row'>
          <div className='col-12'>
            <div
              className='alert alert-secondary p-2 d-flex justify-content-between align-items-center'
              role='alert'>
              <div className=''>
                <div className='d-flex gap-1'>
                  <Smile color='black' strokeWidth={1} fill='rgb(255 193 7)' />
                  <div className=''>
                    {isUserCustomer ? (
                      <h6 title={user?.fullname}>
                        Welcome,{" "}
                        <span style={{ color: "rgb(0, 188, 212)" }}>
                          {user?.fullname}
                        </span>
                      </h6>
                    ) : (
                      <h6 title={clientName}>
                        Welcome,{" "}
                        <span style={{ color: "rgb(0, 188, 212)" }}>
                          {clientName ? `${clientName.slice(0, 30)} ...` : ""}
                        </span>
                      </h6>
                    )}
                  </div>
                </div>
                <span>
                  <i>
                    We are here to assist you for any queries. Please drop a
                    ticket.
                  </i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className='container-fluid'>
        <form onSubmit={formik.handleSubmit}>
          {/* <div className='row'> */}
          {user?.type === "Client" && (
            <div className='row'>
              <div className='col-12 col-sm-6 col-md-6'>
                <div className='row flex-row-reverse flex-sm-row flex-md-row flex-lg-row flex-xl-row'>
                  <div className='col-4 col-sm-2 col-md-2 col-lg-2 col-xl-2'>
                    <div className='input-group mt-1 mb-3'>
                      <label
                        className='form-check-label mt-1'
                        htmlFor='read-unread'>
                        {languageLabel}
                      </label>

                      <div className='form-check form-switch form-check-reverse'>
                        <input
                          className='form-check-input fs-5'
                          type='checkbox'
                          role='switch'
                          id='read-unread'
                          checked={isChecked}
                          onChange={handleLanguageLabel}
                        />
                      </div>
                    </div>
                  </div>
                  <div className='col-8 col-sm-10 col-md-10 col-lg-10 col-xl-10'>
                    <div className='input-group mb-3'>
                      <span className='input-group-text w-25' id='basic-addon1'>
                        Entity
                      </span>

                      <SelectDropdown
                        id='businessEntity'
                        placeholder='Business entity'
                        options={businessEntityOptions}
                        value={formik.values.businessEntity}
                        onChange={(value) => {
                          formik.setFieldValue("businessEntity", value);

                          formik.setFieldValue(
                            "clientInfo.businessEntity",
                            value
                          );
                          formik.setFieldValue(
                            "clientInfo.defaultBusinessEntity",
                            value
                          );
                          setDefaultBusinessEntityId(value);
                        }}
                        disabled={
                          isLoading || businessEntityOptions.length == 1
                        }
                      />
                    </div>
                    {formik.touched.businessEntity &&
                      formik.errors.businessEntity && (
                        <div className='text-danger'>
                          {formik.errors.businessEntity}
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {clientCount && clientCount > 1 && (
                <div className='col-sm-12 col-md-6 col-lg-6 col-xl-6'>
                  <div className='input-group mb-3'>
                    <span className='input-group-text w-25'>Client</span>
                    <SelectDropdown
                      id='client'
                      placeholder='Name'
                      options={clientOptions}
                      value={formik.values.client}
                      onChange={(value) => {
                        // setSelectedClientId(value);
                        setDefaultClientId(value);
                        formik.setFieldValue("client", value);
                        formik.setFieldValue("clientInfo.client", value);
                        const findClient = clientOptions.find(
                          (option) => option.value === value
                        );
                        setClientName(findClient?.label || "");
                      }}
                      disabled={isLoading}
                    />
                  </div>
                  {formik.touched.client && formik.errors.client && (
                    <div className='text-danger'>{formik.errors.client}</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* </div> */}

          <div className='row'>
            <div className='col-sm-12 col-md-3 col-lg-3 col-xl-3'>
              <div className='custom-card'>
                {isUserCustomer ? (
                  <h6 className='custom-card-header d-flex justify-content-between'>
                    <span> Choose Category</span>
                    <div className='input-group w-auto me-2'>
                      <label
                        className='form-check-label mt-1'
                        htmlFor='read-unread'>
                        {languageLabel}
                      </label>

                      <div className='form-check form-switch form-check-reverse'>
                        <input
                          className='form-check-input fs-5'
                          type='checkbox'
                          role='switch'
                          id='read-unread'
                          checked={isChecked}
                          onChange={handleLanguageLabel}
                        />
                      </div>
                    </div>
                  </h6>
                ) : (
                  <h6 className='custom-card-header'>Choose Category</h6>
                )}

                <div className='pb-1 pt-3 px-3 customer-category-list'>
                  <ul>
                    {categoryOptions &&
                      categoryOptions.map((item, index) => (
                        <li key={index}>
                          <div className='form-check form-check-inline'>
                            <input
                              className='form-check-input'
                              type='radio'
                              name='category'
                              id={`catid${index}`}
                              value={item.id}
                              checked={formik.values.category === item.id}
                              onChange={() => {
                                formik.setFieldValue("category", item.id);
                                setSelectedCategoryId(item.id);
                                formik.setFieldValue("subCategory", "");
                              }}
                            />
                            <label
                              className='form-check-label'
                              htmlFor={`catid${index}`}>
                              {isChecked
                                ? item.category_in_english
                                : item.category_in_bangla}
                            </label>
                          </div>
                          {formik.touched.category && formik.errors.category ? (
                            <div className='text-danger'>
                              {formik.errors.category}
                            </div>
                          ) : null}
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </div>
            {subCategoryOptions.length > 0 && (
              <div className='col-sm-12 col-md-9 col-lg-9 col-xl-9'>
                <div className='custom-card'>
                  <h6 className='custom-card-header'>Pick your item</h6>
                  <div className='pb-1 pt-3 px-3 customer-subcategory-list'>
                    <ul>
                      {(subCategoryOptions &&
                        subCategoryOptions.map((item, index) => (
                          <li key={index}>
                            <div className='form-check form-check-inline'>
                              <input
                                className='form-check-input'
                                type='radio'
                                name='subCategory'
                                id={`subid${index}`}
                                value={item.id}
                                checked={formik.values.subCategory === item.id}
                                onChange={() => {
                                  formik.setFieldValue("subCategory", item.id);
                                }}
                              />
                              <label
                                className='form-check-label'
                                htmlFor={`subid${index}`}>
                                {isChecked
                                  ? item.sub_category_in_english
                                  : item.sub_category_in_bangla}
                              </label>
                            </div>
                            {formik.touched.subCategory &&
                            formik.errors.subCategory ? (
                              <div className='text-danger'>
                                {formik.errors.subCategory}
                              </div>
                            ) : null}
                          </li>
                        ))) || <p>No Record Found !</p>}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className='row'>
            <div className='col-12'>
              <div className='input-group mb-3'>
                <span className='input-group-text'>
                  {faPhoneIcon} Mobile No.
                </span>
                <input
                  className='form-control'
                  id='mobileNumber'
                  type='text'
                  placeholder='আপনার মোবাইল নম্বর টাইপ করুন'
                  value={formik.values.mobileNumber}
                  onChange={formik.handleChange}
                />
              </div>
              {formik.touched.mobileNumber && formik.errors.mobileNumber ? (
                <div className='text-danger'>{formik.errors.mobileNumber}</div>
              ) : null}
            </div>
            <div className='col-12'>
              <div className=''>
                <input
                  ref={clearAttachtmentRef}
                  className='form-control'
                  id='attachment'
                  type='file'
                  multiple
                  onChange={(e) => {
                    formik.setFieldValue("attachment", e.currentTarget.files);
                  }}
                />
              </div>
            </div>
            <div className='col-12'>
              <div className='input-group my-3'>
                <span className='input-group-text'>Description</span>
                <textarea
                  className='form-control'
                  rows='1'
                  id='descriptions'
                  value={formik.values.descriptions}
                  onChange={formik.handleChange}></textarea>
              </div>
            </div>
            <div className='col-12'>
              <div className='d-flex justify-content-end gap-1'>
                {hasPermission("Raise_Ticket") && (
                  <button
                    type='submit'
                    className='custom-btn-for-canvas'
                    onClick={() => setSubmitType("forwardToHQ")}>
                    <i className='bi bi-send me-1'></i>টিকেট করুন
                  </button>
                )}

                {/* {hasPermission("Self_Ticket") && (
                  <button
                    type='submit'
                    className='custom-btn-for-canvas'
                    onClick={() => setSubmitType("self_ticket_create")}>
                    {isUserCustomer ? (
                      <span>
                        <i className='bi bi-send me-1'></i>
                        টিকেট করুন
                      </span>
                    ) : (
                      <span>
                        <i className='bi bi-person-fill-down me-1'></i>
                        Self Ticket
                      </span>
                    )}
                  </button>
                )} */}
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
