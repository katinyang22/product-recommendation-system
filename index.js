import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.js";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import { CartProvider } from "./context/CartContext";
import './responsive.css';
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <CartProvider>
    <BrowserRouter>
        <App />
    </BrowserRouter>
    </CartProvider>
);
//if ("serviceWorker" in navigator) {
   // window.addEventListener("load", () => {
     //   navigator.serviceWorker.register("/sw.js")
       //     .then(() => console.log("SW registered"))
         //   .catch(err => console.error("SW registration failed:", err));
   // });
//}

