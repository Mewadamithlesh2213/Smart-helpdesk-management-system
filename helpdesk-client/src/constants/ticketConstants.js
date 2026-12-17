export const TICKET_PRIORITIES = [
    { value: 1, label: "Low" },
    { value: 2, label: "Medium" },
    { value: 3, label: "High" },
    { value: 4, label: "Critical" },
];

export const TICKET_STATUSES = [
    { value: 1, label: "Open" },
    { value: 2, label: "InProgress" },
    { value: 3, label: "OnHold" },
    { value: 4, label: "Resolved" },
    { value: 5, label: "Closed" },
    { value: 6, label: "Reopened" },
];

export function getPriorityLabel(value) {
    return TICKET_PRIORITIES.find(
        (item) =>
            item.value === Number(value) ||
            item.label.toLowerCase() ===
                String(value).toLowerCase()
    )?.label || "Unknown";
}

export function getStatusLabel(value) {
    return TICKET_STATUSES.find(
        (item) =>
            item.value === Number(value) ||
            item.label.toLowerCase() ===
                String(value).replace(/\s/g, "").toLowerCase()
    )?.label || "Unknown";
}

export function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}