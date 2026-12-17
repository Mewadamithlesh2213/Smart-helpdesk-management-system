import {
    useCallback,
    useEffect,
    useState,
} from "react";

import toast from "react-hot-toast";

import commentService from "../services/commentService";

import {
    getApiError,
} from "../services/ticketService";

import {
    formatDate,
} from "../constants/ticketConstants";

import "../styles/ticketActivity.css";

function TicketComments({ ticketId }) {

    const [comments, setComments] = useState([]);

    const [commentText, setCommentText] = useState("");

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const [submitError, setSubmitError] = useState("");

const MAX_LENGTH = 2000;

    // Load comments

    const loadComments = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const data =
                await commentService.getComments(ticketId);

            const list = Array.isArray(data)
                ? data
                : data?.items || data?.comments;

            if (!Array.isArray(list)) {

                throw new Error(
                    "Unexpected comments API response."
                );

            }

            const sortedComments = [...list].sort(
                (a, b) =>
                    new Date(a.createdAt) -
                    new Date(b.createdAt)
            );

            setComments(sortedComments);

        } catch (err) {

            setError(getApiError(err));

        } finally {

            setLoading(false);

        }

    }, [ticketId]);

    useEffect(() => {

        loadComments();

    }, [loadComments]);

    // Add comment

    const handleSubmit = async (e) => {

        e.preventDefault();

        const text = commentText.trim();

        if (!text || submitting) {
            return;
        }

        if (text.length > MAX_LENGTH) {

            setSubmitError(
                `Comment cannot exceed ${MAX_LENGTH} characters.`
            );

            return;
        }

        setSubmitting(true);
        setSubmitError("");

        try {

            await commentService.addComment(
                ticketId,
                text
            );

            setCommentText("");

            toast.success(
                "Comment added successfully!"
            );

            await loadComments();

        } catch (err) {

            setSubmitError(getApiError(err));

            toast.error("Unable to add comment.");

        } finally {

            setSubmitting(false);

        }

    };

    // Comment author

    const getAuthorName = (comment) => {

        return (
            comment.createdByName ||
            comment.createdByUserName ||
            comment.createdByFullName ||
            comment.userName ||
            comment.fullName ||
            comment.createdByUser?.fullName ||
            "Unknown User"
        );

    };

    return (

        <div className="ticket-activity-panel">

            {/* Heading */}

            <div className="activity-heading">

                <div className="activity-heading-icon comment-icon">

                    <i className="bi bi-chat-dots"></i>

                </div>

                <div className="flex-grow-1">

                    <h5>Ticket Comments</h5>

                    <p>
                        Communication and ticket discussion
                    </p>

                </div>

                <span className="comment-count">

                    {loading || error
                        ? "—"
                        : comments.length}

                </span>

                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    title="Refresh comments"
                    aria-label="Refresh comments"
                    onClick={loadComments}
                    disabled={loading || submitting}
                >

                    <i className="bi bi-arrow-clockwise"></i>

                </button>

            </div>

            {/* Loading */}

            {loading ? (

                <div className="activity-loading">

                    <div className="spinner-border text-primary spinner-border-sm"></div>

                    <p>Loading comments...</p>

                </div>

            ) : error ? (

                <div className="alert alert-danger">

                    {error}

                    <button
                        className="btn btn-sm btn-outline-danger ms-2"
                        onClick={loadComments}
                    >
                        Retry
                    </button>

                </div>

            ) : comments.length === 0 ? (

                <div className="activity-empty">

                    <i className="bi bi-chat-square-text"></i>

                    <h6>No comments yet</h6>

                    <p>
                        Start the conversation by adding a comment.
                    </p>

                </div>

            ) : (

                <div className="comments-list">

                    {comments.map((comment) => {

                        const author =
                            getAuthorName(comment);

                        return (

                            <div
                                className="comment-item"
                                key={comment.id}
                            >

                                <div className="comment-avatar">

                                    {author
                                        .charAt(0)
                                        .toUpperCase()}

                                </div>

                                <div className="comment-content">

                                    <div className="comment-header">

                                        <strong>

                                            {author}

                                        </strong>

                                        <small>

                                            {formatDate(
                                                comment.createdAt
                                            )}

                                        </small>

                                    </div>

                                    <p>

                                        {comment.comment ||
    comment.commentText ||
    comment.text ||
    comment.content}

                                    </p>

                                </div>

                            </div>

                        );

                    })}

                </div>

            )}

            {/* Add Comment Form */}

            <form
                className="add-comment-form"
                onSubmit={handleSubmit}
            >

                <label
                    htmlFor="ticket-comment"
                    className="form-label fw-semibold"
                >
                    Add a Comment
                </label>

                {submitError && (

                    <div className="alert alert-danger">

                        {submitError}

                    </div>

                )}

                <textarea
                    id="ticket-comment"
                    className="form-control"
                    rows="4"
                    placeholder="Write your comment here..."
                    value={commentText}
                    onChange={(e) =>
                        setCommentText(e.target.value)
                    }
                    maxLength={MAX_LENGTH}
                    disabled={submitting}
                    required
                />

                <div className="comment-form-footer">

                    <small className="text-muted">

                        {commentText.length}/{MAX_LENGTH}
                        {" "}characters

                    </small>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                            submitting ||
                            !commentText.trim()
                        }
                    >

                        {submitting ? (

                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>

                                Posting...
                            </>

                        ) : (

                            <>
                                <i className="bi bi-send me-2"></i>

                                Post Comment
                            </>

                        )}

                    </button>

                </div>

            </form>

        </div>

    );

}

export default TicketComments;