import ToastViewport from './components/common/ToastViewport';
import AuthProvider from './contexts/AuthProvider';
import ToastProvider from './contexts/ToastProvider';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRouter />
        <ToastViewport />
      </AuthProvider>
    </ToastProvider>
  );
}
