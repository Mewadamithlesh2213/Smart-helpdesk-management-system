import { useState } from "react";
import toast from "react-hot-toast";

import userService, {
    getUserId,
} from "../services/userService";

import {
    getApiError,
} from "../services/ticketService";

function UserStatusModal({
    user,
    onClose,
    onUpdated,
}) {
    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    const newStatus = !user.isActive;

    const handleConfirm = async () => {
        if (submitting) return;

        setSubmitting(true);
        setError("");

        try {
            await userService.changeStatus(
                getUserId(user),
                newStatus
            );

            toast.success(
                newStatus
                    ? "User activated successfully!"
                    : "User deactivated successfully!"
            );

            await onUpdated();

            onClose();

        } catch (err) {
            setError(getApiError(err));

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="user-modal-overlay">

            <div
                className="user-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="status-modal-title"
            >

                <div className="user-modal-header">

                    <h5 id="status-modal-title">
                        {newStatus
                            ? "Activate User"
                            : "Deactivate User"}
                    </h5>

                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={onClose}
                        disabled={submitting}
                    />

                </div>

                <div className="user-modal-body">

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <div className="text-center mb-4">

                        <div
                            className={`user-confirm-icon ${
                                newStatus
                                    ? "activate-icon"
                                    : "deactivate-icon"
                            }`}
                        >

                            <i className={
                                newStatus
                                    ? "bi bi-person-check"
                                    : "bi bi-person-x"
                            }></i>

                        </div>

                        <h5>{user.fullName}</h5>

                        <p className="text-muted">
                            {user.email}
                        </p>

                        <p>
                            Are you sure you want to{" "}
                            <strong>
                                {newStatus
                                    ? "activate"
                                    : "deactivate"}
                            </strong>{" "}
                            this account?
                        </p>

                        {!newStatus && (

                            <small className="text-danger">
                                This user will no longer
                                be able to log in.
                            </small>

                        )}

                    </div>

                    <div className="d-flex gap-2 justify-content-end">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancel
                        </button>

                        <button
                            className={`btn ${
                                newStatus
                                    ? "btn-success"
                                    : "btn-danger"
                            }`}
                            onClick={handleConfirm}
                            disabled={submitting}
                        >
                            {submitting
                                ? "Please wait..."
                                : newStatus
                                    ? "Activate User"
                                    : "Deactivate User"}
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default UserStatusModal;