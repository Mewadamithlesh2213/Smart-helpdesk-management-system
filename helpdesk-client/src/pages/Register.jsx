import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            formData.password !== formData.confirmPassword
        ) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await register(formData);

            toast.success("Registration successful!");

            navigate("/login", {
                replace: true,
            });
        } catch (error) {
            const validationErrors =
                error.response?.data?.errors;

            const message = validationErrors
                ? Object.values(validationErrors)
                    .flat()
                    .join(" ")
                : error.response?.data?.detail ||
                  error.response?.data?.message ||
                  "Registration failed";

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card shadow">

                <div className="text-center mb-4">
                    <i className="bi bi-person-plus auth-icon"></i>

                    <h2 className="fw-bold mt-3">
                        Create Account
                    </h2>

                    <p className="text-muted">
                        Join Smart Helpdesk
                    </p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">
                        <label className="form-label">
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="fullName"
                            className="form-control"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            autoComplete="new-password"
                            required
                        />

                        <small className="text-muted">
                            Minimum 8 characters with uppercase,
                            lowercase, number and special character.
                        </small>
                    </div>

                    <div className="mb-4">
                        <label className="form-label">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            className="form-control"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 py-2"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Register"}
                    </button>

                </form>

                <p className="text-center mt-4 mb-0">
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
                </p>

            </div>
        </div>
    );
}

export default Register;