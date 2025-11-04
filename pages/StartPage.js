import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./StartPage.css";

const StartPage = () => {
    const navigate = useNavigate();

    return (
        <div className="start-container">
            <div className="start-card">
                <h1 className="title">Pruduccii</h1>
                <p className="description">
                    Find alternative products by scanning a barcode or entering details manually.
                    If this is the first time using the website, press the help button for the guide
                    to using the website!
                </p>

                <div className="button-group">
                    <button className="button" onClick={() => navigate("/scanner")}>
                        Scan Barcode
                    </button>
                    <button className="button secondary" onClick={() => navigate("/enter-manually")}>
                        Enter Manually
                    </button>
                    <button className="button help" onClick={() => navigate("/help")}>
                        Help
                    </button>

                    <button className="button main" onClick={() => navigate("/main")}>
                        Main Page
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StartPage;