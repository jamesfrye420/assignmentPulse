import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-shell">
          <div className="error-panel">
            <div className="error-icon">
              <AlertTriangle size={40} />
            </div>
            <div className="error-eyebrow">Something interrupted this page</div>
            <div>
              <h2 className="error-title">Something went wrong</h2>
              <p className="error-body">{this.state.error?.message || 'An unexpected error occurred'}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="ui-button"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
