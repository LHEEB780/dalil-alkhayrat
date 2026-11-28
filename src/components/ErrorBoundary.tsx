import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Language } from '../types/index.ts';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  language?: Language;
  fallbackTitle?: string;
  fallbackMessage?: string;
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: ''
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected error'
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Caught component error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      const isAr = (this.props.language ?? 'ar') === 'ar';
      return (
        <div
          className={`flex flex-col items-center justify-center text-center bg-white border border-amber-200 rounded-2xl ${
            this.props.compact ? 'p-6 min-h-[280px]' : 'p-8 min-h-[360px] m-4 shadow-sm'
          }`}
          dir={isAr ? 'rtl' : 'ltr'}
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-[#221F1F] mb-1">
            {this.props.fallbackTitle ||
              (isAr ? 'تعذر عرض هذا الجزء مؤقتاً' : 'Unable to display this section temporarily')}
          </h3>
          <p className="text-xs text-[#6B7280] max-w-md mb-4">
            {this.props.fallbackMessage ||
              (isAr
                ? 'حدث خطأ غير متوقع أثناء تحميل الواجهة. يمكنك إعادة المحاولة دون فقدان بياناتك.'
                : 'An unexpected error occurred while rendering this view. You can retry safely.')}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00A046] hover:bg-[#008A3C] text-white text-xs font-extrabold cursor-pointer transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
