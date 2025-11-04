import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ProductDetailsPage.css";

const ProductDetailsPage = () => {
    const { code } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('details');
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
    const [alternatives, setAlternatives] = useState([]);

    useEffect(() => {
        const fetchProductAndRecs = async () => {
            try {
                // Fetch the main product details from your backend
                const res = await fetch(`http://localhost:5000/api/products/${code}`);
                const data = await res.json();

                if (!data.product) {
                    setLoading(false);
                    console.error("No product found for code:", code);
                    return;
                }

                // Normalize the product data structure
                const fetchedProduct = data.product;
                const normalizedProduct = {
                    ...fetchedProduct,
                    product_name: fetchedProduct.product_name || fetchedProduct.name || "Unknown Product",
                    brands: fetchedProduct.brands || fetchedProduct.brand || "Unknown Brand",
                    image_url: fetchedProduct.image_url || fetchedProduct.image || "/fallback.jpg",
                    ingredients_text: fetchedProduct.ingredients_text || fetchedProduct.ingredients || "Not listed",
                    nutriscore_grade: (fetchedProduct.nutriscore_grade || fetchedProduct.grade || "N/A").toUpperCase(),
                };
                setProduct(normalizedProduct);

                // Fetch recommendations from the ML recommendation endpoint
                try {
                    const recRes = await fetch(`http://localhost:5000/api/smart-recommend/${code}`);
                    // Log the raw response to debug potential HTML response
                    const recText = await recRes.text();
                    let recData;
                    try {
                        recData = JSON.parse(recText);
                    } catch (jsonError) {
                        console.error("ML API did not return valid JSON. Response text:", recText);
                        recData = {};
                    }
                    if (!recData.recommendations) {
                        console.warn("No recommendations property in the ML API response.");
                    }
                    // Normalize recommended products, if any
                    const normalizedRecs = (recData.recommendations || []).map(rec => ({
                        ...rec,
                        product_name: rec.product_name || rec.name || "Unknown Product",
                        brands: rec.brands || rec.brand || "Unknown Brand",
                        image_url: rec.image_url || rec.image || "/fallback.jpg",
                    }));
                    setRecommendations(normalizedRecs);
                } catch (recErr) {
                    console.error("Error fetching ML recommendations:", recErr);
                    setRecommendations([]);
                }

                // Fetch alternatives from the backend (if needed)
                try {
                    const altRes = await fetch(`http://localhost:5000/api/alternatives/${code}`);
                    const altText = await altRes.text();
                    let altData;
                    try {
                        altData = JSON.parse(altText);
                    } catch (jsonError) {
                        console.error("Alternatives API did not return valid JSON. Response text:", altText);
                        altData = {};
                    }
                    setAlternatives(altData.alternatives || []);
                } catch (altErr) {
                    console.error("Error fetching alternatives:", altErr);
                    setAlternatives([]);
                }

                setLoading(false);
            } catch (err) {
                console.error("❌ Error loading product data:", err);
                setLoading(false);
            }
        };

        fetchProductAndRecs();
    }, [code]);

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        const review = {
            id: reviews.length + 1,
            user: "Current User",
            rating: newReview.rating,
            comment: newReview.comment,
            date: new Date().toISOString().split('T')[0]
        };
        setReviews([...reviews, review]);
        setNewReview({ rating: 5, comment: "" });
    };

    const getNutrientValue = (nutrient) => {
         if (!product?.nutriments) return "N/A";
         const key   = `${nutrient}_100g`;
         const value = product.nutriments[key];
         return value != null ? `${value}g` : "N/A";
         };

    const getNutrientScore = (nutrient) => {
        if (!product?.nutriments) return null;
        const key   = `${nutrient}_100g`;
        const value = product.nutriments[key];
        if (!value) return null;

        const scores = {
            proteins: { good: 20, bad: 5 },
            carbohydrates: { good: 30, bad: 10 },
            fat: { good: 15, bad: 5 },
            sugars: { good: 5, bad: 15 },
            'saturated-fat': { good: 5, bad: 15 },
            salt: { good: 0.5, bad: 2 }
        };

        if (!scores[nutrient]) return null;
        return value <= scores[nutrient].good ? "good" :
            value >= scores[nutrient].bad ? "bad" : "medium";
    };

    const getImprovementPercentage = (current, alternative) => {
        if (!current || !alternative) return null;
        return Math.round(((current - alternative) / current) * 100);
    };

    // Determine price display.
    // Check if product.price is a number or an object with a $round array.
    const getDisplayedPrice = () => {
        if (!product || !product.price) return "N/A";
        if (typeof product.price === "number") {
            return `£${product.price.toFixed(2)}`;
        }
        // If the price is an object with a $round property (assuming it's an array of numbers)
        if (typeof product.price === "object" && product.price.$round && product.price.$round.length > 0) {
            // Use the first element of the $round array
            const priceNumber = product.price.$round[0];
            if (typeof priceNumber === "number") {
                return `£${priceNumber.toFixed(2)}`;
            }
        }
        return "N/A";
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner"></div>
                <p>Loading product details...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="loading-screen">
                <img
                    src="/assets/giphy-unscreen.gif"
                    alt="No product found"
                    className="no-product-gif"
                />
                <p>❌ Product not found.</p>
                <button onClick={() => navigate("/")}>← Back to Home</button>
            </div>
        );
    }

    return (
        <div className="product-details-page">
            <div className="product-box">
                <h2>{product.product_name}</h2>
                {product.image_url && (
                    <img
                        src={product.image_url}
                        alt={product.product_name}
                        className="product-image"
                    />
                )}

                <div className="product-tabs">
                    <button
                        className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
                        onClick={() => setActiveTab('details')}
                    >
                        Details
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'nutrition' ? 'active' : ''}`}
                        onClick={() => setActiveTab('nutrition')}
                    >
                        Nutrition
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reviews')}
                    >
                        Reviews
                    </button>
                </div>

                <div className="tab-content">
                    {activeTab === 'details' && (
                        <div className="details-content">
                            <p><strong>Brand:</strong> {product.brands || "N/A"}</p>
                            <p><strong>Ingredients:</strong> {product.ingredients_text || "Not available"}</p>
                            <p><strong>Nutrition Grade:</strong> {product.nutriscore_grade || "N/A"}</p>
                            <p><strong>Price:</strong> {getDisplayedPrice()}</p>
                            <p><strong>Labels:</strong> {
                                Array.isArray(product.labels_tags)
                                    ? product.labels_tags.join(", ")
                                    : typeof product.labels_tags === "string"
                                        ? product.labels_tags
                                        : "N/A"
                            }</p>
                            <p><strong>Categories:</strong> {
                                Array.isArray(product.categories_tags)
                                    ? product.categories_tags.join(", ")
                                    : typeof product.categories_tags === "string"
                                        ? product.categories_tags
                                        : "N/A"
                            }</p>
                            {product.allergens_tags && (
                                <div className="allergens-section">
                                    <h4>Allergens</h4>
                                    <p className="allergen-warning">
                                        Contains: {product.allergens_tags.join(", ")}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'nutrition' && (
                        <div className="nutrition-content">
                            <table className="nutrition-table">
                                <thead>
                                <tr>
                                    <th>Nutrient</th>
                                    <th>Amount</th>
                                    <th>Quality</th>
                                </tr>
                                </thead>
                                <tbody>
                                <tr>
                                    <td data-label="Nutrient">Proteins</td>
                                    <td data-label="Amount">{getNutrientValue('proteins')}</td>
                                    <td data-label="Quality" className={getNutrientScore('proteins')}>
                                        {getNutrientScore('proteins')?.toUpperCase() || 'N/A'}
                                    </td>
                                </tr>
                                <tr>
                                    <td data-label="Nutrient">Carbohydrates</td>
                                    <td data-label="Amount">{getNutrientValue('carbohydrates')}</td>
                                    <td data-label="Quality"  className={getNutrientScore('carbohydrates')}>
                                        {getNutrientScore('carbohydrates')?.toUpperCase() || 'N/A'}
                                    </td>
                                </tr>
                                <tr>
                                    <td data-label="Nutrient">Fat</td>
                                    <td data-label="Amount">{getNutrientValue('fat')}</td>
                                    <td data-label="Quality" className={getNutrientScore('fat')}>
                                        {getNutrientScore('fat')?.toUpperCase() || 'N/A'}
                                    </td>
                                </tr>
                                <tr>
                                    <td data-label="Nutrient">Sugars</td>
                                    <td data-label="Amount">{getNutrientValue('sugars')}</td>
                                    <td data-label="Quality"  className={getNutrientScore('sugars')}>
                                        {getNutrientScore('sugars')?.toUpperCase() || 'N/A'}
                                    </td>
                                </tr>
                                <tr>
                                    <td data-label="Nutrient">Saturated Fat</td>
                                    <td data-label="Amount">{getNutrientValue('saturated-fat')}</td>
                                    <td data-label="Quality" className={getNutrientScore('saturated-fat')}>
                                        {getNutrientScore('saturated-fat')?.toUpperCase() || 'N/A'}
                                    </td>
                                </tr>
                                <tr>
                                    <td data-label="Nutrient">Salt</td>
                                    <td data-label="Amount">{getNutrientValue('salt')}</td>
                                    <td data-label="Quality" className={getNutrientScore('salt')}>
                                        {getNutrientScore('salt')?.toUpperCase() || 'N/A'}
                                    </td>
                                </tr>
                                </tbody>
                                <caption>Nutritional information per 100g</caption>
                            </table>
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="reviews-content">
                            <div className="reviews-list">
                                {reviews.map(review => (
                                    <div key={review.id} className="review-card">
                                        <div className="review-header">
                                            <span className="review-user">{review.user}</span>
                                            <span className="review-date">{review.date}</span>
                                        </div>
                                        <div className="review-rating">
                                            {'★'.repeat(review.rating)}
                                            {'☆'.repeat(5 - review.rating)}
                                        </div>
                                        <p className="review-comment">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                            <form onSubmit={handleReviewSubmit} className="review-form">
                                <h4>Write a Review</h4>
                                <div className="rating-input">
                                    <label>Rating:</label>
                                    <select
                                        value={newReview.rating}
                                        onChange={(e) =>
                                            setNewReview({ ...newReview, rating: Number(e.target.value) })
                                        }
                                    >
                                        {[5, 4, 3, 2, 1].map(num => (
                                            <option key={num} value={num}>
                                                {num} stars
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="comment-input">
                                    <label>Comment:</label>
                                    <textarea
                                        value={newReview.comment}
                                        onChange={(e) =>
                                            setNewReview({ ...newReview, comment: e.target.value })
                                        }
                                        placeholder="Share your experience with this product..."
                                        required
                                    />
                                </div>
                                <button type="submit" className="submit-review-btn">
                                    Submit Review
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            <button onClick={() => navigate(-1)} className="back-button">
                ← Back
            </button>

            {/* ML Recommendations Section */}
            {recommendations.length > 0 && (
                <div className="recommendation-section">
                    <h3 className="recommendation-title">Similar Products</h3>
                    <div className="recommendation-grid">
                        {recommendations.map((rec) => (
                            <div
                                key={rec.code}
                                className="recommendation-card"
                                onClick={() => navigate(`/product/${rec.code}`)}
                                style={{ cursor: "pointer" }}
                            >
                                {rec.image_url ? (
                                    <img
                                        src={rec.image_url}
                                        alt={rec.product_name}
                                        className="rec-image"
                                    />
                                ) : (
                                    <div className="no-image">No Image</div>
                                )}
                                <h4>{rec.product_name}</h4>
                                <p>
                                    <strong>Brand:</strong> {rec.brands}
                                </p>
                                <button
                                    className="compare-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/compare?primary=${code}&compare=${rec.code}`);
                                    }}
                                >
                                    Compare
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetailsPage;