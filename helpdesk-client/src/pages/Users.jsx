import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { useAuth } from "../context/useAuth";

import userService, {
    getUserId,
    getUserRoles,
    getUserList,
} from "../services/userService";

import {
    getApiError,
} from "../services/ticketService";

import UserRoleModal from "../components/UserRoleModal";

import UserStatusModal from "../components/UserStatusModal";

import "../styles/users.css";

const PAGE_SIZE = 10;

function Users() {

    const { user: currentUser } = useAuth();

    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [roleFilter, setRoleFilter] = useState("");

    const [statusFilter, setStatusFilter] = useState("");

    const [page, setPage] = useState(1);

    const [roleUser, setRoleUser] = useState(null);

    const [statusUser, setStatusUser] = useState(null);

    const loadUsers = useCallback(async () => {

        setLoading(true);
        setError("");

        try {
            const data = await userService.getUsers();

            setUsers(getUserList(data));

        } catch (err) {
            setError(getApiError(err));

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const filteredUsers = useMemo(() => {

        const keyword = search.trim().toLowerCase();

        return users.filter((item) => {

            const roles = getUserRoles(item);

            const matchesSearch =
                !keyword ||
                (item.fullName || "")
                    .toLowerCase()
                    .includes(keyword) ||
                (item.email || "")
                    .toLowerCase()
                    .includes(keyword);

            const matchesRole =
                !roleFilter ||
                roles.includes(roleFilter);

            const matchesStatus =
                !statusFilter ||
                (
                    statusFilter === "active"
                        ? item.isActive === true
                        : item.isActive === false
                );

            return (
                matchesSearch &&
                matchesRole &&
                matchesStatus
            );
        });

    }, [users, search, roleFilter, statusFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / PAGE_SIZE)
    );

    const currentPage = Math.min(page, totalPages);

    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const stats = [

        {
            label: "Total Users",
            value: users.length,
            icon: "bi-people",
            color: "blue",
        },

        {
            label: "Active Users",
            value: users.filter(
                (item) => item.isActive === true
            ).length,
            icon: "bi-person-check",
            color: "green",
        },

        {
            label: "Support Agents",
            value: users.filter(
                (item) =>
                    getUserRoles(item)
                        .includes("SupportAgent")
            ).length,
            icon: "bi-headset",
            color: "purple",
        },

        {
            label: "Inactive Users",
            value: users.filter(
                (item) => item.isActive === false
            ).length,
            icon: "bi-person-x",
            color: "red",
        },
    ];

    const currentUserId = getUserId(currentUser);

    return (

        <div className="user-management-page">

            <div className="dashboard-heading">

                <div>

                    <h2>User Management</h2>

                    <p>
                        Manage registered users,
                        roles and account status
                    </p>

                </div>

                <button
                    className="btn btn-outline-primary"
                    onClick={loadUsers}
                    disabled={loading}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                </button>

            </div>

            {/* Statistics */}

            <div className="row g-3 mb-4">

                {stats.map((stat) => (

                    <div
                        className="col-xl-3 col-md-6"
                        key={stat.label}
                    >

                        <div className="user-stat-card">

                            <div
                                className={`user-stat-icon ${stat.color}`}
                            >
                                <i className={`bi ${stat.icon}`}></i>
                            </div>

                            <div>

                                <small>{stat.label}</small>

                                <h3>
                                    {loading || error
                                        ? "—"
                                        : stat.value}
                                </h3>

                            </div>

                        </div>

                    </div>

                ))}

            </div>

            {/* Search and Filters */}

            <div className="user-panel mb-4">

                <div className="row g-3">

                    <div className="col-lg-5">

                        <label className="form-label">
                            Search Users
                        </label>

                        <div className="input-group">

                            <span className="input-group-text bg-white">
                                <i className="bi bi-search"></i>
                            </span>

                            <input
                                className="form-control"
                                placeholder="Search name or email..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                            />

                        </div>

                    </div>

                    <div className="col-lg-3">

                        <label className="form-label">
                            Role
                        </label>

                        <select
                            className="form-select"
                            value={roleFilter}
                            onChange={(e) => {
                                setRoleFilter(e.target.value);
                                setPage(1);
                            }}
                        >

                            <option value="">All Roles</option>

                            <option value="Admin">Admin</option>

                            <option value="SupportAgent">
                                Support Agent
                            </option>

                            <option value="User">User</option>

                        </select>

                    </div>

                    <div className="col-lg-3">

                        <label className="form-label">
                            Account Status
                        </label>

                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                        >

                            <option value="">All Statuses</option>

                            <option value="active">Active</option>

                            <option value="inactive">Inactive</option>

                        </select>

                    </div>

                    <div className="col-lg-1 d-flex align-items-end">

                        <button
                            className="btn btn-outline-secondary w-100"
                            title="Reset filters"
                            aria-label="Reset filters"
                            onClick={() => {
                                setSearch("");
                                setRoleFilter("");
                                setStatusFilter("");
                                setPage(1);
                            }}
                        >
                            <i className="bi bi-arrow-clockwise"></i>
                        </button>

                    </div>

                </div>

            </div>

            {/* Users Table */}

            <div className="user-panel">

                <div className="d-flex justify-content-between align-items-center mb-4">

                    <h5 className="mb-0">
                        Registered Users
                    </h5>

                    <small className="text-muted">
                        {loading || error
                            ? "—"
                            : `${filteredUsers.length} users`}
                    </small>

                </div>

                {loading ? (

                    <div className="text-center py-5">

                        <div className="spinner-border text-primary"></div>

                        <p className="text-muted mt-3">
                            Loading users...
                        </p>

                    </div>

                ) : error ? (

                    <div className="alert alert-danger">

                        {error}

                        <button
                            className="btn btn-sm btn-outline-danger ms-3"
                            onClick={loadUsers}
                        >
                            Retry
                        </button>

                    </div>

                ) : paginatedUsers.length === 0 ? (

                    <div className="user-empty">

                        <i className="bi bi-people"></i>

                        <h5>No users found</h5>

                        <p>
                            No users match your current filters.
                        </p>

                    </div>

                ) : (

                    <>

                        <div className="table-responsive">

                            <table className="table user-table align-middle">

                                <thead>

                                    <tr>
                                        <th>User</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {paginatedUsers.map((item) => {

                                        const roles =
                                            getUserRoles(item);

                                        const isSelf =
                                            getUserId(item) ===
                                            currentUserId;

                                        const protectedAccount =
                                            !currentUserId ||
                                            !getUserId(item) ||
                                            isSelf ||
                                            roles.includes("Admin");

                                        return (

                                            <tr key={getUserId(item)}>

                                                <td>

                                                    <div className="user-profile-cell">

                                                        <div className="user-avatar">

                                                            {(
                                                                item.fullName ||
                                                                item.email ||
                                                                "U"
                                                            )
                                                                .charAt(0)
                                                                .toUpperCase()}

                                                        </div>

                                                        <div>

                                                            <strong>
                                                                {item.fullName || "User"}

                                                                {isSelf && (
                                                                    <small className="text-primary ms-2">
                                                                        (You)
                                                                    </small>
                                                                )}

                                                            </strong>

                                                            <small className="user-email">
                                                                {item.email}
                                                            </small>

                                                        </div>

                                                    </div>

                                                </td>

                                                <td>

                                                    <div className="d-flex flex-wrap gap-1">

                                                        {roles.length === 0
                                                            ? "Unknown"
                                                            : roles.map((role) => (

                                                                <span
                                                                    key={role}
                                                                    className={`user-role-badge role-${role.toLowerCase()}`}
                                                                >
                                                                    {role}
                                                                </span>

                                                            ))}

                                                    </div>

                                                </td>

                                                <td>

                                                    <span
                                                        className={`user-status-badge ${
                                                            item.isActive === true
                                                                ? "active"
                                                                : item.isActive === false
                                                                    ? "inactive"
                                                                    : "unknown"
                                                        }`}
                                                    >

                                                        {item.isActive === true
                                                            ? "Active"
                                                            : item.isActive === false
                                                                ? "Inactive"
                                                                : "Unknown"}

                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="d-flex flex-wrap gap-2">

                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            disabled={protectedAccount}
                                                            onClick={() =>
                                                                setRoleUser(item)
                                                            }
                                                        >
                                                            <i className="bi bi-pencil me-1"></i>
                                                            Change Role
                                                        </button>

                                                        <button
                                                            className={`btn btn-sm ${
                                                                item.isActive
                                                                    ? "btn-outline-danger"
                                                                    : "btn-outline-success"
                                                            }`}
                                                            disabled={
                                                                protectedAccount ||
                                                                typeof item.isActive !== "boolean"
                                                            }
                                                            onClick={() =>
                                                                setStatusUser(item)
                                                            }
                                                        >

                                                            {item.isActive
                                                                ? "Deactivate"
                                                                : "Activate"}

                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        </div>

                        {/* Pagination */}

                        <div className="user-pagination">

                            <small className="text-muted">

                                Showing{" "}

                                {(currentPage - 1) * PAGE_SIZE + 1}

                                {" – "}

                                {Math.min(
                                    currentPage * PAGE_SIZE,
                                    filteredUsers.length
                                )}

                                {" of "}

                                {filteredUsers.length}

                            </small>

                            <div className="d-flex gap-2 align-items-center">

                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    disabled={currentPage <= 1}
                                    onClick={() =>
                                        setPage(currentPage - 1)
                                    }
                                >
                                    Previous
                                </button>

                                <small>
                                    Page {currentPage} of {totalPages}
                                </small>

                                <button
                                    className="btn btn-sm btn-outline-primary"
                                    disabled={currentPage >= totalPages}
                                    onClick={() =>
                                        setPage(currentPage + 1)
                                    }
                                >
                                    Next
                                </button>

                            </div>

                        </div>

                    </>

                )}

            </div>

            {roleUser && (

                <UserRoleModal
                    user={roleUser}
                    onClose={() => setRoleUser(null)}
                    onUpdated={loadUsers}
                />

            )}

            {statusUser && (

                <UserStatusModal
                    user={statusUser}
                    onClose={() => setStatusUser(null)}
                    onUpdated={loadUsers}
                />

            )}

        </div>

    );
}

export default Users;