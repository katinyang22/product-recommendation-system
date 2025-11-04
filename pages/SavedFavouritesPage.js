// SavedFavouritesPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SavedFavouritesPage.css";

function FavoritesPage() {
    const [favorites, setFavorites] = useState([]);
    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");

    useEffect(() => {
        if (!userId) return console.warn("No userId in localStorage");

        fetch(`http://localhost:5000/api/favorites/details/${userId}`)
            .then(res => res.json())
            .then(data => setFavorites(data.favorites))
            .catch(err => console.error("Error fetching favorites:", err));
    }, [userId]);

    const handleRemove = async (code) => {
        try {
            const res = await fetch("http://localhost:5000/api/favorites", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, productCode: code })
            });
            const data = await res.json();
            if (data.success) {
                setFavorites(f => f.filter(item => item.code !== code));
            } else {
                alert("❌ Failed to remove favorite");
            }
        } catch (err) {
            console.error("Network error:", err);
            alert("❌ Network error while removing favorite");
        }
    };

    return (
        <div className="favorites-page">
            <h2>My Saved Favourites</h2>

            {favorites.length > 0 ? (
                <div className="favorites-grid">
                    {favorites.map(prod => (
                        <div key={prod.code} className="favorite-card">
                            <img
                                src={prod.image_url || "/fallback.jpg"}
                                alt={prod.product_name || "No Image"}
                                className="favorite-image"
                            />
                            <h3>{prod.product_name}</h3>
                            <button
                                onClick={() => navigate(`/product/${prod.code}`)}
                            >
                                View Details
                            </button>
                            <button
                                className="remove-btn"
                                onClick={() => handleRemove(prod.code)}
                            >
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p>No favorites found for this user.</p>
            )}

            {/* always render back-to-dashboard */}
            <button
                className="back-button small"
                onClick={() => navigate("/dashboard")}
            >
                ← Back to Dashboard
            </button>
        </div>
    );
}

export default FavoritesPage;
