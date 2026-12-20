import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (fallback) {
        return fallback(error, this.handleReset);
      }

      return (
        <main
          role="alert"
          style={{
            maxWidth: 'var(--measure-reading)',
            margin: 'var(--space-16) auto',
            padding: 'var(--space-6)',
            backgroundColor: 'var(--c-bg-panel)',
            border: '1px solid var(--c-border-gold)',
          }}
        >
          <h1>The realm flickers.</h1>
          <p>
            An unexpected error interrupted this view. You can try restoring the
            section or return home.
          </p>
          <p>
            <button type="button" onClick={this.handleReset}>
              Restore view
            </button>
          </p>
        </main>
      );
    }

    return children;
  }
}
