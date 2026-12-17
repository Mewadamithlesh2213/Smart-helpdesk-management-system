import { useAuth } from "../context/useAuth";

function Navbar({ onToggleSidebar }) {
    const { user } = useAuth();

    const initials = user?.fullName
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((name) => name[0])
        .join("")
        .toUpperCase();

    return (
        <header className="helpdesk-navbar">

            <div className="d-flex align-items-center gap-3">

                <button
                    className="menu-toggle"
                    onClick={onToggleSidebar}
                    aria-label="Toggle sidebar"
                >
                    <i className="bi bi-list"></i>
                </button>

                <span className="navbar-title">
                    Helpdesk Workspace
                </span>

            </div>

            <div className="navbar-profile">

                <div className="profile-avatar">
                    {initials || "U"}
                </div>

                <div className="profile-info">
                    <h6>{user?.fullName}</h6>
                    <small>{user?.roles?.join(", ")}</small>
                </div>

            </div>

        </header>
    );
}

export default Navbar;