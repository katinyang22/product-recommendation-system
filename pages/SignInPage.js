import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SignInPage.css";

const SignInPage = () => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleToggle = () => {
        setIsSignUp(!isSignUp);
        setUsername("");
        setEmail("");
        setPassword("");
    };

    const handleAuth = async () => {
        if (isSignUp) {
            // Sign-Up
            try {
                const response = await fetch("http://localhost:5000/api/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: username, email, password })
                });

                const data = await response.json();
                if (response.ok) {
                    localStorage.setItem("user", JSON.stringify(data));
                    localStorage.setItem("userId", String(data.id));
                    alert("✅ Account created!");
                    navigate("/dashboard");
                } else {
                    alert(`❌ ${data.error}`);
                }
            } catch (err) {
                console.error("Sign-up error:", err);
                alert("Something went wrong.");
            }
        } else {
            // Sign-In
            try {
                const response = await fetch("http://localhost:5000/api/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok && data.user) {
                    localStorage.setItem("userId", String(data.user.id));
                    localStorage.setItem("user", JSON.stringify(data.user));
                    alert(`✅ Welcome back, ${data.user.name}!`);
                    console.log("✅ Navigating to dashboard...");
                    navigate("/dashboard");
                } else {
                    alert(`❌ ${data.error || "Login failed."}`);
                }
            } catch (err) {
                console.error("Sign-in error:", err);
                alert("Something went wrong.");
            }
        }
    };

    return (
        <div className="signin-page">
            <div className="signin-container">
                <h2>{isSignUp ? "Create Account" : "Sign In"}</h2>
                {isSignUp && (
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                )}
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button className="signin-button" onClick={handleAuth}>
                    {isSignUp ? "Create Account" : "Sign In"}
                </button>
                <p className="toggle-link" onClick={handleToggle}>
                    {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
                </p>
                <button className="back-button" onClick={() => navigate("/")}>
                    ← Back to Home
                </button>
            </div>
        </div>
    );
};

export default SignInPage;
