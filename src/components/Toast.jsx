// src/components/Toast.jsx
import { useEffect } from 'react';

export function Toast({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite" role="status">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type || ''}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
