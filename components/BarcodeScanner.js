import React, { useEffect, useRef, useState } from "react";
// decoding barcodes from a video stream
import { BrowserMultiFormatReader } from "@zxing/library";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import "./BarcodeScanner.css";

const BarcodeScanner = () => {
    // it points to the video element where the camera feed appears
    const videoRef = useRef(null);
    // shows a spinner until camera access is established
    const [loading, setLoading] = useState(true);
    // holds camera-access or device errors to display to the user
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const codeReader = new BrowserMultiFormatReader();

        const startScanner = async () => {
            try {
                const devices = await codeReader.listVideoInputDevices();
                if (devices.length === 0) {
                    setError("No video devices found.");
                    setLoading(false);
                    return;
                }
                // uses the first camera
                const deviceId = devices[0].deviceId;

                codeReader.decodeFromVideoDevice(
                    deviceId,
                    videoRef.current,
                    (result, err) => {
                        if (result) {
                            const code = result.getText();
                            navigate(`/product/${code}`);
                        }
                    }
                );

                setLoading(false);
            } catch (err) {
                console.error("Camera error:", err);
                setError("Failed to access camera.");
                setLoading(false);
            }
        };

        // Delay ensures video is mounted
        setTimeout(() => startScanner(), 100);
         // cleanup on unmount: to stop scanner and camera tracks
        const currentVideoRef = videoRef.current;

        return () => {
            codeReader.reset();
            if (currentVideoRef?.srcObject) {
                currentVideoRef.srcObject.getTracks().forEach((track) => track.stop());
            }
        };
    }, [navigate]);

    // back button to return to the home route
    // video element wired up to the camera stream for live scanning
    return (
        <div className="scanner-container">
            <h2>Scan a Product Barcode</h2>
            <button className="back-button" onClick={() => navigate("/")}>
                ← Back to Start
            </button>

            {loading && <LoadingSpinner />}
            {error && <p className="error">{error}</p>}

            <div className="video-wrapper">
                <video
                    ref={videoRef}
                    className="video-preview"
                    autoPlay
                    playsInline
                    muted
                />
            </div>
        </div>
    );
};

export default BarcodeScanner;
