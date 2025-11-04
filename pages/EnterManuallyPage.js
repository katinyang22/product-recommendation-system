// EnterManuallyPage.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./EnterManuallyPage.css";
import LoadingSpinner from "../components/LoadingSpinner";

const EnterManuallyPage = () => {
    const navigate = useNavigate();
    // holding the four filter input
    const [productData, setProductData] = useState({
        category: "",
        brand: "",
        dietaryPreference: "",
        priceRange: "",
    });
    // caches the array returned by the API
    const [results, setResults] = useState([]);
    const [allResults, setAllResults] = useState([]);
    const [visibleCount, setVisibleCount] = useState(6);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setProductData({ ...productData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResults([]);
        setAllResults([]);
        setVisibleCount(6);

        // Build a single query string from all filters
        const { category, brand, dietaryPreference, priceRange } = productData;
        const terms = [category, brand, dietaryPreference, priceRange]
            .filter(Boolean)
            .join(' ');

        try {
            const apiUrl = `http://localhost:5000/api/products/query`;
            const res = await fetch(apiUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    category,
                    brand,
                    dietaryPreference,
                    priceRange,
                    terms
                })
            });
            const data = await res.json();
            console.log(data.products);


            if (data.products && data.products.length > 0) {
                setAllResults(data.products);
                setResults(data.products.slice(0, 6));
            } else {
                setError("No products found.");
            }
        } catch (err) {
            console.error(err);
            setError("Failed to fetch product data.");
        } finally {
            setLoading(false);
        }
    };

    const loadMore = () => {
        const newCount = visibleCount + 6;
        setVisibleCount(newCount);
        setResults(allResults.slice(0, newCount));
    };

    const showLess = () => {
        setVisibleCount(6);
        setResults(allResults.slice(0, 6));
    };

    const handleViewDetails = (product) => {
        if (product.code) {
            navigate(`/product/${product.code}`);
        } else {
            alert("Product details not available");
        }
    };

    return (
        <div className="enter-manually-page">
            <button className="back-button" onClick={() => navigate("/")}>
                 ← Back
               </button>
            <h2>Find Products Manually</h2>
            <form onSubmit={handleSubmit} className="manual-form">
                <label>Category:</label>
                <select
                    name="category"
                    value={productData.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">-- Select Category --</option>
                    <option value="foods">Foods</option>
                    <option value="beverages">Drinks</option>
                    <option value="snacks">Snacks</option>
                    <option value="breakfasts">Breakfasts</option>
                    <option value="desserts">Desserts</option>
                    <option value="meals">Prepared Meals</option>
                    <option value="baby-foods">Baby Foods</option>
                    <option value="oils">Oils</option>
                    <option value="fruits">Fruits</option>
                    <option value="vegetables">Vegetables</option>
                </select>

                <input
                    type="text"
                    name="brand"
                    placeholder="Brand (optional)"
                    value={productData.brand}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="dietaryPreference"
                    placeholder="Dietary Preference (optional)"
                    value={productData.dietaryPreference}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="priceRange"
                    placeholder="Price Range (e.g. 10-20)"
                    value={productData.priceRange}
                    onChange={handleChange}
                />

                <button type="submit">Search</button>
            </form>

            {loading && <LoadingSpinner />}
            {error && <p className="error">{error}</p>}

            {results.length > 0 && (
                <div className="results">
                    <h3>Results</h3>
                    {results.map((product, index) => (
                        <div key={index} className="product-card">
                            <h4>{product.product_name || product.name || "Unnamed Product"}</h4>
                            <p><strong>Brand:</strong> {product.brands || product.brand || "N/A"}</p>
                            <p><strong>Ingredients:</strong> {product.ingredients_text || product.ingredients || "Not listed"}</p>
                            <button className="view-details-button" onClick={() => handleViewDetails(product)}>
                                View Details
                            </button>
                        </div>
                    ))}

                    <div className="button-container">
                        {visibleCount < allResults.length && (
                            <button className="load-more-button" onClick={loadMore}>Load More</button>
                        )}
                        {visibleCount > 6 && (
                            <button className="show-less-button" onClick={showLess}>Show Less</button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default EnterManuallyPage;
