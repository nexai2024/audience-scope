'use client';
import React from 'react';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiAlertTriangle, FiRefreshCw, FiHome } = FiIcons;

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  retryCount: number;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; retry: () => void; goHome: () => void }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  maxRetries?: number;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimeouts: NodeJS.Timeout[] = [];

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Call error handler if provided
    this.props.onError?.(error, errorInfo);

    // Log to external service in production
    if (process.env.NODE_ENV === 'production') {
      this.logErrorToService(error, errorInfo);
    }
  }

  componentWillUnmount() {
    // Clear any pending retry timeouts
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  private logErrorToService = (error: Error, errorInfo: React.ErrorInfo) => {
    try {
      // Log to console for now - in production, integrate with error monitoring service
      console.error('Production Error:', {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      });

      // TODO: Integrate with error monitoring service like Sentry
      // window.Sentry?.captureException(error, {
      //   contexts: {
      //     react: {
      //       componentStack: errorInfo.componentStack,
      //     },
      //   },
      // });
    } catch (loggingError) {
      console.error('Failed to log error:', loggingError);
    }
  };

  private retry = () => {
    const { maxRetries = 3 } = this.props;
    const { retryCount } = this.state;

    if (retryCount < maxRetries) {
      // Clear previous retry timeout
      this.retryTimeouts.forEach(timeout => clearTimeout(timeout));

      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, retryCount) * 1000;

      const timeout = setTimeout(() => {
        this.setState(prevState => ({
          hasError: false,
          error: null,
          errorInfo: null,
          retryCount: prevState.retryCount + 1,
        }));
      }, delay);

      this.retryTimeouts.push(timeout);
    }
  };

  private goHome = () => {
    window.location.href = '/';
  };

  private reset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    });
  };

  render() {
    const { hasError, error, retryCount } = this.state;
    const { children, fallback: Fallback, maxRetries = 3 } = this.props;

    if (hasError && error) {
      // Use custom fallback if provided
      if (Fallback) {
        return <Fallback error={error} retry={this.retry} goHome={this.goHome} />;
      }

      // Default error boundary UI
      const isRetryable = this.isRetryableError(error);
      const canRetry = retryCount < maxRetries && isRetryable;

      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="mb-6">
              <SafeIcon icon={FiAlertTriangle} className="text-red-500 text-5xl mx-auto mb-4" name={undefined} />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Something went wrong
              </h1>
              <p className="text-gray-600 mb-4">
                {this.getErrorMessage(error)}
              </p>
            </div>

            <div className="space-y-3">
              {canRetry && (
                <button
                  onClick={this.retry}
                  className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center"
                >
                  <SafeIcon icon={FiRefreshCw} className="mr-2" name={undefined} />
                  Try Again {retryCount > 0 && `(${retryCount}/${maxRetries})`}
                </button>
              )}

              <button
                onClick={this.goHome}
                className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center"
              >
                <SafeIcon icon={FiHome} className="mr-2" name={undefined} />
                Go Home
              </button>

              {process.env.NODE_ENV === 'development' && (
                <details className="mt-4 text-left">
                  <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                    Error Details (Development)
                  </summary>
                  <div className="mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-red-600 overflow-auto max-h-40">
                    <div className="font-semibold mb-1">Error:</div>
                    <div className="mb-3">{error.message}</div>
                    {error.stack && (
                      <>
                        <div className="font-semibold mb-1">Stack:</div>
                        <div className="whitespace-pre-wrap">{error.stack}</div>
                      </>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return children;
  }

  private isRetryableError(error: Error): boolean {
    // Define retryable error patterns
    const retryablePatterns = [
      /network/i,
      /fetch/i,
      /timeout/i,
      /connection/i,
      /503/i,
      /502/i,
      /500/i,
      /ECONNRESET/i,
      /ENOTFOUND/i,
    ];

    const retryableMessage = retryablePatterns.some(pattern =>
      pattern.test(error.message) ||
      pattern.test(error.name) ||
      (error.stack && pattern.test(error.stack))
    );

    // Don't retry authentication, validation, or permission errors
    const nonRetryablePatterns = [
      /401/i,
      /403/i,
      /404/i,
      /422/i,
      /validation/i,
      /authentication/i,
      /permission/i,
      /unauthorized/i,
    ];

    const nonRetryableMessage = nonRetryablePatterns.some(pattern =>
      pattern.test(error.message) ||
      pattern.test(error.name)
    );

    return retryableMessage && !nonRetryableMessage;
  }

  private getErrorMessage(error: Error): string {
    // Provide user-friendly error messages
    if (error.message.includes('Network')) {
      return 'Unable to connect to our servers. Please check your internet connection and try again.';
    }

    if (error.message.includes('API')) {
      return 'Our services are temporarily unavailable. Please try again in a few moments.';
    }

    if (error.message.includes('Authentication')) {
      return 'There was an issue with your session. Please sign in again.';
    }

    if (error.message.includes('validation')) {
      return 'The information provided is not valid. Please check your input and try again.';
    }

    // Generic message for unknown errors
    return 'An unexpected error occurred. Our team has been notified and is working on a fix.';
  }
}

// Hook for handling async errors in functional components
export const useErrorHandler = () => {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const captureError = React.useCallback((error: Error) => {
    console.error('Async error captured:', error);
    setError(error);

    // Log to external service in production
    if (process.env.NODE_ENV === 'production') {
      try {
        console.error('Production Async Error:', {
          message: error.message,
          stack: error.stack,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href,
        });
      } catch (loggingError) {
        console.error('Failed to log async error:', loggingError);
      }
    }
  }, []);

  // Wrap async functions to automatically catch and handle errors
  const withErrorHandling = React.useCallback(
    <T extends (...args: any[]) => Promise<any>>(asyncFn: T): T => {
      return (async (...args: Parameters<T>) => {
        try {
          return await asyncFn(...args);
        } catch (err) {
          const error = err instanceof Error ? err : new Error(String(err));
          captureError(error);
          throw error;
        }
      }) as T;
    },
    [captureError]
  );

  return {
    error,
    setError,
    resetError,
    captureError,
    withErrorHandling,
  };
};

export default ErrorBoundary;