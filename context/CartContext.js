import React, { createContext, useContext, useState } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);

    const addToCart = (product) => {
        setCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.code === product.code);

            if (existingItem) {
                return prevCart.map((item) =>
                    item.code === product.code
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                const price = typeof product.price === "number"
                    ? product.price
                    : parseFloat(product.price) || (Math.random() * 5 + 1).toFixed(2); // fallback random price

                return [
                    ...prevCart,
                    {
                        ...product,
                        price: parseFloat(price),
                        quantity: 1,
                    },
                ];
            }
        });
    };

    const removeFromCart = (productCode) => {
        setCart((prevCart) => prevCart.filter((item) => item.code !== productCode));
    };

    const clearCart = () => {
        setCart([]);
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
