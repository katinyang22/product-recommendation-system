import React from "react";
import { useNavigate } from "react-router-dom";
import "./UserDashboard.css";

const UserDashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("userId");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="dashboard-container">
            <h2>Welcome, {user.name || "User"}!</h2>

            <div className="button-group">
                <button
                    onClick={() => navigate("/favorites")}
                    style={{
                        backgroundColor: "#80CABD",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        margin: "0.5rem"
                    }}
                >
                    ❤️ View Saved Favourites
                </button>

                <button
                    onClick={() => navigate("/main")}
                    style={{
                        backgroundColor: "#6A7243",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        margin: "0.5rem"
                    }}
                >
                    ← Back to Main Page
                </button>

                <button
                    onClick={handleLogout}
                    style={{
                        backgroundColor: "#e74c3c",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        margin: "0.5rem"
                    }}
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

export default UserDashboard;
