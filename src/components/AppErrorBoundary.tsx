import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  error: Error | null;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Hello Sachee render error:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <main
          role="alert"
          className="min-h-screen bg-[#F6F7F9] text-slate-900 flex items-center justify-center p-6"
        >
          <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Hello Sachee</p>
            <h1 className="mt-3 text-xl font-bold">Something went wrong while opening the app.</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              App එක load වෙද්දී දෝෂයක් ඇති වුණා. Reload කරන්න. ගැටලුව දිගටම තිබුණොත් පහත error message එක support සඳහා භාවිතා කරන්න.
            </p>
            <pre className="mt-4 max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3 text-xs text-rose-700">
              {this.state.error.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Reload app
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
