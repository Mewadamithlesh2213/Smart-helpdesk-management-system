import { useState } from "react";
import toast from "react-hot-toast";

import userService, {
    getUserId,
    getUserRoles,
} from "../services/userService";

import {
    getApiError,
} from "../services/ticketService";

function UserRoleModal({
    user,
    onClose,
    onUpdated,
}) {
    const currentRoles = getUserRoles(user);

    const [role, setRole] = useState(
        currentRoles[0] || ""
    );

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    const roles = [
        "Admin",
        "SupportAgent",
        "User",
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!role || submitting) return;

        setSubmitting(true);
        setError("");

        try {
            await userService.changeRole(
                getUserId(user),
                role
            );

            toast.success(
                "User role updated successfully!"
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
                aria-labelledby="role-modal-title"
            >

                <div className="user-modal-header">

                    <h5 id="role-modal-title">
                        Change User Role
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

                    <div className="user-modal-info">

                        <strong>{user.fullName}</strong>

                        <small>{user.email}</small>

                        <small>
                            Current Role:{" "}
                            {currentRoles.join(", ") || "Unknown"}
                        </small>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="mb-4">

                            <label
                                htmlFor="new-user-role"
                                className="form-label fw-semibold"
                            >
                                Select New Role
                            </label>

                            <select
                                id="new-user-role"
                                className="form-select"
                                value={role}
                                onChange={(e) =>
                                    setRole(e.target.value)
                                }
                                disabled={submitting}
                                required
                            >

                                <option value="">
                                    Select Role
                                </option>

                                {roles.map((item) => (

                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {role === "Admin" && (

                            <div className="alert alert-warning small">
                                Admin role grants elevated
                                administrative permissions.
                            </div>

                        )}

                        <div className="d-flex gap-2 justify-content-end">

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={onClose}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={
                                    submitting ||
                                    !role ||
                                    (
                                        currentRoles.length === 1 &&
                                        currentRoles[0] === role
                                    )
                                }
                            >
                                {submitting
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default UserRoleModal;