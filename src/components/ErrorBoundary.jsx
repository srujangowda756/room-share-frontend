import { Component } from 'react';

/**
 * Top-level render error boundary.
 * React requires a class component for getDerivedStateFromError/componentDidCatch.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ paddingBlock: '48px' }}>
          <section className="card stack-md" role="alert">
            <h1 className="page-title">Something went wrong</h1>
            <p className="page-subtitle">
              The interface hit an unexpected error and could not render this view.
            </p>
            {this.state.errorMessage ? (
              <p className="field-hint">{this.state.errorMessage}</p>
            ) : null}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={this.handleReset}
              >
                Try again
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => window.location.assign('#/')}
              >
                Go to home
              </button>
            </div>
          </section>
        </div>
      );
    }

    return this.props.children;
  }
}
