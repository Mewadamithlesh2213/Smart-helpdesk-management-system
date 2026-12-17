import {
    useCallback,
    useEffect,
    useState,
} from "react";

import historyService from "../services/historyService";

import {
    getApiError,
} from "../services/ticketService";

import {
    formatDate,
} from "../constants/ticketConstants";

import {
    StatusBadge,
} from "./TicketBadge";

import "../styles/ticketActivity.css";

function TicketHistory({
    ticketId,
    ticketStatus,
    updatedAt,
}) {

    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // Load ticket history

    const loadHistory = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const data =
                await historyService.getHistory(ticketId);

            const list = Array.isArray(data)
                ? data
                : data?.items || data?.history;

            if (!Array.isArray(list)) {

                throw new Error(
                    "Unexpected ticket history response."
                );

            }

            const sortedHistory = [...list].sort(
                (a, b) =>
                    new Date(b.changedAt || b.createdAt) -
                    new Date(a.changedAt || a.createdAt)
            );

            setHistory(sortedHistory);

        } catch (err) {

            setError(getApiError(err));

        } finally {

            setLoading(false);

        }

    }, [ticketId]);

    // Refresh when ticket status changes

    useEffect(() => {

        loadHistory();

    }, [
        loadHistory,
        ticketStatus,
        updatedAt,
    ]);

    const getChangedBy = (item) => {

        return (
            item.changedByName ||
            item.changedByUserName ||
            item.changedByFullName ||
            item.changedByUser?.fullName ||
            item.userName ||
            "Unknown User"
        );

    };

    return (

        <div className="ticket-activity-panel">

            {/* Heading */}

            <div className="activity-heading">

                <div className="activity-heading-icon history-icon">

                    <i className="bi bi-clock-history"></i>

                </div>

                <div className="flex-grow-1">

                    <h5>Ticket History</h5>

                    <p>
                        Track ticket status changes
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    title="Refresh history"
                    aria-label="Refresh history"
                    onClick={loadHistory}
                    disabled={loading}
                >

                    <i className="bi bi-arrow-clockwise"></i>

                </button>

            </div>

            {loading ? (

                <div className="activity-loading">

                    <div className="spinner-border spinner-border-sm text-primary"></div>

                    <p>Loading ticket history...</p>

                </div>

            ) : error ? (

                <div className="alert alert-danger">

                    {error}

                    <button
                        className="btn btn-sm btn-outline-danger ms-2"
                        onClick={loadHistory}
                    >
                        Retry
                    </button>

                </div>

            ) : history.length === 0 ? (

                <div className="activity-empty">

                    <i className="bi bi-clock-history"></i>

                    <h6>No history available</h6>

                    <p>
                        Ticket status changes will appear here.
                    </p>

                </div>

            ) : (

                <div className="ticket-timeline">

                    {history.map((item, index) => (

                        <div
                            className="timeline-item"
                            key={item.id ?? index}
                        >

                            <div className="timeline-marker">

                                <i className="bi bi-arrow-repeat"></i>

                            </div>

                            <div className="timeline-content">

                                <div className="timeline-header">

                                    <strong>

                                        Status Changed

                                    </strong>

                                    <small>

                                        {formatDate(
                                            item.changedAt ||
                                            item.createdAt
                                        )}

                                    </small>

                                </div>

                                <div className="timeline-status">

                                    {item.oldStatus != null ? (

                                        <StatusBadge
                                            value={item.oldStatus}
                                        />

                                    ) : (

                                        <span className="text-muted small">

                                            Initial

                                        </span>

                                    )}

                                    <i className="bi bi-arrow-right text-muted"></i>

                                    <StatusBadge
                                        value={item.newStatus}
                                    />

                                </div>

                                <div className="timeline-user">

                                    <i className="bi bi-person me-1"></i>

                                    Changed by{" "}

                                    <strong>

                                        {getChangedBy(item)}

                                    </strong>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default TicketHistory;