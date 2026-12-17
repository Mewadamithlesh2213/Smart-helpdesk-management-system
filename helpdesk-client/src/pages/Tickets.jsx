import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/useAuth";

import ticketService, {
    getApiError,
} from "../services/ticketService";

import categoryService from "../services/categoryService";

import {
    PriorityBadge,
    StatusBadge,
} from "../components/TicketBadge";

import {
    TICKET_PRIORITIES,
    TICKET_STATUSES,
    formatDate,
} from "../constants/ticketConstants";

import "../styles/tickets.css";

const initialFilters = {
    search: "",
    status: "",
    priority: "",
    categoryId: "",
    pageNumber: 1,
    pageSize: 10,
};

function Tickets() {
    const { hasRole } = useAuth();

    const [tickets, setTickets] = useState([]);
    const [categories, setCategories] = useState([]);

    const [filters, setFilters] = useState(initialFilters);

    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    useEffect(() => {
        let active = true;

        categoryService
            .getCategories()
            .then((data) => {
                if (active) setCategories(data);
            })
            .catch(() => {
                if (active) {
                    setCategoryError(
                        "Unable to load category filter."
                    );
                }
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");

        const timer = setTimeout(async () => {
            try {
                const data =
                    await ticketService.getFilteredTickets(
                        filters,
                        controller.signal
                    );

                if (controller.signal.aborted) return;

                if (!Array.isArray(data.items)) {
                    throw new Error(
                        "Unexpected ticket API response."
                    );
                }

                setTickets(data.items);
                setTotalPages(data.totalPages);
                setTotalRecords(data.totalRecords);
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(getApiError(err));
                    setTickets([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [filters]);

    const updateFilter = (name, value) => {
        setFilters((previous) => ({
            ...previous,
            [name]: value,
            pageNumber: 1,
        }));
    };

    const changePage = (pageNumber) => {
        setFilters((previous) => ({
            ...previous,
            pageNumber,
        }));
    };

    const getCategoryName = (id) => {
        return categories.find(
            (category) => category.id === id
        )?.name || `Category #${id}`;
    };

    return (
        <div className="ticket-page">

            <div className="dashboard-heading">

                <div>
                    <h2>Ticket Management</h2>
                    <p>
                        View and manage support requests
                    </p>
                </div>

                {hasRole("User") && (
                    <Link
                        to="/tickets/create"
                        className="btn btn-primary"
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Create Ticket
                    </Link>
                )}

            </div>

            <div className="ticket-panel mb-4">

                <div className="row g-3">

                    <div className="col-lg-4">

                        <label className="form-label">
                            Search
                        </label>

                        <div className="input-group">

                            <span className="input-group-text bg-white">
                                <i className="bi bi-search"></i>
                            </span>

                            <input
                                className="form-control"
                                placeholder="Search tickets..."
                                value={filters.search}
                                maxLength={200}
                                onChange={(e) =>
                                    updateFilter(
                                        "search",
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>

                    <div className="col-lg-2 col-md-6">

                        <label className="form-label">
                            Status
                        </label>

                        <select
                            className="form-select"
                            value={filters.status}
                            onChange={(e) =>
                                updateFilter(
                                    "status",
                                    e.target.value
                                )
                            }
                        >
                            <option value="">
                                All Statuses
                            </option>

                            {TICKET_STATUSES.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="col-lg-2 col-md-6">

                        <label className="form-label">
                            Priority
                        </label>

                        <select
                            className="form-select"
                            value={filters.priority}
                            onChange={(e) =>
                                updateFilter(
                                    "priority",
                                    e.target.value
                                )
                            }
                        >
                            <option value="">
                                All Priorities
                            </option>

                            {TICKET_PRIORITIES.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="col-lg-3 col-md-6">

                        <label className="form-label">
                            Category
                        </label>

                        <select
                            className="form-select"
                            value={filters.categoryId}
                            onChange={(e) =>
                                updateFilter(
                                    "categoryId",
                                    e.target.value
                                )
                            }
                        >
                            <option value="">
                                All Categories
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="col-lg-1 col-md-6 d-flex align-items-end">

                        <button
                            className="btn btn-outline-secondary w-100"
                            title="Reset filters"
                            aria-label="Reset filters"
                            onClick={() =>
                                setFilters({ ...initialFilters })
                            }
                        >
                            <i className="bi bi-arrow-clockwise"></i>
                        </button>

                    </div>

                </div>

                {categoryError && (
                    <small className="text-warning">
                        {categoryError}
                    </small>
                )}

            </div>

            <div className="ticket-panel">

                <div className="d-flex justify-content-between align-items-center mb-4">

                    <h5 className="mb-0">
                        All Tickets
                    </h5>

                    <span className="text-muted">
                        {loading || error
                            ? "—"
                            : `${totalRecords} records`}
                    </span>

                </div>

                {loading ? (

                    <div className="text-center py-5">

                        <div className="spinner-border text-primary"></div>

                        <p className="text-muted mt-3">
                            Loading tickets...
                        </p>

                    </div>

                ) : error ? (

                    <div className="alert alert-danger">
                        {error}

                        <button
                            className="btn btn-sm btn-outline-danger ms-3"
                            onClick={() =>
                                setFilters((previous) => ({
                                    ...previous,
                                }))
                            }
                        >
                            Retry
                        </button>
                    </div>

                ) : tickets.length === 0 ? (

                    <div className="ticket-empty">

                        <i className="bi bi-inbox"></i>

                        <h5>No tickets found</h5>

                        <p>
                            No tickets match your current filters.
                        </p>

                    </div>

                ) : (

                    <>

                        <div className="table-responsive">

                            <table className="table ticket-table align-middle">

                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Title</th>
                                        <th>Category</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Created At</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {tickets.map((ticket) => (

                                        <tr key={ticket.id}>

                                            <td className="fw-semibold">
                                                #{ticket.id}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/tickets/${ticket.id}`}
                                                    className="ticket-title-link"
                                                >
                                                    {ticket.title}
                                                </Link>
                                            </td>

                                            <td>
                                                {getCategoryName(
                                                    ticket.categoryId
                                                )}
                                            </td>

                                            <td>
                                                <PriorityBadge
                                                    value={ticket.priority}
                                                />
                                            </td>

                                            <td>
                                                <StatusBadge
                                                    value={ticket.status}
                                                />
                                            </td>

                                            <td>
                                                {formatDate(
                                                    ticket.createdAt
                                                )}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/tickets/${ticket.id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="View ticket"
                                                >
                                                    <i className="bi bi-eye me-1"></i>
                                                    View
                                                </Link>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                        <div className="ticket-pagination">

                            <span className="text-muted small">
                                Showing{" "}
                                {(filters.pageNumber - 1) *
                                    filters.pageSize + 1}
                                {" – "}
                                {Math.min(
                                    filters.pageNumber *
                                        filters.pageSize,
                                    totalRecords
                                )}
                                {" of "}
                                {totalRecords}
                            </span>

                            <div className="d-flex align-items-center gap-2">

                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    disabled={
                                        filters.pageNumber <= 1
                                    }
                                    onClick={() =>
                                        changePage(
                                            filters.pageNumber - 1
                                        )
                                    }
                                >
                                    Previous
                                </button>

                                <span className="small">
                                    Page {filters.pageNumber}
                                    {" of "}
                                    {totalPages}
                                </span>

                                <button
                                    className="btn btn-sm btn-outline-primary"
                                    disabled={
                                        filters.pageNumber >= totalPages
                                    }
                                    onClick={() =>
                                        changePage(
                                            filters.pageNumber + 1
                                        )
                                    }
                                >
                                    Next
                                </button>

                            </div>

                        </div>

                    </>

                )}

            </div>

        </div>
    );
}

export default Tickets;