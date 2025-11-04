import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./ComparePage.css";

const ComparePage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    // links to the URL's search params
    const primaryCode = searchParams.get("primary");
    const compareCode = searchParams.get("compare");

    const [productA, setProductA] = useState(null);
    const [productB, setProductB] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // uses promise.all to fetch both products in parallel from the backend
                const [resA, resB] = await Promise.all([
                    fetch(`http://localhost:5000/api/products/${primaryCode}`),
                    fetch(`http://localhost:5000/api/products/${compareCode}`)
                ]);

                if (!resA.ok || !resB.ok) {
                    throw new Error(
                        `Lookup failed: A(${resA.status}), B(${resB.status})`
                    );
                }

                const { product: a } = await resA.json();
                const { product: b } = await resB.json();

                setProductA(a);
                setProductB(b);
            } catch (err) {
                console.error("❌ Comparison fetch failed:", err);
            } finally {
                setLoading(false);
            }
        };

        if (primaryCode && compareCode) {
            fetchProducts();
        }
    }, [primaryCode, compareCode]);


    // Helper to parse ingredients
    const parseIngredients = text => text?.split(',').map(i => i.trim()) || [];
    const compareIngredients = (aText, bText) => {
        const aList = parseIngredients(aText);
        const bList = parseIngredients(bText);
        return {
            common: aList.filter(i => bList.includes(i)),
            onlyInA: aList.filter(i => !bList.includes(i)),
            onlyInB: bList.filter(i => !aList.includes(i))
        };
    };
// renders multiple comparison views - text table, visual bar charts and ingredient lists
    const extractNutrition = product => ({
        calories: product.nutriments?.['energy-kcal_100g']
            ? `${product.nutriments['energy-kcal_100g']} kcal`
            : 'N/A',
        protein: product.nutriments?.['protein_100g']
            ? `${product.nutriments['protein_100g']}g`
            : 'N/A',
        carbs: product.nutriments?.['carbohydrates_100g']
            ? `${product.nutriments['carbohydrates_100g']}g`
            : 'N/A',
        fat: product.nutriments?.['fat_100g']
            ? `${product.nutriments['fat_100g']}g`
            : 'N/A',
        sugar: product.nutriments?.['sugars_100g']
            ? `${product.nutriments['sugars_100g']}g`
            : 'N/A',
        salt: product.nutriments?.['salt_100g']
            ? `${product.nutriments['salt_100g']}g`
            : 'N/A'
    });

