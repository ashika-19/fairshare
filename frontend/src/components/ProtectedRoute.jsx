import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "./states";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <PageLoader />;
  if (!user) {
    return (
      <Navigate
        to={pathname === "/" ? "/welcome" : "/login"}
        replace
        state={{ from: pathname }}
      />
    );
  }
  return <Outlet />;
}
