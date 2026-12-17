function StatCard({ title, value, icon, color }) {
    return (
        <div className="stat-card">

            <div className={`stat-icon stat-${color}`}>
                <i className={`bi ${icon}`}></i>
            </div>

            <div className="stat-details">
                <p>{title}</p>
                <h2>{value ?? "—"}</h2>
            </div>

        </div>
    );
}

export default StatCard;