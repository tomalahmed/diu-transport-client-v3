import { ThemeProvider } from 'next-themes';
import { RouterProvider } from 'react-router';
import { LoadingScreen } from './components/LoadingScreen';
import { Toaster } from './components/ui/sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { router } from './routes';

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingScreen variant="fullscreen" label="Restoring session…" />;
  }

  return <RouterProvider router={router} />;
}

export default function App() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="diu-color-mode"
    >
      <AuthProvider>
        <AppRoutes />
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}
