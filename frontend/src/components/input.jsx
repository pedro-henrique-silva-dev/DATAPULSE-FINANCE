import React from "react";

const Input = ({ type = "text", placeholder, label, value, onChange, disabled }) => {
  return (
    <div className="form-group">
      {label && <div className="form-label">{label}</div>}
      <input
        type={type}
        placeholder={placeholder}
        className="form-input"
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
};

Input.defaultProps = {
  placeholder: "",
};

export default Input;

