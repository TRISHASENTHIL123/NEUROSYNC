import React, { useState, useLayoutEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, AlertCircle } from 'lucide-react';

/**
 * Dispatches a custom 'notify' event on the window object.
 * @param {string} message
 * @param {'success' | 'error' | 'warning' | 'info'} type
 */
export const notify = (message, type = 'info') => {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('notify', {
      detail: {
        message,
        type,
        id: Date.now() + Math.random(),
      },
    });
    window.dispatchEvent(event);
  }
};

const NotificationStack = () => {
  const [notifications, setNotifications] = useState([]);

  useLayoutEffect(() => {
    const handleNotification = (e) => {
      const detail = e.detail;
      if (!detail) return;

      const newNotification = {
        id: detail.id || Date.now() + Math.random(),
        message: detail.message || '',
        type: detail.type || 'info',
      };

      setNotifications((prev) => [...prev, newNotification]);

      // Auto-dismiss after 4000ms
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== newNotification.id));
      }, 4000);
    };

    window.addEventListener('notify', handleNotification);
    return () => {
      window.removeEventListener('notify', handleNotification);
    };
  }, []);

  const dismiss = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  if (!notifications.length) return null;

  return (
    <div className="notification-stack" style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999 }}>
      {notifications.map((n) => {
        const isSuccess = n.type === 'success';
        const isWarning = n.type === 'warning';
        const isError = n.type === 'error';

        return (
          <div
            key={n.id}
            className={`notification-item notification-${n.type || 'info'}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              marginBottom: '0.5rem',
              borderRadius: '0.5rem',
              background: '#1e293b',
              color: '#f8fafc',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
              border: `1px solid ${isSuccess ? '#10b981' : isError ? '#f43f5e' : isWarning ? '#f59e0b' : '#6366f1'}`,
            }}
          >
            <div className="notification-icon">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {isError && <AlertCircle className="w-5 h-5 text-rose-400" />}
              {isWarning && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {!isSuccess && !isError && !isWarning && <Info className="w-5 h-5 text-indigo-400" />}
            </div>
            <div className="notification-message" style={{ fontSize: '0.875rem', fontWeight: 500 }}>
              {n.message}
            </div>
            <button
              onClick={() => dismiss(n.id)}
              className="notification-close"
              aria-label="Close notification"
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', marginLeft: 'auto' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationStack;
