// MainPage.js
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AiOutlineArrowLeft, AiOutlineShoppingCart } from "react-icons/ai";
import { useCart } from "../context/CartContext";
import "./MainPage.css";

const PAGE_SIZE = 6;

function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export default function MainPage() {
    const navigate = useNavigate();
    const { addToCart, cart } = useCart();

    // User info
    const userId = localStorage.getItem("userId");
    const userObj = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = userObj.name || "Dashboard";

    // State
    const [allProducts, setAllProducts]           = useState([]);
    const [searchTerm, setSearchTerm]             = useState("");
    const [visibleCount, setVisibleCount]         = useState(PAGE_SIZE);
    const [loading, setLoading]                   = useState(true);
    const [showCartToast, setShowCartToast]       = useState(false);
    const [showFavToast, setShowFavToast]         = useState(false);
    const [toastMessage, setToastMessage]         = useState("");

    // Fetch products once
    useEffect(() => {
        fetch(`http://localhost:5000/api/products?limit=10000`)
            .then(res => res.json())
            .then(data => {
                const raw = Array.isArray(data) ? data : data.products;
                const normalized = raw.map(p => {
                    const nameRaw       = p.product_name ?? p.name ?? "Unknown";
                    const brandRaw      = p.brands       ?? p.brand ?? "Unknown";
                    const gradeRaw      = p.nutriscore_grade ?? p.grade ?? "N/A";
                    const labelsRaw     = Array.isArray(p.labels_tags)
                        ? p.labels_tags.join(" ")
                        : p.labels_tags ?? p.labels ?? "";
                    const categoriesRaw = Array.isArray(p.categories_tags)
                        ? p.categories_tags.join(" ")
                        : p.categories_tags ?? p.categories ?? "";

                    return {
                        code:       p.code,
                        name:       String(nameRaw).trim(),
                        brand:      String(brandRaw).trim(),
                        grade:      String(gradeRaw).toUpperCase().trim(),
                        image:      typeof p.image_url === "string"
                            ? p.image_url
                            : typeof p.image === "string"
                                ? p.image
                                : "/fallback.jpg",
                        labels:     String(labelsRaw).trim(),
                        categories: String(categoriesRaw).trim(),
                        price:      Math.floor(Math.random() * 10) + 1
                    };
                });
                setAllProducts(shuffleArray(normalized));
            })
            .catch(err => console.error("Products fetch error:", err))
            .finally(() => setLoading(false));
    }, []);

    // Filter & search
    const filtered = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return allProducts.filter(p =>
            p.name.toLowerCase().includes(term)
        );
    }, [allProducts, searchTerm]);

    const display = filtered.slice(0, visibleCount);

    // Handlers
    const handleAddToCart = p => {
        addToCart(p);
        setToastMessage(`✅ ${p.name} added to cart!`);
        setShowCartToast(true);
        setTimeout(() => setShowCartToast(false), 2500);
    };

    const handleSaveFav = p => {
        if (!userId) {
            alert("Please sign in to save favourites.");
            return;
        }
        fetch("http://localhost:5000/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, productCode: p.code })
        })
            .then(r => r.json())
            .then(({ success }) => {
                if (success) {
                    setToastMessage(`💚 ${p.name} saved to favourites!`);
                    setShowFavToast(true);
                    setTimeout(() => setShowFavToast(false), 2500);
                } else {
                    alert("Failed to save.");
                }
            })
            .catch(() => alert("Network error."));
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>Loading products…</p>
            </div>
        );
    }

    return (
        <div className="main-container">
            <header className="header">
                <h1 className="title">Pruduccii</h1>
                <nav className="nav-buttons">
                    <button className="nav-button" onClick={() => navigate("/")}>Home</button>
                    <button className="nav-button" onClick={() => navigate("/about")}>About</button>
                    <button className="nav-button" onClick={() => navigate("/help")}>Guide</button>
                    {userId
                        ? <button className="nav-button" onClick={() => navigate("/dashboard")}>{userName}</button>
                        : <button className="nav-button" onClick={() => navigate("/signin")}>Login / Sign Up</button>
                    }
                    <button className="nav-button" onClick={() => navigate("/cart")}>
                        <AiOutlineShoppingCart/> ({cart.length})
                    </button>
                    <button className="nav-button" onClick={() => navigate("/")}>
                        <AiOutlineArrowLeft className="back-icon"/>
                    </button>
                </nav>
            </header>

            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search products…"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <section className="product-section">
                <h2 className="section-title">Featured Products</h2>
                {display.length === 0 && <p>No products found.</p>}

                <div className="product-grid">
                    {display.map(p => (
                        <div key={p.code} className="main-product-card">
                            <button
                                className="heart-btn"
                                onClick={() => handleSaveFav(p)}
                                title="Save to Favourites"
                            >🖤</button>

                            <Link to={`/product/${p.code}`} className="card-link">
                                <img src={p.image} alt={p.name} className="product-image"/>
                                <h3>{p.name}</h3>
                                <p>Brand: {p.brand}</p>
                                <p>Grade: {p.grade}</p>
                                <p>Price: £{p.price.toFixed(2)}</p>
                            </Link>

                            <button onClick={() => handleAddToCart(p)}>Add to Cart</button>
                            <button onClick={() => navigate(`/product/${p.code}`)}>View Details</button>
                        </div>
                    ))}
                </div>

                {filtered.length > PAGE_SIZE && (
                    <div className="button-container">
                        {visibleCount < filtered.length && (
                            <button
                                className="load-more-button"
                                onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
                            >Load More</button>
                        )}
                        {visibleCount > PAGE_SIZE && (
                            <button
                                className="show-less-button"
                                onClick={() => setVisibleCount(PAGE_SIZE)}
                            >Show Less</button>
                        )}
                    </div>
                )}
            </section>

            {/* TOASTS */}
            {showCartToast && (
                <div className="toast cart-toast">{toastMessage}</div>
            )}
            {showFavToast && (
                <div className="toast favorite-toast">{toastMessage}</div>
            )}
        </div>
    );
}
