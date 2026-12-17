import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import StatCard from "../components/StatCard";
import dashboardService from "../services/dashboardService";

function Dashboard() {
    const { user, hasRole } = useAuth();

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const isAdmin = hasRole("Admin");
    const isAgent = hasRole("SupportAgent");
    const isUser = hasRole("User");

    const dashboardTitle = isAdmin
        ? "Admin Dashboard"
        : isAgent
        ? "Support Agent Dashboard"
        : "User Dashboard";

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
            try {
                const data =
                    await dashboardService.getStatistics();

                if (active) {
                    setStats(data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        `Unable to load dashboard statistics. ${
                            err.response?.status || ""
                        }`
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    const cards = [
        {
            title: "Total Tickets",
            value: stats?.totalTickets,
            icon: "bi-ticket-perforated",
            color: "blue",
        },
        {
            title: "Open Tickets",
            value: stats?.openTickets,
            icon: "bi-clock",
            color: "orange",
        },
        {
            title: "In Progress",
            value: stats?.inProgressTickets,
            icon: "bi-arrow-repeat",
            color: "purple",
        },
        {
            title: "Resolved Tickets",
            value: stats?.resolvedTickets,
            icon: "bi-check-circle",
            color: "green",
        },
    ];

    const overview = [
        {
            name: "Open",
            value: stats?.openTickets,
            color: "#f59e0b",
        },
        {
            name: "In Progress",
            value: stats?.inProgressTickets,
            color: "#8b5cf6",
        },
        {
            name: "Resolved",
            value: stats?.resolvedTickets,
            color: "#16a34a",
        },
        {
            name: "Closed",
            value: stats?.closedTickets,
            color: "#64748b",
        },
    ];

    const total = Number(stats?.totalTickets) || 0;

    return (
        <div>

            <div className="dashboard-heading">

                <div>
                    <h2>{dashboardTitle}</h2>

                    <p>
                        Welcome back, {user?.fullName}
                    </p>
                </div>

                {isUser && (
                    <Link
                        to="/tickets/create"
                        className="btn btn-primary"
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Create Ticket
                    </Link>
                )}

            </div>

            {loading && (
                <div className="alert alert-info">
                    Loading dashboard statistics...
                </div>
            )}

            {error && (
                <div className="alert alert-warning">
                    {error}
                </div>
            )}

            <div className="row g-4 mb-4">

                {cards.map((card) => (
                    <div
                        key={card.title}
                        className="col-12 col-sm-6 col-xl-3"
                    >
                        <StatCard {...card} />
                    </div>
                ))}

            </div>

            <div className="row g-4">

                <div className="col-lg-7">

                    <div className="dashboard-panel">

                        <h5>Ticket Overview</h5>

                        <p className="text-muted small">
                            Current ticket status distribution
                        </p>

                        {overview.map((item) => (
                            <div className="mb-4" key={item.name}>

                                <div className="d-flex justify-content-between mb-2">

                                    <span>{item.name}</span>

                                    <strong>
                                        {item.value ?? "—"}
                                    </strong>

                                </div>

                                <div
                                    className="progress"
                                    style={{ height: "9px" }}
                                >
                                    <div
                                        className="progress-bar"
                                        style={{
                                            backgroundColor: item.color,
                                            width: `${
                                                total > 0
                                                    ? Math.min(
                                                        100,
                                                        (Number(item.value || 0) /
                                                            total) * 100
                                                    )
                                                    : 0
                                            }%`,
                                        }}
                                    ></div>
                                </div>

                            </div>
                        ))}

                    </div>

                </div>

                <div className="col-lg-5">

                    <div className="dashboard-panel">

                        <h5>Quick Actions</h5>

                        <div className="d-grid gap-3 mt-4">

                            <Link
                                to="/tickets"
                                className="quick-action"
                            >
                                <i className="bi bi-ticket-perforated"></i>
                                View Tickets
                                <i className="bi bi-chevron-right ms-auto"></i>
                            </Link>

                            {isAdmin && (
                                <>
                                    <Link
                                        to="/categories"
                                        className="quick-action"
                                    >
                                        <i className="bi bi-tags"></i>
                                        Manage Categories
                                        <i className="bi bi-chevron-right ms-auto"></i>
                                    </Link>

                                    <Link
                                        to="/users"
                                        className="quick-action"
                                    >
                                        <i className="bi bi-people"></i>
                                        Manage Users
                                        <i className="bi bi-chevron-right ms-auto"></i>
                                    </Link>

                                    <Link
                                        to="/support-agents"
                                        className="quick-action"
                                    >
                                        <i className="bi bi-headset"></i>
                                        Support Agents
                                        <i className="bi bi-chevron-right ms-auto"></i>
                                    </Link>
                                </>
                            )}

                            {isUser && (
                                <Link
                                    to="/tickets/create"
                                    className="quick-action"
                                >
                                    <i className="bi bi-plus-circle"></i>
                                    Create New Ticket
                                    <i className="bi bi-chevron-right ms-auto"></i>
                                </Link>
                            )}

                        </div>

                    </div>

                </div>

            </div>

            <div className="dashboard-panel mt-4">

                <h5>Account Information</h5>

                <div className="row mt-3">

                    <div className="col-md-4 mb-3">
                        <small className="text-muted">Full Name</small>
                        <p className="fw-semibold mb-0">
                            {user?.fullName}
                        </p>
                    </div>

                    <div className="col-md-4 mb-3">
                        <small className="text-muted">Email</small>
                        <p className="fw-semibold mb-0">
                            {user?.email}
                        </p>
                    </div>

                    <div className="col-md-4 mb-3">
                        <small className="text-muted">Role</small>

                        <div>
                            {user?.roles?.map((role) => (
                                <span
                                    className="badge bg-primary me-2"
                                    key={role}
                                >
                                    {role}
                                </span>
                            ))}
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;