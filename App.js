import React from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import StartPage from "./pages/StartPage.js";
import MainPage from "./pages/MainPage.js";
import EnterManuallyPage from "./pages/EnterManuallyPage.js";
import SignInPage from "./pages/SignInPage.js";
import HelpPage from "./pages/HelpPage.js";
import AboutPage from "./pages/AboutPage.js";
import ProductDetailsPage from "./pages/ProductDetailsPage.js";
import BarcodeScanner from "./components/BarcodeScanner.js";
import UserDashboard from "./pages/UserDashboard";
import ComparePage from "./pages/ComparePage";
import CartPage from './pages/CartPage';
import CheckoutPage from "./pages/CheckoutPage";
import SavedFavouritesPage from "./pages/SavedFavouritesPage";
import './responsive.css';

function App() {
    return (
        <CartProvider>
            <Routes>
                <Route path="/" element={<StartPage />} />
                <Route path="/main" element={<MainPage />} />
                <Route path="/enter-manually" element={<EnterManuallyPage />} />
                <Route path="/signin" element={<SignInPage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/product/:code" element={<ProductDetailsPage />} />
                <Route path="/scanner" element={<BarcodeScanner />} />
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/favorites" element={<SavedFavouritesPage />} />
            </Routes>
        </CartProvider>
    );
}

export default App;
