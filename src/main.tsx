import { useEffect } from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import './index.css';

function BootReady() {
  useEffect(() => {
    (window as Window & { __helloSacheeBootStarted?: () => void }).__helloSacheeBootStarted?.();
  }, []);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
    <BootReady />
  </>,
);
