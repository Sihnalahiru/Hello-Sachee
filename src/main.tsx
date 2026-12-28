import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import './index.css';

type BootWindow = Window & {
  __helloSacheeBootStarted?: () => void;
  __helloSacheeBootFailed?: (message: string) => void;
};

function BootReady() {
  useEffect(() => {
    (window as BootWindow).__helloSacheeBootStarted?.();
  }, []);
  return null;
}

async function startApplication(): Promise<void> {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Startup failed: #root mount element is missing.');
  }

  try {
    // Load the application after this bootstrap module has executed. This
    // catches module-evaluation/import failures that static imports cannot
    // report to the recovery screen.
    const { default: App } = await import('./App.tsx');
    createRoot(rootElement).render(
      <AppErrorBoundary>
        <App />
        <BootReady />
      </AppErrorBoundary>,
    );
  } catch (error) {
    const message = error instanceof Error
      ? error.stack || error.message
      : String(error);
    console.error('Hello Sachee startup failed:', error);
    (window as BootWindow).__helloSacheeBootFailed?.(message);
  }
}

void startApplication();
