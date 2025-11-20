import React from "react";
import Select from "react-select";

export const SelectDropdown = ({
  id,
  placeholder,
  options,
  value,
  onChange,
  disabled,
  isMulti,
}) => {
  const customStyles = {
    control: (provided) => ({
      ...provided,
      minHeight: "30px",
      height: "auto",
      width: "100%",
      // borderRadius: "0px 5px 5px 0px",
    }),
    valueContainer: (provided) => ({
      ...provided,
      // height: "30px",
      padding: "0 6px",
    }),
    input: (provided) => ({
      ...provided,
      margin: "0px",
    }),
    indicatorsContainer: (provided) => ({
      ...provided,
      height: "30px",
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 9999,
    }),
  };

  return (
    <Select
      id={id}
      className='form-control'
      options={options}
      placeholder={placeholder}
      styles={customStyles}
      value={
        isMulti
          ? options.filter((option) => value && value.includes(option.value))
          : (options && options.find((option) => option.value === value)) ||
            null
      }
      onChange={(selectedOption) => {
        if (isMulti) {
          onChange(selectedOption.map((option) => option.value));
        } else {
          onChange(selectedOption ? selectedOption.value : "");
        }
      }}
      isDisabled={disabled}
      isMulti={isMulti}
    />
  );
};
