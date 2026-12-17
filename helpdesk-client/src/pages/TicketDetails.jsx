
import { useCallback, useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { useAuth } from "../context/useAuth";

import ticketService, {
    getApiError,
} from "../services/ticketService";

import {
    PriorityBadge,
    StatusBadge,
} from "../components/TicketBadge";

import TicketAssignment from "../components/TicketAssignment";

import TicketStatusUpdate from "../components/TicketStatusUpdate";

import TicketComments from "../components/TicketComments";

import TicketHistory from "../components/TicketHistory";

import {
    formatDate,
    getStatusLabel,
} from "../constants/ticketConstants";

import "../styles/tickets.css";
import "../styles/ticketActions.css";
import "../styles/ticketActivity.css";

function TicketDetails() {

    const { id } = useParams();

    const { user, hasRole } = useAuth();

    const [ticket, setTicket] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refreshError, setRefreshError] = useState("");

    // Refresh ticket after assignment or status update

    const refreshTicket = useCallback(async () => {

        setRefreshError("");

        try {

            const data =
                await ticketService.getTicketById(id);

            setTicket(data);

        } catch (err) {

            setRefreshError(getApiError(err));

        }

    }, [id]);

    // Initial ticket loading

    useEffect(() => {

        let active = true;

        setLoading(true);
        setError("");
        setRefreshError("");
        setTicket(null);

        ticketService
            .getTicketById(id)
            .then((data) => {

                if (active) {
                    setTicket(data);
                }

            })
            .catch((err) => {

                if (active) {
                    setError(getApiError(err));
                }

            })
            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {
            active = false;
        };

    }, [id]);

    // Loading state

    if (loading) {

        return (

            <div className="text-center py-5">

                <div className="spinner-border text-primary"></div>

                <p className="mt-3 text-muted">
                    Loading ticket...
                </p>

            </div>

        );

    }

    // Error state

    if (error || !ticket) {

        return (

            <div>

                <div className="alert alert-danger">
                    {error || "Ticket not found."}
                </div>

                <Link
                    to="/tickets"
                    className="btn btn-secondary"
                >
                    Back to Tickets
                </Link>

            </div>

        );

    }

    // Role-based permissions

    const isAdmin = hasRole("Admin");

    const isSupportAgent = hasRole("SupportAgent");

    const isUser = hasRole("User");

    const currentUserId = user?.userId || user?.id;

    const isOwner =
        !!currentUserId &&
        ticket.createdById === currentUserId;

    const isAssignedAgent =
        !!currentUserId &&
        ticket.assignedToId === currentUserId;

    const currentStatus = getStatusLabel(ticket.status);

    const canEdit =
        isUser &&
        isOwner &&
        currentStatus === "Open";

    const canAssign =
        isAdmin &&
        currentStatus !== "Closed";

    const canUpdateStatus =
        isAdmin ||
        (isSupportAgent && isAssignedAgent);

    return (

        <div className="ticket-page">

            {/* Page Heading */}

            <div className="dashboard-heading">

                <div>

                    <Link
                        to="/tickets"
                        className="text-decoration-none small"
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Back to Tickets
                    </Link>

                    <h2 className="mt-3">
                        Ticket #{ticket.id}
                    </h2>

                    <p>
                        Support request details
                    </p>

                </div>

                {canEdit && (

                    <Link
                        to={`/tickets/${id}/edit`}
                        className="btn btn-primary"
                    >
                        <i className="bi bi-pencil me-2"></i>
                        Edit Ticket
                    </Link>

                )}

            </div>

            {/* Refresh Error */}

            {refreshError && (

                <div className="alert alert-warning">

                    Unable to refresh ticket: {refreshError}

                    <button
                        className="btn btn-sm btn-outline-secondary ms-3"
                        onClick={refreshTicket}
                    >
                        Refresh
                    </button>

                </div>

            )}

            <div className="row g-4">

                {/* Left Section */}

                <div className="col-lg-8">

                    {/* Ticket Description */}

                    <div className="ticket-panel mb-4">

                        <h4>{ticket.title}</h4>

                        <div className="d-flex gap-2 my-3">

                            <StatusBadge
                                value={ticket.status}
                            />

                            <PriorityBadge
                                value={ticket.priority}
                            />

                        </div>

                        <hr />

                        <h6 className="fw-bold">
                            Description
                        </h6>

                        <p className="ticket-description">
                            {ticket.description}
                        </p>

                    </div>

                    {/* Admin Assignment */}

                    {canAssign && (

                        <div className="mb-4">

                            <TicketAssignment
                                key={ticket.id}
                                ticket={ticket}
                                onUpdated={refreshTicket}
                            />

                        </div>

                    )}

                    {/* Status Management */}

                    {canUpdateStatus && (

                        <div className="mb-4">

                            <TicketStatusUpdate
                                key={ticket.id}
                                ticket={ticket}
                                onUpdated={refreshTicket}
                            />

                        </div>

                    )}

                    {/* Phase 14.7 - Ticket Comments */}

                    <TicketComments
                        key={`comments-${ticket.id}`}
                        ticketId={ticket.id}
                    />

                    {/* Phase 14.7 - Ticket History */}

                    <TicketHistory
                        key={`history-${ticket.id}`}
                        ticketId={ticket.id}
                        ticketStatus={ticket.status}
                        updatedAt={ticket.updatedAt}
                    />

                </div>

                {/* Right Section */}

                <div className="col-lg-4">

                    <div className="ticket-panel">

                        <h5 className="mb-4">
                            Ticket Information
                        </h5>

                        {/* Ticket ID */}

                        <div className="ticket-info-item">

                            <small>Ticket ID</small>

                            <strong>#{ticket.id}</strong>

                        </div>

                        {/* Category */}

                        <div className="ticket-info-item">

                            <small>Category</small>

                            <strong>
                                {ticket.categoryName ||
                                    `#${ticket.categoryId}`}
                            </strong>

                        </div>

                        {/* Status */}

                        <div className="ticket-info-item">

                            <small>Status</small>

                            <div>

                                <StatusBadge
                                    value={ticket.status}
                                />

                            </div>

                        </div>

                        {/* Priority */}

                        <div className="ticket-info-item">

                            <small>Priority</small>

                            <div>

                                <PriorityBadge
                                    value={ticket.priority}
                                />

                            </div>

                        </div>

                        {/* Created At */}

                        <div className="ticket-info-item">

                            <small>Created At</small>

                            <strong>
                                {formatDate(ticket.createdAt)}
                            </strong>

                        </div>

                        {/* Last Updated */}

                        <div className="ticket-info-item">

                            <small>Last Updated</small>

                            <strong>
                                {formatDate(ticket.updatedAt)}
                            </strong>

                        </div>

                        {/* Resolved At */}

                        <div className="ticket-info-item">

                            <small>Resolved At</small>

                            <strong>
                                {formatDate(ticket.resolvedAt)}
                            </strong>

                        </div>

                        {/* Assignment Information */}

                        <div className="ticket-info-item">

                            <small>Assignment</small>

                            {ticket.assignedToId ? (

                                <div>

                                    <span className="assignment-badge assigned">

                                        <i className="bi bi-person-check me-1"></i>

                                        Assigned

                                    </span>

                                    {ticket.assignedToName && (

                                        <p className="small mt-2 mb-0">
                                            {ticket.assignedToName}
                                        </p>

                                    )}

                                </div>

                            ) : (

                                <div>

                                    <span className="assignment-badge unassigned">

                                        <i className="bi bi-person-dash me-1"></i>

                                        Unassigned

                                    </span>

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default TicketDetails;
