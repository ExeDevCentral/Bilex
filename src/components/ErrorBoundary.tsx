import React from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[Bilex ErrorBoundary]', error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-shell" role="alert" aria-live="assertive">
          <div className="error-boundary-card glass-panel">
            <div className="error-boundary-emblem" aria-hidden="true">
              <BookOpen size={28} />
            </div>
            <h1 className="error-boundary-title">Interrupción en la lectura del códice</h1>
            <p className="error-boundary-desc">
              Ocurrió un error inesperado al renderizar esta vista. Tus ajustes guardados siguen intactos.
            </p>
            <div className="error-boundary-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={this.handleReload}
              >
                <RefreshCw size={15} />
                <span>Recargar Bilex</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={this.handleReset}
              >
                Intentar continuar
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
