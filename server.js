const express = require("express");
const cors = require("cors");
const app = express();
const products = require("./data/products.json");
const mysql = require("mysql2/promise");
const mongoose = require("mongoose");
const natural = require("natural");
const dotenv = require("dotenv");
const axios = require('axios');
const { raw } = require("mysql2");

dotenv.config();
//Allows React app to call this API.
app.use(cors());
app.use(express.json());

// Create a connection pool using mysql2/promise.
const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "FreddyFazbear2001@",
    database: "product_app_db",
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

mongoose.connect("mongodb://localhost:27017/openfoodsfacts")
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// Define a product schema and model (using a loose schema)
const productSchema = new mongoose.Schema({}, { strict: false });
const Product = mongoose.model("Product", productSchema, "products");

// Sign-in route
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.query("SELECT id, name, email FROM users WHERE email = ? AND password = ?", [email, password]);
        if (rows.length === 0) {
            return res.status(401).json({ error: "Invalid email or password" });
        }
        const user = rows[0];
        res.status(200).json({
            message: "Login successful",
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (err) {
        console.error("❌ Login error:", err);
        res.status(500).json({ error: "Login failed" });
    }
});

// applying favourite products to save in user dashboard
app.post("/api/favorites", async (req, res) => {
    console.log("🔔 POST /api/favorites", req.body);
    const { userId, productCode } = req.body;
    try {
        await db.query(
            "INSERT INTO favorites (user_id, product_code) VALUES (?, ?)",
            [userId, productCode]
        );
        return res.json({ success: true });
    } catch (err) {
        console.error("Error saving favorite:", err);
        return res.status(500).json({ success: false });
    }
});


// Query products endpoint (example with optional filters)
app.post("/api/products/query", async (req, res) => {
    const { category, brand, dietaryPreference, priceRange, query } = req.body;
    let conditions = [];

    if (query) {
        conditions.push({ product_name: { $regex: query, $options: "i" } });
    }
    if (category) {
        conditions.push({
            $or: [
                { category: { $regex: category, $options: "i" } },
                { categories: { $regex: category, $options: "i" } },
                { categories_tags: { $regex: category, $options: "i" } },
                { main_category: { $regex: category, $options: "i" } }
            ]
        });
    }
    if (brand) {
        conditions.push({ brands: { $regex: brand, $options: "i" } });
    }
    if (dietaryPreference) {
        conditions.push({
            $or: [
                { labels: { $regex: dietaryPreference, $options: "i" } },
                { labels_tags: { $regex: dietaryPreference, $options: "i" } }
            ]
        });
    }
    if (priceRange) {
        const parts = priceRange.split("-").map(Number);
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            conditions.push({
                "price.$round": { $elemMatch: { $gte: parts[0], $lte: parts[1] } }
            });
        }
    }
    const mongoQuery = conditions.length > 0 ? { $and: conditions } : {};

    console.log("Querying with mongoQuery:", JSON.stringify(mongoQuery, null, 2));

    try {
        const products = await Product.find(mongoQuery).limit(100000)
        res.json({ products });
    } catch (err) {
        console.error("Error querying products:", err);
        res.status(500).json({ error: "Failed to query products" });
    }
});

// fetching products from MongoDB or Open Food Facts API
app.get("/api/products", async (req, res) => {
    try {

        const limit = parseInt(req.query.limit) || 3000;
        const prods = await Product.find().limit(limit);
        return res.json({ products: prods });
    } catch (err) {
        console.error("❌ Error fetching products:", err);
        return res.status(500).json({ error: "Failed to fetch products" });
    }
});

// Retrieve favorites (IDs only)
app.get("/api/favorites/:userId", async (req, res) => {
    const { userId } = req.params;
    try {
        const [rows] = await db.query("SELECT product_code FROM favorites WHERE user_id = ?", [userId]);
        res.json({ favorites: rows.map(r => r.product_code) });
    } catch (err) {
        console.error("❌ Error loading favorites:", err);
        res.status(500).json({ favorites: [] });
    }
});

