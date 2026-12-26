import React from 'react';
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  retryLabel?: string;
  homeLabel?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught render error:', error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  private handleGoHome = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.title ?? 'Algo salió mal al mostrar esta pantalla';
    const description =
      this.props.description ??
      'Intenta recargar esta vista o regresa a la tienda para continuar sin perder tu compra.';
    const retryLabel = this.props.retryLabel ?? 'Reintentar';
    const homeLabel = this.props.homeLabel ?? 'Volver a la tienda';

    return (
      <div
        role="alert"
        data-testid="error-boundary-fallback"
        className="max-w-xl mx-auto px-4 py-12"
      >
        <div className="liquid-glass rounded-[26px] p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-rose-300 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-extrabold text-white">{title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="min-h-[44px] px-5 rounded-full btn-primary-nuvem text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{retryLabel}</span>
            </button>
            {this.props.onReset && (
              <button
                type="button"
                onClick={this.handleGoHome}
                className="min-h-[44px] px-5 rounded-full border border-white/[0.16] bg-white/[0.06] hover:bg-white/[0.12] text-xs sm:text-sm font-bold text-slate-100 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{homeLabel}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
