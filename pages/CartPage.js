import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./CartPage.css";

// declares the CartPage functional component
const CartPage = () => {

    //Destructures the array of items currently in the cart and the function to
    //remove an item by its code identifier
    const { cart, removeFromCart } = useCart();
    const navigate = useNavigate();

// I applied Array.prototype.reduce to help sum up all item prices
    // it guards against non-numeric price fields by checking the type of variable
    const totalPrice = cart.reduce(
        (total, item) => total + (typeof item.price === "number" ? item.price : 0),
        0
    );
// I wrapped everything in a top-level container
    // applied headings, paragraphs/lists for content
    // mapped over arrays to render lists
    // buttons to help drive navigation or actions
    return (
        <div className="cart-container">
            <h1 className="cart-title">🛒 Your Cart</h1>

            {cart.length === 0 ? (
                <p className="empty-message">Your cart is empty.</p>
            ) : (
                <>
                    <div className="cart-items">
                        {cart.map((item, index) => (
                            <div key={index} className="cart-item">
                                <img src={item.image} alt={item.name} className="cart-image" />
                                <div className="cart-info">
                                    <h3>{item.name}</h3>
                                    <p>Brand: {item.brand}</p>
                                    <p>Price: £{item.price?.toFixed(2)}</p>
                                </div>
                                <button onClick={() => removeFromCart(item.code)}>Remove</button>
                            </div>
                        ))}
                    </div>

                    <div className="total-container">
                        <h2>Total: £{totalPrice.toFixed(2)}</h2>
                        <button className="checkout-button" onClick={() => navigate("/checkout")}>
                            Proceed to Checkout
                        </button>
                        <button className="back-button" onClick={() => navigate("/main")}>
                            ← Back to Products
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default CartPage;
