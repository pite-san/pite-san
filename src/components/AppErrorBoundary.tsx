import { Component, ErrorInfo, ReactNode } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/finance';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

function readSavedLanguage(): Language {
  try {
    return localStorage.getItem('suu-buu:lang:v1') === 'my' ? 'my' : 'en';
  } catch {
    return 'en';
  }
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep diagnostics in the console so crash details remain inspectable.
    console.error('Pite San encountered a render error:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const t = TRANSLATIONS[readSavedLanguage()];

    return (
      <div
        role="alert"
        className="suu-ambient-bg min-h-dvh flex items-center justify-center px-4 py-10 text-slate-800"
      >
        <div className="glass-neu rounded-3xl w-full max-w-md p-6 sm:p-8 text-center space-y-4">
          <div className="neu-icon-well w-14 h-14 rounded-2xl mx-auto flex items-center justify-center text-amber-600 text-2xl">
            !
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-slate-800">{t.errorBoundaryTitle}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{t.errorBoundaryMessage}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {t.errorBoundaryRetry}
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer"
            >
              {t.errorBoundaryReload}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
