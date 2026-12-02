import React from 'react';
import { AlertCircle } from 'lucide-react';

class ErrorHandler extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorHandler caught an error:', error, errorInfo);
  }

  render() {
    // Check if passed an explicit error prop as fallback/banner
    const explicitError = this.props.error;

    if (this.state.hasError || explicitError) {
      const errorMessage =
        this.state.error?.message ||
        (typeof explicitError === 'string' ? explicitError : explicitError?.message) ||
        'Something went wrong. Please try again.';

      return (
        <div
          role="alert"
          className="error-boundary-fallback error-banner"
          style={{
            padding: '1rem',
            margin: '1rem 0',
            backgroundColor: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid #f43f5e',
            borderRadius: '0.5rem',
            color: '#f43f5e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>Something went wrong: {errorMessage}</span>
          </div>
          {this.props.onDismiss && (
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                this.props.onDismiss();
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#f43f5e',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Dismiss
            </button>
          )}
        </div>
      );
    }

    return this.props.children || null;
  }
}

export default ErrorHandler;
