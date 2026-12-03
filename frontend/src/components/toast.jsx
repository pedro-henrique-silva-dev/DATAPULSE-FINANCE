import React, { useState } from "react";

const Toast = ({ title, description, type = "info", duration = 5000 }) => {
  const [visible, setVisible] = useState(true);
  const toastTimeout = setTimeout(() => setVisible(false), duration);

  return (
    <div className="toast toast-{type}" visible={visible}>
      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="toast-close"
        aria-label="Fechar toast"
      >
        ×
      </button>
    </div>
  );
};

Toast.defaultProps = {
  duration: 5000,
};

export default Toast;