// Retrieve favorites details (from MongoDB)
app.get("/api/favorites/details/:userId", async (req, res) => {
    const { userId } = req.params;
    try {
        const [codesResult] = await db.query("SELECT product_code FROM favorites WHERE user_id = ?", [userId]);
        const productCodes = codesResult.map(r => r.product_code);
        const products = await Product.find({ code: { $in: productCodes } });
        res.json({ favorites: products });
    } catch (err) {
        console.error("❌ Error fetching favorites:", err);
        res.status(500).json({ favorites: [] });
    }
});

app.delete("/api/favorites", async (req, res) => {
    const { userId, productCode } = req.body;
    try {
        await db.query(
            "DELETE FROM favorites WHERE user_id = ? AND product_code = ?",
            [userId, productCode]
        );
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});


// Proxy endpoint for Open Food Facts (if needed)
app.get("/api/off-proxy", async (req, res) => {
    const { category } = req.query;
    try {
        const fetch = (await import('node-fetch')).default;
        const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${category}&search_tag=categories&json=true&page_size=10`;
        const response = await fetch(url);
        const data = await response.json();
        res.json(data);
    } catch (err) {
        console.error("❌ Proxy error:", err);
        res.status(500).json({ error: "Failed to fetch from Open Food Facts" });
    }
});

// Product details endpoint
app.get("/api/products/:code", async (req, res) => {
    const { code } = req.params;
    try {
        // 1) Try your local Mongo collection
        let product = await Product.findOne({ code }).lean();
        if (!product) {
            // 2) If not in Mongo, fetch from OpenFoodFacts directly
            const offRes = await axios.get(
                `https://world.openfoodfacts.org/api/v0/product/${code}.json`
            );
            if (offRes.data.status === 1) {
                product = offRes.data.product;
            }
        }
        console.log("Looking up code", code, "in Mongo:", !!product);

        // 3) Handle still-not-found
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        // 4) Return in the shape your frontend expects
        return res.json({ product });
    } catch (err) {
        console.error("Error in GET /api/products/:code", err);
        return res.status(500).json({ error: "Server error" });
    }

});


// Recommendation endpoints (smart and alternatives)
app.get("/api/smart-recommend/:code", async (req, res) => {
    try {
        const { code } = req.params;
        console.log(`Fetching recommendations for product code: ${code}`);
        const currentProduct = await Product.findOne({ code });
        if (!currentProduct) {
            console.error(`Product with code ${code} not found`);
            return res.status(404).json({ error: "Product not found in DB" });
        }
        const mlResponse = await axios.get(`http://localhost:5001/recommend?code=${code}`);
        console.log("ML API raw response:", mlResponse.data);
        let recommendedCodesData = mlResponse.data;
        if (!recommendedCodesData.recommendations) {
            console.warn("No recommendations property in the ML API response.");
            return res.status(500).json({ error: "ML API did not return valid recommendations" });
        }
        const recommendedProducts = await Product.find({
            code: { $in: recommendedCodesData.recommendations.map(item => item.code) }
        });
        res.json({
            product: currentProduct,
            recommendations: recommendedProducts
        });
    } catch (error) {
        console.error("Error in smart-recommend endpoint:", error.message);
        res.status(500).json({ error: "Failed to fetch recommendations" });
    }
});

app.get("/api/alternatives/:code", async (req, res) => {
    try {
        const { code } = req.params;
        const product = await Product.findOne({ code });
        if (!product) {
            console.error("Product not found in alternatives endpoint:", code);
            return res.status(404).json({ error: "Product not found" });
        }
        const category = product.categories_tags && product.categories_tags[0];
        const brand = product.brands ? product.brands.split(",")[0].trim() : null;
        const alternatives = await Product.find({
            code: { $ne: code },
            categories_tags: category ? { $in: [category] } : { $exists: true },
            brands: brand ? { $regex: brand, $options: "i" } : { $exists: true },
            image_url: { $exists: true, $ne: "" },
            product_name: { $exists: true, $ne: "" }
        }).limit(6);
        res.json({ alternatives });
    } catch (err) {
        console.error("Error in alternatives endpoint:", err.message);
        res.status(500).json({ error: "Server error" });
    }
});



app.listen(5000, () => {
    console.log("backend running at http://localhost:5000");
});
