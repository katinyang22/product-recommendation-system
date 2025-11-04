//Bringing in react library to define a component
import React from "react";
//Pulls navigation hook from React Router v6+ to help programmatically change routes
import { useNavigate } from "react-router-dom";
import "./AboutPage.css";

// I declared a functional component and done it so the navigate function calls
// when the user clicks the back button
const AboutPage = () => {
    const navigate = useNavigate();

   //Outer wrapper - setting the overall max-width, centering etc.
    //Each box holds a section of content
    return (
        <div className="about-container">
            <div className="about-box">
                <h1 className="about-title">About Pruduccii</h1>
                <p className="about-description">
                    Pruduccii is a product recommendation system made for the people, that helps you find alternative products
                    based on availability, price, or dietary preferences. Whether you're scanning a barcode or entering
                    details manually, our platform connects you to a list of suitable alternatives.
                </p>
            </div>

            <div className="about-box">
                <h2 className="about-subtitle">How It Works</h2>
                <ul className="about-list">
                    <li>📷 Scan a barcode to find product details and alternatives.</li>
                    <li>📝 Enter product details manually to search for alternatives.</li>
                    <li>🔍 Get recommendations based on price, brand, and dietary needs.</li>
                </ul>
            </div>

            <div className="about-box">
                <h2 className="about-subtitle">Data Source</h2>
                <p className="about-description">
                    Our data is powered by Open Food Facts, a free and open database of food products from around the world.
                    We use this database to provide accurate product details and alternative recommendations.
                </p>
                <p className="about-credits">
                    📊 Powered by{" "}
                    <a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">
                        Open Food Facts
                    </a>
                </p>
            </div>
            <button className="back-button" onClick={() => navigate("/main")}>
                ← Back to Main Page
            </button>
        </div>
    );
};

export default AboutPage;