// handling loading and error states
    if (loading) return (
        <div className="loading-screen"><div className="spinner"/><p>Loading comparison...</p></div>
    );

    if (!productA || !productB) return (
        <div className="loading-screen">
            <p>❌ One or both products could not be found.</p>
            <button onClick={() => navigate("/main")}>← Back to Main</button>
        </div>
    );

    const nutritionA = extractNutrition(productA);
    const nutritionB = extractNutrition(productB);
    const ingredientComparison = compareIngredients(productA.ingredients_text, productB.ingredients_text);

    return (
        <div className="compare-container">
            <h2 className="compare-title">Product Comparison</h2>

            {/* Basic Product Info */}
            <div className="compare-grid">
                {[productA, productB].map((product, idx) => (
                    <div key={idx} className="compare-card">
                        <h3>{product.product_name || "Unknown"}</h3>
                        <img src={product.image_url} alt={product.product_name} className="compare-image" />
                        <p><strong>Brand:</strong> {product.brands || "N/A"}</p>
                        <p><strong>Nutrition Grade:</strong> {product.nutrition_grades_tags?.[0]?.toUpperCase() || "N/A"}</p>
                    </div>
                ))}
            </div>

            {/* Detailed Nutritional Comparison */}
            <div className="nutrition-comparison">
                <h3>Nutritional Comparison (per 100g)</h3>
                <table className="nutrition-table">
                    <thead>
                    <tr>
                        <th>Nutrient</th>
                        <th>{productA.product_name}</th>
                        <th>{productB.product_name}</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <td data-label="Nutrient">Calories</td>
                        <td data-label={productA.product_name}>{nutritionA.calories}</td>
                        <td data-label={productB.product_name}>{nutritionB.calories}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Protein</td>
                        <td data-label={productA.product_name}>{nutritionA.protein}</td>
                        <td data-label={productB.product_name}>{nutritionB.protein}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Carbohydrates</td>
                        <td data-label={productA.product_name}>{nutritionA.carbs}</td>
                        <td data-label={productB.product_name}>{nutritionB.carbs}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Fat</td>
                        <td data-label={productA.product_name}>{nutritionA.fat}</td>
                        <td data-label={productB.product_name}>{nutritionB.fat}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Saturated Fat</td>
                        <td data-label={productA.product_name}>{nutritionA.saturatedFat}</td>
                        <td data-label={productB.product_name}>{nutritionB.saturatedFat}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Fiber</td>
                        <td data-label={productA.product_name}>{nutritionA.fiber}</td>
                        <td data-label={productB.product_name}>{nutritionB.fiber}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Sugar</td>
                        <td data-label={productA.product_name}>{nutritionA.sugar}</td>
                        <td data-label={productB.product_name}>{nutritionB.sugar}</td>
                    </tr>
                    <tr>
                        <td data-label="Nutrient">Salt</td>
                        <td data-label={productA.product_name}>{nutritionA.salt}</td>
                        <td data-label={productB.product_name}>{nutritionB.salt}</td>
                    </tr>
                    </tbody>
                </table>
            </div>


            {/* Visual Nutrition Comparison */}
            <div className="nutrition-charts">
                <h3>Visual Comparison</h3>
                <div className="chart-container">
                    {Object.entries({
                        'Protein': {
                            a: parseFloat(productA.nutriments?.['protein_100g']) || 0,
                            b: parseFloat(productB.nutriments?.['protein_100g']) || 0,
                            icon: '🥩',
                            better: 'higher'
                        },
                        'Carbs': {
                            a: parseFloat(productA.nutriments?.['carbohydrates_100g']) || 0,
                            b: parseFloat(productB.nutriments?.['carbohydrates_100g']) || 0,
                            icon: '🌾',
                            better: 'lower'
                        },
                        'Fat': {
                            a: parseFloat(productA.nutriments?.['fat_100g']) || 0,
                            b: parseFloat(productB.nutriments?.['fat_100g']) || 0,
                            icon: '🥑',
                            better: 'lower'
                        },
                        'Sugar': {
                            a: parseFloat(productA.nutriments?.['sugars_100g']) || 0,
                            b: parseFloat(productB.nutriments?.['sugars_100g']) || 0,
                            icon: '🍯',
                            better: 'lower'
                        }
                    }).map(([nutrient, values]) => {
                        const max = Math.max(values.a, values.b);
                        const percentageDiff = values.a && values.b ?
                            Math.round(((values.a - values.b) / values.b) * 100) : 0;

                        // Determine which product is better for this nutrient
                        let betterProduct = null;
                        if (values.better === 'higher') {
                            betterProduct = values.a > values.b ? 'A' : 'B';
                        } else if (values.better === 'lower') {
                            betterProduct = values.a < values.b ? 'A' : 'B';
                        }

                        return (
                            <div key={nutrient} className="chart-row">
                                <div className="chart-label">
                                    <span className="nutrient-icon">{values.icon}</span> {nutrient}
                                </div>
                                <div className="chart-bars">
                                    <div className="chart-bar-container">
                                        <div
                                            className={`chart-bar product-a ${betterProduct === 'A' ? 'better' : betterProduct === 'B' ? 'worse' : ''}`}
                                            style={{ width: `${(values.a / max) * 100}%` }}
                                        >
                                            <span className="bar-value">{values.a.toFixed(1)}g</span>
                                        </div>
                                    </div>
                                    <div className="chart-bar-container">
                                        <div
                                            className={`chart-bar product-b ${betterProduct === 'B' ? 'better' : betterProduct === 'A' ? 'worse' : ''}`}
                                            style={{ width: `${(values.b / max) * 100}%` }}
                                        >
                                            <span className="bar-value">{values.b.toFixed(1)}g</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="chart-difference">
                                    {percentageDiff !== 0 && (
                                        <span className={`difference ${percentageDiff > 0 ? 'positive' : 'negative'}`}>
                                            {percentageDiff > 0 ? '+' : ''}{percentageDiff}%
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="chart-legend">
                    <div className="legend-item">
                        <div className="legend-color better"></div>
                        <span>Better value</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-color worse"></div>
                        <span>Worse value</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-color neutral"></div>
                        <span>Equal value</span>
                    </div>
                </div>
            </div>

            {/* Ingredient Comparison */}
            <div className="ingredient-comparison">
                <h3>Ingredient Comparison</h3>
                <div className="ingredient-grid">
                    <div className="ingredient-column">
                        <h4>{productA.product_name}</h4>
                        <div className="ingredient-list">
                            {parseIngredients(productA.ingredients_text).map((ingredient, idx) => {
                                const isCommon = ingredientComparison.common.includes(ingredient);
                                return (
                                    <div
                                        key={idx}
                                        className={`ingredient-item ${isCommon ? 'common' : 'unique'}`}
                                    >
                                        {ingredient}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="ingredient-column">
                        <h4>{productB.product_name}</h4>
                        <div className="ingredient-list">
                            {parseIngredients(productB.ingredients_text).map((ingredient, idx) => {
                                const isCommon = ingredientComparison.common.includes(ingredient);
                                return (
                                    <div
                                        key={idx}
                                        className={`ingredient-item ${isCommon ? 'common' : 'unique'}`}
                                    >
                                        {ingredient}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="ingredient-summary">
                    <p><strong>Common Ingredients:</strong> {ingredientComparison.common.length}</p>
                    <p><strong>Unique to {productA.product_name}:</strong> {ingredientComparison.onlyInA.length}</p>
                    <p><strong>Unique to {productB.product_name}:</strong> {ingredientComparison.onlyInB.length}</p>
                </div>
            </div>

            <button className="back-button" onClick={() => navigate("/main")}>← Back to Main</button>
        </div>
    );
};

export default ComparePage;
