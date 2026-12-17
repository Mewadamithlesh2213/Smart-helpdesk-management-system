import { Link } from "react-router-dom";

function Unauthorized() {
    return (
        <div className="auth-container">
            <div className="card auth-card text-center shadow">

                <i
                    className="bi bi-shield-lock text-danger"
                    style={{ fontSize: "65px" }}
                ></i>

                <h1 className="fw-bold mt-3">403</h1>

                <h4>Access Denied</h4>

                <p className="text-muted">
                    You do not have permission to access this page.
                </p>

                <Link
                    to="/dashboard"
                    className="btn btn-primary"
                >
                    Back to Dashboard
                </Link>

            </div>
        </div>
    );
}

export default Unauthorized;