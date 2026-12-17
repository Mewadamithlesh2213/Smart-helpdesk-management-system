import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { Link } from "react-router-dom";

import userService, {
    getUserId,
    getUserList,
} from "../services/userService";

import {
    getApiError,
} from "../services/ticketService";

import "../styles/users.css";

function SupportAgents() {

    const [agents, setAgents] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const loadAgents = useCallback(async () => {

        setLoading(true);
        setError("");

        try {
            const data =
                await userService.getSupportAgents();

            setAgents(getUserList(data));

        } catch (err) {
            setError(getApiError(err));

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadAgents();
    }, [loadAgents]);

    const keyword = search.trim().toLowerCase();

    const filteredAgents = agents.filter((agent) =>

        !keyword ||

        (agent.fullName || "")
            .toLowerCase()
            .includes(keyword) ||

        (agent.email || "")
            .toLowerCase()
            .includes(keyword)

    );

    return (

        <div className="user-management-page">

            <div className="dashboard-heading">

                <div>

                    <h2>Support Agents</h2>

                    <p>
                        View and manage your support team
                    </p>

                </div>

                <Link
                    to="/users"
                    className="btn btn-primary"
                >
                    <i className="bi bi-person-plus me-2"></i>
                    Manage Users
                </Link>

            </div>

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <div className="user-stat-card">

                        <div className="user-stat-icon purple">
                            <i className="bi bi-headset"></i>
                        </div>

                        <div>

                            <small>Available Agent Records</small>

                            <h3>
                                {loading || error
                                    ? "—"
                                    : agents.length}
                            </h3>

                        </div>

                    </div>

                </div>

            </div>

            <div className="user-panel mb-4">

                <div className="row g-3">

                    <div className="col-md-10">

                        <div className="input-group">

                            <span className="input-group-text bg-white">
                                <i className="bi bi-search"></i>
                            </span>

                            <input
                                className="form-control"
                                placeholder="Search support agents..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                            />

                        </div>

                    </div>

                    <div className="col-md-2">

                        <button
                            className="btn btn-outline-primary w-100"
                            onClick={loadAgents}
                            disabled={loading}
                        >
                            <i className="bi bi-arrow-clockwise me-2"></i>
                            Refresh
                        </button>

                    </div>

                </div>

            </div>

            {loading ? (

                <div className="text-center py-5">

                    <div className="spinner-border text-primary"></div>

                    <p className="text-muted mt-3">
                        Loading support agents...
                    </p>

                </div>

            ) : error ? (

                <div className="alert alert-danger">

                    {error}

                    <button
                        className="btn btn-sm btn-outline-danger ms-3"
                        onClick={loadAgents}
                    >
                        Retry
                    </button>

                </div>

            ) : filteredAgents.length === 0 ? (

                <div className="user-panel user-empty">

                    <i className="bi bi-headset"></i>

                    <h5>No support agents found</h5>

                    <p>
                        Change a registered user's role
                        to SupportAgent from User Management.
                    </p>

                    <Link
                        to="/users"
                        className="btn btn-primary"
                    >
                        Manage Users
                    </Link>

                </div>

            ) : (

                <div className="row g-4">

                    {filteredAgents.map((agent) => (

                        <div
                            className="col-xl-4 col-md-6"
                            key={getUserId(agent)}
                        >

                            <div className="agent-card">

                                <div className="agent-avatar">

                                    {(
                                        agent.fullName ||
                                        agent.email ||
                                        "A"
                                    )
                                        .charAt(0)
                                        .toUpperCase()}

                                </div>

                                <h5>
                                    {agent.fullName || "Support Agent"}
                                </h5>

                                <p className="text-muted small">
                                    {agent.email}
                                </p>

                                <span className="user-role-badge role-supportagent">
                                    <i className="bi bi-headset me-1"></i>
                                    Support Agent
                                </span>

                                <hr />

                                <div className="d-flex justify-content-between align-items-center">

                                    <small className="text-muted">
                                        Account Status
                                    </small>

                                    <span
                                        className={`user-status-badge ${
                                            agent.isActive === true
                                                ? "active"
                                                : agent.isActive === false
                                                    ? "inactive"
                                                    : "unknown"
                                        }`}
                                    >
                                        {agent.isActive === true
                                            ? "Active"
                                            : agent.isActive === false
                                                ? "Inactive"
                                                : "Not provided"}
                                    </span>

                                </div>

                                <Link
                                    to="/users"
                                    className="btn btn-outline-primary w-100 mt-4"
                                >
                                    Manage Account
                                </Link>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );
}

export default SupportAgents;