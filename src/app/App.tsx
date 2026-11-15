import { ThemeProvider } from 'next-themes';
import { RouterProvider } from 'react-router';
import { BusAssistantChat } from './components/BusAssistantChat';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './context/AuthContext';
import { router } from './routes';

export default function App() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="diu-color-mode"
    >
      <AuthProvider>
        <RouterProvider router={router} />
        <BusAssistantChat />
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}
