import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { isTokenValid } from "../utils/tokenUtils";

function ProtectedRoute({ allowedRoles }) {
    const { user, isAuthenticated } = useAuth();

    const token = localStorage.getItem("token");

    if (!isAuthenticated || !isTokenValid(token)) {
        return <Navigate to="/login" replace />;
    }

    if (
        allowedRoles?.length &&
        !allowedRoles.some(
            (role) => user.roles.includes(role)
        )
    ) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;