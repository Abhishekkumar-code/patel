import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export function Protected({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-status">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
