import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { verifyAdminOnServer } from '../../services/authService';
import { PageLoader } from '../common/LoadingState';

export default function AdminProtectedRoute({ children }) {
  const { user, isAuthenticated, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();
  const [serverChecked, setServerChecked] = useState(false);
  const [serverDenied, setServerDenied] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkServer() {
      if (!isAuthenticated || !isAdmin || !user?.idToken) {
        if (active) setServerChecked(true);
        return;
      }
      try {
        await verifyAdminOnServer(user.idToken);
        if (active) setServerChecked(true);
      } catch {
        if (active) {
          setServerDenied(true);
          setServerChecked(true);
          await signOut();
        }
      }
    }
    if (!loading) {
      checkServer();
    }
    return () => {
      active = false;
    };
  }, [loading, isAuthenticated, isAdmin, user?.idToken, signOut]);

  if (loading || !serverChecked) {
    return <PageLoader label="Verifying Administrator Privileges…" />;
  }

  if (!isAuthenticated || !isAdmin || serverDenied) {
    return (
      <Navigate
        to="/admin/login"
        state={{
          from: location,
          denied: isAuthenticated && !isAdmin,
        }}
        replace
      />
    );
  }

  return children;
}
