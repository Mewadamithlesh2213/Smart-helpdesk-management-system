import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import userService from "../services/userService";

import ticketService, {
    getApiError,
} from "../services/ticketService";

function TicketAssignment({
    ticket,
    onUpdated,
}) {
    const [agents, setAgents] = useState([]);

    const [selectedAgent, setSelectedAgent] =
        useState(ticket.assignedToId || "");

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const [reload, setReload] = useState(0);

    useEffect(() => {
        setSelectedAgent(ticket.assignedToId || "");
    }, [ticket.assignedToId]);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");

        userService
            .getSupportAgents()
            .then((data) => {
                if (!active) return;

                const list = Array.isArray(data)
                    ? data
                    : data.items;

                if (!Array.isArray(list)) {
                    throw new Error(
                        "Unexpected support agent response."
                    );
                }

                setAgents(
                    list.filter(
                        (agent) => agent.isActive !== false
                    )
                );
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
    }, [reload]);

    const getAgentId = (agent) => {
        return agent.id || agent.userId;
    };

    const currentAgent = agents.find(
        (agent) =>
            getAgentId(agent) === ticket.assignedToId
    );

    const handleAssign = async (e) => {
        e.preventDefault();

        if (!selectedAgent || submitting) {
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            await ticketService.assignTicket(
                ticket.id,
                selectedAgent
            );

            toast.success(
                "Ticket assigned successfully!"
            );

            await onUpdated();

        } catch (err) {
            setError(getApiError(err));

            toast.error("Ticket assignment failed.");

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ticket-action-panel">

            <div className="ticket-action-heading">

                <div className="ticket-action-icon assignment-icon">
                    <i className="bi bi-person-plus"></i>
                </div>

                <div>
                    <h5>Ticket Assignment</h5>
                    <p>Assign ticket to a support agent</p>
                </div>

            </div>

            <div className="current-assignment mb-3">

                <small>Currently Assigned To</small>

                <strong>
                    {ticket.assignedToName ||
                        currentAgent?.fullName ||
                        currentAgent?.email ||
                        (ticket.assignedToId
                            ? "Assigned Agent"
                            : "Unassigned")}
                </strong>

            </div>

            {error && (
                <div className="alert alert-danger">

                    {error}

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger ms-2"
                        onClick={() =>
                            setReload((value) => value + 1)
                        }
                    >
                        Retry
                    </button>

                </div>
            )}

            {!loading &&
                !error &&
                agents.length === 0 && (

                    <div className="alert alert-warning">
                        No active support agents available.
                    </div>

                )}

            <form onSubmit={handleAssign}>

                <div className="mb-3">

                    <label
                        htmlFor="support-agent"
                        className="form-label fw-semibold"
                    >
                        Select Support Agent
                    </label>

                    <select
                        id="support-agent"
                        className="form-select"
                        value={selectedAgent}
                        onChange={(e) =>
                            setSelectedAgent(e.target.value)
                        }
                        disabled={loading || submitting}
                        required
                    >

                        <option value="">
                            {loading
                                ? "Loading agents..."
                                : "Select Support Agent"}
                        </option>

                        {agents.map((agent) => (

                            <option
                                key={getAgentId(agent)}
                                value={getAgentId(agent)}
                            >
                                {agent.fullName ||
                                    agent.email ||
                                    getAgentId(agent)}
                            </option>

                        ))}

                    </select>

                </div>

                <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={
                        loading ||
                        submitting ||
                        !selectedAgent ||
                        selectedAgent === ticket.assignedToId ||
                        !agents.some(
                            (agent) =>
                                getAgentId(agent) === selectedAgent
                        )
                    }
                >

                    {submitting ? (

                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Assigning...
                        </>

                    ) : (

                        <>
                            <i className="bi bi-person-check me-2"></i>

                            {ticket.assignedToId
                                ? "Reassign Ticket"
                                : "Assign Ticket"}
                        </>

                    )}

                </button>

            </form>

        </div>
    );
}

export default TicketAssignment;