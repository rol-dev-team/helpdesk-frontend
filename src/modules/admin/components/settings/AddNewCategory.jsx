import React, { useContext, useEffect, useState } from "react";
import { useFormik } from "formik";
import { categoryValidationSchema } from "../../../../schema/ValidationSchemas";
import { SelectDropdown } from "./../SelectDropdown";
import {
  fetchCategoryById,
  store,
  update,
} from "../../../../api/api-client/settings/categoryApi";
import { fetchCompany } from "../../../../api/api-client/settings/companyApi";
import {
  fetchAllTeam,
  fetchTeam,
} from "../../../../api/api-client/settings/teamApi";

import { userContext } from "../../../context/UserContext";
import {
  errorMessage,
  successMessage,
} from "../../../../api/api-config/apiResponseMessage";

export const AddNewCategory = ({ id }) => {
  const { user } = useContext(userContext);
  const [options, setOptions] = useState([]);
  const [teamOptions, setTeamOptions] = useState([]);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);

    const fetchBusinessEntityOptions = () => {
      fetchCompany({
        userType: user?.type,
        userId: user?.id,
      }).then((response) => {
        setOptions(
          response.result.map((option) => ({
            value: option.id,
            label: option.company_name,
          }))
        );
      });
    };

    const fetchTeamOptions = () => {
      fetchAllTeam().then((response) => {
        setTeamOptions(
          response.data.map((option) => ({
            value: option.id,
            label: option.team_name,
          }))
        );
      });
    };

    Promise.all([fetchBusinessEntityOptions(), fetchTeamOptions()])
      .catch(errorMessage)
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const formik = useFormik({
    initialValues: {
      companyId: "",
      teamId: [],
      categoryInEnglish: "",
      categoryInBangla: "",
    },
    validationSchema: categoryValidationSchema,
    onSubmit: (values, { resetForm }) => {
      setIsLoading(true);
      const apiCall = id ? update(id, values) : store(values);
      apiCall
        .then((response) => {
          successMessage(response);
          resetForm();
        })
        .catch(errorMessage)
        .finally(() => {
          setIsLoading(false);
        });
    },
  });

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      fetchCategoryById(id)
        .then((response) => {
          const teamOptions = response.data.category_team.map((team) => ({
            value: team.team_id,
          }));
          formik.setValues({
            companyId: response.data.category.company_id || "",
            teamId: teamOptions.map((option) => option.value),
            categoryInEnglish: response.data.category.category_in_english || "",
            categoryInBangla: response.data.category.category_in_bangla || "",
          });
        })
        .catch(errorMessage)
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [id]);

  return (
    <div className='row'>
      <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
        <div class='alert alert-secondary p-2' role='alert'>
          <h6>{id ? "Update" : "Create"} Category</h6>
          <span>
            <i>Please input the required information.</i>
          </span>
        </div>
      </div>
      <div className='col-sm-12 col-md-6 col-lg-6 col-xl-6'>
        <form onSubmit={formik.handleSubmit}>
          <div className='row'>
            <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
              <div class='input-group mb-3'>
                <span
                  class='input-group-text w-25 label-cat-w'
                  id='basic-addon1'>
                  Business Entity
                </span>

                <SelectDropdown
                  id='companyId'
                  placeholder='Business entity'
                  options={options}
                  value={formik.values.companyId}
                  onChange={(value) => formik.setFieldValue("companyId", value)}
                  disabled={isLoading}
                />
              </div>
              {formik.touched.companyId && formik.errors.companyId ? (
                <div className='text-danger'>{formik.errors.companyId}</div>
              ) : null}
            </div>

            <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
              <div class='input-group mb-3'>
                <span
                  class='input-group-text w-25 label-cat-w'
                  id='basic-addon1'>
                  Team
                </span>

                <SelectDropdown
                  id='teamId'
                  placeholder='Team'
                  options={teamOptions}
                  value={formik.values.teamId}
                  onChange={(value) => formik.setFieldValue("teamId", value)}
                  disabled={isLoading}
                  isMulti={true}
                />
              </div>
              {formik.touched.teamId && formik.errors.teamId ? (
                <div className='text-danger'>{formik.errors.teamId}</div>
              ) : null}
            </div>

            <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
              <div class='input-group mb-3'>
                <span
                  class='input-group-text w-25 label-cat-w'
                  id='basic-addon1'>
                  Category in English
                </span>
                <input
                  type='text'
                  class='form-control'
                  id='categoryInEnglish'
                  placeholder='Category name'
                  value={formik.values.categoryInEnglish}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
              {formik.touched.categoryInEnglish &&
              formik.errors.categoryInEnglish ? (
                <div className='text-danger'>
                  {formik.errors.categoryInEnglish}
                </div>
              ) : null}
            </div>
            <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
              <div class='input-group mb-3'>
                <span
                  class='input-group-text w-25 label-cat-w'
                  id='basic-addon1'>
                  Category in বাংলা
                </span>
                <input
                  type='text'
                  class='form-control'
                  id='categoryInBangla'
                  placeholder='ক্যাটাগরির নাম'
                  value={formik.values.categoryInBangla}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
              {formik.touched.categoryInBangla &&
              formik.errors.categoryInBangla ? (
                <div className='text-danger'>
                  {formik.errors.categoryInBangla}
                </div>
              ) : null}
            </div>

            <div className='text-end'>
              <button type='submit' className='custom-btn'>
                {isLoading
                  ? id
                    ? "Updating..."
                    : "Saving..."
                  : id
                  ? "Update"
                  : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
