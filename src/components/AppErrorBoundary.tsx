import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryProps { children: ReactNode; }
interface AppErrorBoundaryState { error: string | null; }

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error: error.message || 'Unknown application error' };
  }

  componentDidMount(): void {
    window.addEventListener('error', this.handleWindowError);
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  componentWillUnmount(): void {
    window.removeEventListener('error', this.handleWindowError);
    window.removeEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Hello Sachee render error:', error, info.componentStack);
  }

  private handleWindowError = (event: ErrorEvent): void => {
    // A failed image, audio file, iframe or other optional resource must never
    // replace the whole study app with the fatal-error screen.
    const target = event.target;
    if (target && target !== window) {
      if (!(target instanceof HTMLScriptElement) && !(target instanceof HTMLLinkElement)) return;
      const resource = target instanceof HTMLScriptElement ? target.src : target.href;
      this.setState({ error: `Failed to load critical app resource: ${resource}` });
      return;
    }
    this.setState({ error: event.message || 'A critical JavaScript error stopped the app.' });
  };

  private handleUnhandledRejection = (event: PromiseRejectionEvent): void => {
    // API/network/notification promise failures are recoverable. Log them and
    // keep the rest of the app interactive; feature handlers show their own
    // sync/error feedback. Only React render failures are fatal.
    console.error('Hello Sachee recoverable async error:', event.reason);
  };

  private repairApp = async (): Promise<void> => {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch (error) {
      console.error('Hello Sachee cache repair failed:', error);
    } finally {
      window.location.replace(`${window.location.pathname}?app-repair=${Date.now()}`);
    }
  };

  render(): ReactNode {
    if (this.state.error) {
      return (
        <main role="alert" className="min-h-screen bg-[#FFF9EF] text-slate-900 flex items-center justify-center p-6">
          <section className="w-full max-w-lg rounded-3xl border border-amber-200 bg-white p-7 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Hello Sachee recovery</p>
            <h1 className="mt-3 text-xl font-bold">The app could not finish loading.</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              App එක load වෙද්දී දෝෂයක් ඇති වුණා. Repair App තෝරන්න. මෙය පරණ offline app cache සහ service worker refresh කරයි; saved lessons සහ study progress මකා නොදමයි.
            </p>
            <pre className="mt-4 max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-amber-50 p-3 text-xs text-rose-700">{this.state.error}</pre>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700">Reload</button>
              <button type="button" onClick={this.repairApp} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#E9843E] px-5 text-sm font-semibold text-white">Repair App</button>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
