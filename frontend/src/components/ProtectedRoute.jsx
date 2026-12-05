import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homeFor } from "../utils/homeFor";

export default function ProtectedRoute({ roles }) {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (roles && !roles.some((role) => user.roles.includes(role))) {
    return <Navigate to={homeFor(user)} replace />;
  }

  return <Outlet />;
}
