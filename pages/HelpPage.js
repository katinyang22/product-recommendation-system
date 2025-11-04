import React from "react";
import { useNavigate } from "react-router-dom";
import "./HelpPage.css"; // Import styles

const HelpPage = () => {
    const navigate = useNavigate();

    return (
        <div className="help-container">
            <h1 className="title">Help & Support</h1>
            <p className="description">
                Welcome to Pruduccii! Here’s how you can use our platform to find alternative products.
            </p>

            <div className="help-section">
                <h2>📷 Scanning a Barcode</h2>
                <p>Click on "Scan Barcode" on the Start Page to open the camera and scan a product's barcode.</p>
            </div>

            <div className="help-section">
                <h2>✍️ Entering Product Details Manually</h2>
                <p>Use the "Enter Manually" button to input product name, category, and preferences.</p>
            </div>

            <div className="help-section">
                <h2>🔍 Finding Alternatives</h2>
                <p>Once you've scanned or entered a product, our system will recommend alternative options.</p>
            </div>

            <div className="help-section">
                <h2>👤 Login / Sign Up</h2>
                <p>Login or create an account to save your searches and preferences.</p>
            </div>

            <button className="back-button" onClick={() => navigate("/")}>← Back to Start</button>
        </div>
    );
};

export default HelpPage;
