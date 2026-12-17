import {
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";

import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";

import Dashboard from "./pages/Dashboard";
import Tickets from "./pages/Tickets";
import CreateTicket from "./pages/CreateTicket";
import TicketDetails from "./pages/TicketDetails";
import EditTicket from "./pages/EditTicket";

import Categories from "./pages/Categories";
import Users from "./pages/Users";
import SupportAgents from "./pages/SupportAgents";

function PublicRoute({ children }) {
    const { isAuthenticated } = useAuth();

    return isAuthenticated
        ? <Navigate to="/dashboard" replace />
        : children;
}

function App() {
    return (
        <AuthProvider>

            <Routes>

                <Route
                    path="/"
                    element={
                        <Navigate to="/dashboard" replace />
                    }
                />

                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
                        </PublicRoute>
                    }
                />

                <Route
                    path="/unauthorized"
                    element={<Unauthorized />}
                />

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "Admin",
                                "SupportAgent",
                                "User",
                            ]}
                        />
                    }
                >

                    <Route element={<MainLayout />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/tickets"
                            element={<Tickets />}
                        />

                        <Route
                            path="/tickets/:id"
                            element={<TicketDetails />}
                        />

                        {/* Admin Only */}

                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={["Admin"]}
                                />
                            }
                        >

                            <Route
                                path="/categories"
                                element={<Categories />}
                            />

                            <Route
                                path="/users"
                                element={<Users />}
                            />

                            <Route
                                path="/support-agents"
                                element={<SupportAgents />}
                            />

                        </Route>

                        {/* User Only */}

                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={["User"]}
                                />
                            }
                        >

                            <Route
                                path="/tickets/create"
                                element={<CreateTicket />}
                            />

                            <Route
                                path="/tickets/:id/edit"
                                element={<EditTicket />}
                            />

                        </Route>

                    </Route>

                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </AuthProvider>
    );
}

export default App;