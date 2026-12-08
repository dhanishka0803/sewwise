import React, { Component, ErrorInfo } from 'react';
import Button from './Button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
          <div className="w-16 h-16 rounded-2xl bg-blush flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-risk" />
          </div>
          <h2 className="text-lg font-semibold text-ink mb-2">Something went wrong</h2>
          <p className="text-sm text-ink-muted mb-6 max-w-sm">
            An unexpected error occurred. Please try refreshing the page.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={this.handleReset}
              icon={<RefreshCw className="w-4 h-4" />}
            >
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/dashboard'}>
              Back to Dashboard
            </Button>
          </div>
          {(import.meta as any).env?.DEV && this.state.error && (
            <details className="mt-6 text-left max-w-lg">
              <summary className="text-xs text-ink-subtle cursor-pointer">Error details (dev only)</summary>
              <pre className="text-xs text-risk bg-blush p-3 rounded-lg mt-2 overflow-auto">
                {this.state.error.message}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
