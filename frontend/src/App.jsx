import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { useAuthPlaceholder } from './hooks/useAuthPlaceholder';

/**
 * Root application component.
 */
export function App() {
  const { user, isAuthenticated, login, logout } = useAuthPlaceholder();

  return (
    <BrowserRouter>
      <AppRoutes
        user={user}
        isAuthenticated={isAuthenticated}
        onLogin={login}
        onLogout={logout}
      />
    </BrowserRouter>
  );
}

export default App;
