import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "./Loader.jsx";
import { homePath } from "../utils/format.js";

// roles is optional. Example: roles={["admin"]}
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && roles.indexOf(user.role) === -1) {
    return <Navigate to={homePath(user.role)} replace />;
  }
  return children;
}
