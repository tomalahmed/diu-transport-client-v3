import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { BusAssistantChat } from './components/BusAssistantChat';
import { AuthProvider } from './context/AuthContext';
import { router } from './routes';

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <BusAssistantChat />
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
