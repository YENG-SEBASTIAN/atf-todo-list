import ToastViewport from './components/common/ToastViewport';
import AuthProvider from './contexts/AuthProvider';
import ToastProvider from './contexts/ToastProvider';
import { useBackendKeepAlive } from './hooks/useBackendKeepAlive';
import AppRouter from './routes/AppRouter';

export default function App() {
  useBackendKeepAlive();

  return (
    <ToastProvider>
      <AuthProvider>
        <AppRouter />
        <ToastViewport />
      </AuthProvider>
    </ToastProvider>
  );
}
