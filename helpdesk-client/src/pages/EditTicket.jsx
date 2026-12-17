import { useEffect, useState } from "react";

import {
    useParams,
    useNavigate,
    Link,
} from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../context/useAuth";

import TicketForm from "../components/TicketForm";

import ticketService, {
    getApiError,
} from "../services/ticketService";

import {
    getStatusLabel,
} from "../constants/ticketConstants";

import "../styles/tickets.css";

function EditTicket() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setLoading(true);
        setTicket(null);
        setError("");

        ticketService
            .getTicketById(id)
            .then((data) => {
                if (active) setTicket(data);
            })
            .catch((err) => {
                if (active) setError(getApiError(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    const handleSubmit = async (formData) => {
        setSubmitting(true);
        setError("");

        try {
            await ticketService.updateTicket(id, formData);

            toast.success("Ticket updated successfully!");

            navigate(`/tickets/${id}`, {
                replace: true,
            });

        } catch (err) {
            setError(getApiError(err));

            toast.error("Unable to update ticket.");

        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="alert alert-danger">
                {error || "Ticket not found."}
            </div>
        );
    }

    const canEdit =
        ticket.createdById === user?.userId &&
        getStatusLabel(ticket.status) === "Open";

    if (!canEdit) {
        return (
            <div>
                <div className="alert alert-warning">
                    You cannot edit this ticket.
                </div>

                <Link
                    to={`/tickets/${id}`}
                    className="btn btn-secondary"
                >
                    Back to Ticket
                </Link>
            </div>
        );
    }

    return (
        <div className="ticket-page">

            <div className="dashboard-heading">

                <div>
                    <h2>Edit Ticket #{id}</h2>
                    <p>Update your support request</p>
                </div>

            </div>

            <TicketForm
                key={ticket.id}
                initialData={ticket}
                onSubmit={handleSubmit}
                submitting={submitting}
                error={error}
                submitLabel="Save Changes"
                cancelPath={`/tickets/${id}`}
            />

        </div>
    );
}

export default EditTicket;