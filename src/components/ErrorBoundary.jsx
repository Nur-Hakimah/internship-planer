import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App crashed:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-center text-slate-100">
          <div className="max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
            <h1 className="text-2xl font-semibold">Something went wrong</h1>
            <p className="mt-3 text-sm text-slate-400">The planner hit an unexpected error. Please refresh and try again.</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-violet-600 px-4 py-2 text-sm font-medium text-white"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
