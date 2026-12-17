import {
    getPriorityLabel,
    getStatusLabel,
} from "../constants/ticketConstants";

export function PriorityBadge({ value }) {
    const label = getPriorityLabel(value);

    const colors = {
        Low: "priority-low",
        Medium: "priority-medium",
        High: "priority-high",
        Critical: "priority-critical",
    };

    return (
        <span
            className={`ticket-badge ${
                colors[label] || "badge-default"
            }`}
        >
            {label}
        </span>
    );
}

export function StatusBadge({ value }) {
    const label = getStatusLabel(value);

    const colors = {
        Open: "status-open",
        InProgress: "status-progress",
        OnHold: "status-hold",
        Resolved: "status-resolved",
        Closed: "status-closed",
        Reopened: "status-reopened",
    };

    const displayLabel = {
        InProgress: "In Progress",
        OnHold: "On Hold",
    };

    return (
        <span
            className={`ticket-badge ${
                colors[label] || "badge-default"
            }`}
        >
            {displayLabel[label] || label}
        </span>
    );
}