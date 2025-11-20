import React, { useEffect, useRef, useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  AccessibilityHelp,
  Autosave,
  BalloonToolbar,
  Bold,
  Code,
  Essentials,
  FontBackgroundColor,
  FontColor,
  FontFamily,
  FontSize,
  Highlight,
  Italic,
  Paragraph,
  RemoveFormat,
  SelectAll,
  SpecialCharacters,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
  Undo,
  Table,
  TableToolbar,
  TableCellProperties,
  TableProperties,
} from "ckeditor5";

import { useFormik } from "formik";

import "ckeditor5/ckeditor5.css";
import { emailTemplateValidationSchema } from "../../../../schema/ValidationSchemas";
import {
  errorMessage,
  successMessage,
} from "../../../../api/api-config/apiResponseMessage";
import {
  fetchEmailAttribute,
  fetchEmailTemplateById,
  store,
  update,
} from "../../../../api/api-client/settings/emailApi";

export const AddNewEmail = ({ id }) => {
  const [editorContent, setEditorContent] = useState("");
  const editorRef = useRef();
  const [dropdownValue, setDropdownValue] = useState("");
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const editorConfig = {
    toolbar: {
      items: [
        "undo",
        "redo",
        "|",
        "fontSize",
        "fontFamily",
        "fontColor",
        "fontBackgroundColor",
        "|",
        "bold",
        "italic",
        "underline",
        "|",
        "highlight",
        "|",
        "insertTable",
        "tableColumn",
        "tableRow",
        "mergeTableCells",
        "tableProperties",
        "tableCellProperties",
      ],
    },
    plugins: [
      AccessibilityHelp,
      Autosave,
      BalloonToolbar,
      Bold,
      Code,
      Essentials,
      FontBackgroundColor,
      FontColor,
      FontFamily,
      FontSize,
      Highlight,
      Italic,
      Paragraph,
      RemoveFormat,
      SelectAll,
      SpecialCharacters,
      Strikethrough,
      Subscript,
      Superscript,
      Underline,
      Undo,
      Table,
      TableToolbar,
      TableCellProperties,
      TableProperties,
    ],
    fontFamily: {
      supportAllValues: true,
    },
    fontSize: {
      options: [10, 12, 14, "default", 18, 20, 22],
      supportAllValues: true,
    },
    initialData: "",
    placeholder: "Type or paste your content here!",
  };

  useEffect(() => {
    setIsLoading(true);
    fetchEmailAttribute()
      .then((response) => {
        setOptions(response.data);
      })
      .catch(errorMessage)
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleReady = (editor) => {
    editorRef.current = editor;
  };

  const insertTextAtCursor = (text) => {
    if (editorRef.current) {
      const editor = editorRef.current;
      const viewFragment = editor.data.processor.toView(text);
      const modelFragment = editor.data.toModel(viewFragment);
      editor.model.insertContent(
        modelFragment,
        editor.model.document.selection
      );
    }
  };

  const handleAssignVariableChange = (event) => {
    const value = event.target.value;
    setDropdownValue(value);
    if (value) {
      insertTextAtCursor(value);
      setDropdownValue("");
    }
  };

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      fetchEmailTemplateById(id)
        .then((response) => {
          formik.setValues({
            name: response.data.template_name || "",
            subject: response.data.subject || "",
            status: response.data.status || "",
            content: response.data.content || "",
          });
          setEditorContent(response.data.content || "");
        })
        .catch(errorMessage)
        .finally(() => setIsLoading(false));
    }
  }, [id]);

  const formik = useFormik({
    initialValues: {
      name: "",
      subject: "",
      status: "Active",
      content: "",
    },
    validationSchema: emailTemplateValidationSchema,
    onSubmit: (values, { resetForm }) => {
      setIsLoading(true);
      const apiCall = id ? update(id, values) : store(values);
      apiCall
        .then((response) => {
          successMessage(response);
          setEditorContent("");
          if (editorRef.current) {
            editorRef.current.setData("");
          }
          formik.setFieldValue("content", "");
        })
        .catch((error) => {
          errorMessage(error);
        })
        .finally(() => {
          setIsLoading(false);
          resetForm();
        });
    },
  });

  return (
    <div className='row'>
      <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
        <div className='alert alert-secondary p-2' role='alert'>
          <h6>{id ? "Update " : "Create "} New Email Template</h6>
          <span>
            <i>Please input the required information.</i>
          </span>
        </div>
      </div>
      <div className='col-sm-12 col-md-6 col-lg-6 col-xl-6'>
        <form onSubmit={formik.handleSubmit} className='row'>
          <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
            <div className='input-group mb-3'>
              <span className='input-group-text w-25' id='basic-addon1'>
                Name
              </span>
              <input
                type='text'
                name='name'
                className='form-control'
                placeholder='Template Name'
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.name}
              />
            </div>
            {formik.touched.name && formik.errors.name ? (
              <div className='text-danger'>{formik.errors.name}</div>
            ) : null}
          </div>
          <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
            <div className='input-group mb-3'>
              <span className='input-group-text w-25' id='basic-addon1'>
                Subject
              </span>
              <input
                type='text'
                name='subject'
                className='form-control'
                placeholder='Subject'
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.subject}
              />
            </div>
            {formik.touched.subject && formik.errors.subject ? (
              <div className='text-danger'>{formik.errors.subject}</div>
            ) : null}
          </div>
          <div className='col-sm-12 col-md-6 col-lg-6 col-xl-6'>
            <div className='mb-3'>
              <select
                className='form-select'
                defaultValue={dropdownValue}
                onChange={handleAssignVariableChange}>
                <option value=''>Select attribute</option>
                {options &&
                  options.map((attribute) => (
                    <option
                      key={attribute.id}
                      value={attribute.attribute_value}>
                      {attribute.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div className='col-sm-12 col-md-6 col-lg-6 col-xl-6'>
            <div className='mb-3 w-100 d-flex justify-content-end align-items-center'>
              <div className='form-check form-switch'>
                <input
                  className='form-check-input'
                  type='checkbox'
                  value={formik.values.status}
                  id='status'
                  checked={formik.values.status === "Active" ? true : false}
                  onChange={(e) => {
                    const newStatus = e.target.checked ? "Active" : "Inactive";
                    formik.setFieldValue("status", newStatus);
                  }}
                />
                <label className='form-check-label' htmlFor='status'>
                  {formik.values.status === "Active" ? "Active" : "Inactive"}
                </label>
              </div>
            </div>
          </div>
          <div className='col-sm-12 col-md-12 col-lg-12 col-xl-12'>
            <div className='mb-3'>
              <CKEditor
                editor={ClassicEditor}
                config={editorConfig}
                onReady={handleReady}
                data={formik.values.content}
                onChange={(event, editor) => {
                  let data = editor.getData();

                  formik.setFieldValue("content", data);
                  setEditorContent(data);
                }}
              />
              {formik.touched.content && formik.errors.content ? (
                <div className='text-danger'>{formik.errors.content}</div>
              ) : null}
            </div>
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
        </form>
      </div>
      <div className='col-sm-12 col-md-6 col-lg-6 col-xl-6'>
        <div
          className='card w-100 p-0 border rounded'
          style={{ minHeight: "412px", height: "auto" }}>
          <h6 className='card-header text-center'>Template Preview</h6>
          <div className='card-body bg-white'>
            <div
              dangerouslySetInnerHTML={{
                __html: editorContent
                  .replace("{Ticket Title}", "Sample Ticket Title")
                  .replace("{Ticket Number}", "12345")
                  .replace("{Age}", "30")
                  .replace("{Assigned By}", "Jane Doe")
                  .replace("{First Response Time}", "1 hour")
                  .replace("{Service Time}", "2 hours")
                  .replace("{Agent Name}", "John Doe")
                  .replace("{Comment}", "This is a sample comment.")
                  .replace("{Client Name}", "Acme Corporation"),
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
