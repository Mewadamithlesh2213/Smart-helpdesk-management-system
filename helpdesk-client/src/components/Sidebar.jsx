import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import toast from "react-hot-toast";

function Sidebar({ isOpen, onClose }) {
    const { hasRole, logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: "bi-grid-1x2-fill",
            roles: ["Admin", "SupportAgent", "User"],
        },
        {
            name: "Tickets",
            path: "/tickets",
            icon: "bi-ticket-perforated",
            roles: ["Admin", "SupportAgent", "User"],
        },
        {
            name: "Create Ticket",
            path: "/tickets/create",
            icon: "bi-plus-circle",
            roles: ["User"],
        },
        {
            name: "Categories",
            path: "/categories",
            icon: "bi-tags",
            roles: ["Admin"],
        },
        {
            name: "Users",
            path: "/users",
            icon: "bi-people",
            roles: ["Admin"],
        },
        {
            name: "Support Agents",
            path: "/support-agents",
            icon: "bi-headset",
            roles: ["Admin"],
        },
    ];

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully");
        navigate("/login", { replace: true });
    };

    return (
        <aside className={`helpdesk-sidebar ${isOpen ? "open" : ""}`}>

            <div className="sidebar-brand">
                <i className="bi bi-headset"></i>
                <div>
                    <h5>Smart Helpdesk</h5>
                    <small>Management System</small>
                </div>
            </div>

            <div className="sidebar-menu">

                <p className="sidebar-label">MAIN MENU</p>

                {menuItems
                    .filter((item) =>
                        item.roles.some((role) => hasRole(role))
                    )
                    .map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end
                            onClick={onClose}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <i className={`bi ${item.icon}`}></i>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}

            </div>

            <div className="sidebar-footer">
                <button
                    className="sidebar-link logout-link"
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-right"></i>
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    );
}

export default Sidebar;