import { useState } from "react";
import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import TicketForm from "../components/TicketForm";

import ticketService, {
    getApiError,
} from "../services/ticketService";

import "../styles/tickets.css";

function CreateTicket() {
    const navigate = useNavigate();

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (formData) => {
        setSubmitting(true);
        setError("");

        try {
            const result =
                await ticketService.createTicket(formData);

            toast.success("Ticket created successfully!");

            navigate(
                result?.id
                    ? `/tickets/${result.id}`
                    : "/tickets",
                { replace: true }
            );

        } catch (err) {
            const message = getApiError(err);

            setError(message);
            toast.error("Unable to create ticket.");

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ticket-page">

            <div className="dashboard-heading">

                <div>
                    <h2>Create New Ticket</h2>

                    <p>
                        Submit a new support request
                    </p>
                </div>

            </div>

            <TicketForm
                onSubmit={handleSubmit}
                submitting={submitting}
                error={error}
                submitLabel="Create Ticket"
            />

        </div>
    );
}

export default CreateTicket;