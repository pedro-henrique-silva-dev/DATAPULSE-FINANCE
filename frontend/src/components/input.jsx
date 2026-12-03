import React from 'react';

const Input = ({
  id,
  name,
  type = 'text',
  placeholder = '',
  label,
  value,
  onChange,
  disabled = false,
  required = false,
  step,
  min,
  className = '',
}) => {
  return (
    <div className={`form-group ${className}`.trim()}>
      {label && (
        <label className="form-label" htmlFor={id}>
          {label}
        </label>
      )}
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        className="form-input"
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        step={step}
        min={min}
      />
    </div>
  );
};

export default Input;
