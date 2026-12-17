import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import ticketService, {
    getApiError,
} from "../services/ticketService";

import {
    TICKET_STATUSES,
    getStatusLabel,
} from "../constants/ticketConstants";

import { StatusBadge } from "./TicketBadge";

function TicketStatusUpdate({
    ticket,
    onUpdated,
}) {
    const [selectedStatus, setSelectedStatus] =
        useState("");

    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const currentStatus = getStatusLabel(ticket.status);

    useEffect(() => {
        setSelectedStatus("");
        setError("");
    }, [ticket.id, ticket.status]);

    const availableStatuses = TICKET_STATUSES.filter(
        (item) => item.label !== currentStatus
    );

    const handleStatusUpdate = async (e) => {
        e.preventDefault();

        if (!selectedStatus || submitting) {
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            await ticketService.updateTicketStatus(
                ticket.id,
                selectedStatus
            );

            toast.success(
                "Ticket status updated successfully!"
            );

            setSelectedStatus("");

            await onUpdated();

        } catch (err) {
            setError(getApiError(err));

            toast.error("Unable to update status.");

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ticket-action-panel">

            <div className="ticket-action-heading">

                <div className="ticket-action-icon status-icon">
                    <i className="bi bi-arrow-repeat"></i>
                </div>

                <div>
                    <h5>Update Ticket Status</h5>
                    <p>Manage ticket progress</p>
                </div>

            </div>

            <div className="current-assignment mb-3">

                <small>Current Status</small>

                <div className="mt-2">
                    <StatusBadge value={ticket.status} />
                </div>

            </div>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            <form onSubmit={handleStatusUpdate}>

                <div className="mb-3">

                    <label
                        htmlFor="new-status"
                        className="form-label fw-semibold"
                    >
                        Select New Status
                    </label>

                    <select
                        id="new-status"
                        className="form-select"
                        value={selectedStatus}
                        onChange={(e) =>
                            setSelectedStatus(e.target.value)
                        }
                        disabled={submitting}
                        required
                    >

                        <option value="">
                            Select Status
                        </option>

                        {availableStatuses.map((item) => (

                            <option
                                key={item.value}
                                value={item.value}
                            >
                                {item.label === "InProgress"
                                    ? "In Progress"
                                    : item.label === "OnHold"
                                        ? "On Hold"
                                        : item.label}
                            </option>

                        ))}

                    </select>

                </div>

                <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={
                        submitting ||
                        !selectedStatus
                    }
                >

                    {submitting ? (

                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Updating...
                        </>

                    ) : (

                        <>
                            <i className="bi bi-check-circle me-2"></i>
                            Update Status
                        </>

                    )}

                </button>

            </form>

        </div>
    );
}

export default TicketStatusUpdate;