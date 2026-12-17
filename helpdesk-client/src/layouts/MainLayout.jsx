import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "../styles/dashboard.css";

function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(
        () => window.innerWidth >= 992
    );

    return (
        <div className="helpdesk-layout">

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => {
                    if (window.innerWidth < 992) {
                        setSidebarOpen(false);
                    }
                }}
            />

            <div
                className={`helpdesk-main ${
                    sidebarOpen ? "sidebar-expanded" : ""
                }`}
            >

                <Navbar
                    onToggleSidebar={() =>
                        setSidebarOpen((previous) => !previous)
                    }
                />

                <main className="helpdesk-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default MainLayout;