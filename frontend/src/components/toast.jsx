import React, { useEffect, useState } from 'react';

const Toast = ({ title, description, type = 'info', duration = 5000 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div className={`toast toast-${type}`}>
      <div>
        {title && <strong>{title}</strong>}
        {description && <div>{description}</div>}
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="btn btn-ghost btn-sm"
        aria-label="Fechar toast"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
