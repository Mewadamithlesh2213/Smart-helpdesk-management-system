import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import categoryService from "../services/categoryService";

import {
    getApiError,
} from "../services/ticketService";

import {
    TICKET_PRIORITIES,
    getPriorityLabel,
} from "../constants/ticketConstants";

function TicketForm({
    initialData,
    onSubmit,
    submitting,
    submitLabel = "Create Ticket",
    error,
    cancelPath = "/tickets",
}) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categoryError, setCategoryError] = useState("");

    const [form, setForm] = useState(() => ({
        title: initialData?.title || "",
        description: initialData?.description || "",

        priority:
            TICKET_PRIORITIES.find(
                (item) =>
                    item.label ===
                    getPriorityLabel(initialData?.priority)
            )?.value || 2,

        categoryId: initialData?.categoryId || "",
    }));

    useEffect(() => {
        let active = true;

        categoryService
            .getCategories()
            .then((data) => {
                if (active) {
                    setCategories(
                        data.filter(
                            (item) =>
                                item.isActive !== false
                        )
                    );
                }
            })
            .catch((err) => {
                if (active) {
                    setCategoryError(getApiError(err));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (submitting) return;

        onSubmit({
            title: form.title.trim(),
            description: form.description.trim(),
            priority: Number(form.priority),
            categoryId: Number(form.categoryId),
        });
    };

    return (
        <div className="ticket-panel ticket-form-panel">

            <h5 className="mb-4">
                Ticket Information
            </h5>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {categoryError && (
                <div className="alert alert-danger">
                    {categoryError}
                </div>
            )}

            {!loading &&
                !categoryError &&
                categories.length === 0 && (
                    <div className="alert alert-warning">
                        No active categories available.
                        Please contact the administrator.
                    </div>
                )}

            <form onSubmit={handleSubmit}>

                <div className="mb-4">

                    <label
                        htmlFor="ticket-title"
                        className="form-label fw-semibold"
                    >
                        Ticket Title *
                    </label>

                    <input
                        id="ticket-title"
                        type="text"
                        name="title"
                        className="form-control"
                        placeholder="Enter a short title"
                        value={form.title}
                        onChange={handleChange}
                        minLength={3}
                        maxLength={200}
                        required
                    />

                </div>

                <div className="row g-3 mb-4">

                    <div className="col-md-6">

                        <label
                            htmlFor="ticket-category"
                            className="form-label fw-semibold"
                        >
                            Category *
                        </label>

                        <select
                            id="ticket-category"
                            name="categoryId"
                            className="form-select"
                            value={form.categoryId}
                            onChange={handleChange}
                            disabled={loading}
                            required
                        >

                            <option value="">
                                {loading
                                    ? "Loading categories..."
                                    : "Select Category"}
                            </option>

                            {categories.map((category) => (

                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div className="col-md-6">

                        <label
                            htmlFor="ticket-priority"
                            className="form-label fw-semibold"
                        >
                            Priority *
                        </label>

                        <select
                            id="ticket-priority"
                            name="priority"
                            className="form-select"
                            value={form.priority}
                            onChange={handleChange}
                            required
                        >

                            {TICKET_PRIORITIES.map((item) => (

                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>

                            ))}

                        </select>

                    </div>

                </div>

                <div className="mb-4">

                    <label
                        htmlFor="ticket-description"
                        className="form-label fw-semibold"
                    >
                        Description *
                    </label>

                    <textarea
                        id="ticket-description"
                        name="description"
                        className="form-control"
                        rows={6}
                        placeholder="Describe your issue in detail..."
                        value={form.description}
                        onChange={handleChange}
                        minLength={10}
                        maxLength={2000}
                        required
                    ></textarea>

                    <small className="text-muted">
                        {form.description.length}/2000 characters
                    </small>

                </div>

                <div className="d-flex gap-3">

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                            submitting ||
                            loading ||
                            !!categoryError ||
                            categories.length === 0 ||
                            form.title.trim().length < 3 ||
                            form.description.trim().length < 10 ||
                            !categories.some(
                                (item) =>
                                    item.id ===
                                    Number(form.categoryId)
                            )
                        }
                    >
                        {submitting ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Please wait...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-check-lg me-2"></i>
                                {submitLabel}
                            </>
                        )}
                    </button>

                    <Link
                        to={cancelPath}
                        className="btn btn-outline-secondary"
                    >
                        Cancel
                    </Link>

                </div>

            </form>

        </div>
    );
}

export default TicketForm;