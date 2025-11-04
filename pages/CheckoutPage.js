import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./CheckoutPage.css";

// const cart to help show the array of items in the cart and a function to
// empty the cart on successful order

// local states to track whether the order has been placed, whether we are on
// delivery info step or payment details step and objects holding all form inputs

const CheckoutPage = () => {
    const { cart, clearCart } = useCart();
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [paymentStep, setPaymentStep] = useState(1);
    const [formData, setFormData] = useState({
        fullName: "",
        address: "",
        postcode: "",
        email: "",
        cardNumber: "",
        expiryDate: "",
        cvv: "",
        cardName: ""
    });
    const navigate = useNavigate();
// summing up price to the quantity of item to show an order total
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
//
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        // Format card number with spaces for every 4 digits
        if (name === "cardNumber") {
            formattedValue = value.replace(/\s/g, "").match(/.{1,4}/g)?.join(" ") || "";
        }
        // Format expiry date
        else if (name === "expiryDate") {
            formattedValue = value
                .replace(/\D/g, "")
                .replace(/^([0-9]{2})/, "$1/")
                .substr(0, 5);
        }

        setFormData(prev => ({
            ...prev,
            [name]: formattedValue
        }));
    };
// checking to make sure the card number is 16 digits, expiry date follows month
    // and year and cvv is 3 to 4 digits
    const validateForm = () => {
        // Basic validation
        if (!formData.cardNumber.replace(/\s/g, "").match(/^\d{16}$/)) {
            alert("Please enter a valid 16-digit card number");
            return false;
        }
        if (!formData.expiryDate.match(/^(0[1-9]|1[0-2])\/([0-9]{2})$/)) {
            alert("Please enter a valid expiry date (MM/YY)");
            return false;
        }
        if (!formData.cvv.match(/^\d{3,4}$/)) {
            alert("Please enter a valid CVV");
            return false;
        }
        return true;
    };

    const handlePaymentSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            // Simulate payment processing
            setOrderPlaced(true);
            clearCart();
        }
    };

    const handleDeliverySubmit = (e) => {
        e.preventDefault();
        setPaymentStep(2);
    };

    const handleBackToDelivery = () => {
        setPaymentStep(1);
    };

    if (orderPlaced) {
        return (
            <div className="checkout-success card">
                <h2>✅ Order Placed Successfully!</h2>
                <p>Thank you for shopping with us.</p>
                <p>Order confirmation has been sent to {formData.email}</p>
                <button onClick={() => navigate("/main")}>Back to Products</button>
            </div>
        );
    }

    return (
        <div className="checkout-container">
            <h1 className="checkout-title">Checkout</h1>
            <div className="checkout-grid">
                <div className="order-summary card">
                    <h2>🛒 Order Summary</h2>
                    {cart.map((item, index) => (
                        <div key={index} className="checkout-item">
                            <img src={item.image} alt={item.name} />
                            <div className="item-details">
                                <p className="item-name">{item.name}</p>
                                <p>Qty: {item.quantity}</p>
                                <p>Price: £{item.price.toFixed(2)}</p>
                            </div>
                        </div>
                    ))}
                    <h3>Total: £{total.toFixed(2)}</h3>
                </div>

                {paymentStep === 1 ? (
                    <form className="checkout-form card" onSubmit={handleDeliverySubmit}>
                        <h2>📦 Delivery Info</h2>
                        <input
                            type="text"
                            name="fullName"
                            placeholder="Full Name"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            required
                        />
                        <input
                            type="text"
                            name="address"
                            placeholder="Address"
                            value={formData.address}
                            onChange={handleInputChange}
                            required
                        />
                        <input
                            type="text"
                            name="postcode"
                            placeholder="Postcode"
                            value={formData.postcode}
                            onChange={handleInputChange}
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                        />
                        <button type="submit">Continue to Payment</button>
                    </form>
                ) : (
                    <form className="checkout-form card" onSubmit={handlePaymentSubmit}>
                        <h2>💳 Payment Details</h2>
                        <input
                            type="text"
                            name="cardName"
                            placeholder="Name on Card"
                            value={formData.cardName}
                            onChange={handleInputChange}
                            required
                        />
                        <input
                            type="text"
                            name="cardNumber"
                            placeholder="Card Number"
                            value={formData.cardNumber}
                            onChange={handleInputChange}
                            maxLength="19"
                            required
                        />
                        <div className="card-details-row">
                            <input
                                type="text"
                                name="expiryDate"
                                placeholder="MM/YY"
                                value={formData.expiryDate}
                                onChange={handleInputChange}
                                maxLength="5"
                                required
                            />
                            <input
                                type="text"
                                name="cvv"
                                placeholder="CVV"
                                value={formData.cvv}
                                onChange={handleInputChange}
                                maxLength="4"
                                required
                            />
                        </div>
                        <button type="submit">Pay £{total.toFixed(2)}</button>
                        <button 
                            type="button" 
                            className="back-button" 
                            onClick={handleBackToDelivery}
                        >
                            ← Back to Delivery
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default CheckoutPage;
