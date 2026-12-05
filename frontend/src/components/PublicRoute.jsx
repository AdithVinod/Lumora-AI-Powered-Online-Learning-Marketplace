import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { homeFor } from "../utils/homeFor";

export default function PublicRoute({ prefer }) {
  const user = useSelector((state) => state.auth.user);
  if (user) return <Navigate to={homeFor(user, prefer)} replace />;
  return <Outlet />;
}
