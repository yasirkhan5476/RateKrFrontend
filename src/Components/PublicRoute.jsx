import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/authContext.jsx";

export default function PublicRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    const redirectTo = location.state?.from || "/projects";
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}