import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from '../components/PrivateRoute';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Otp from '../pages/auth/Otp';

import ProducteurDashboard from '../pages/producteur/Dashboard';
import PublishProduct from '../pages/producteur/PublishProduct';

import ConsommateurDashboard from '../pages/consommateur/Dashboard';
import ProductList from '../pages/consommateur/ProductList';
import ProductDetails from '../pages/consommateur/ProductDetails';
import OrderHistory from '../pages/consommateur/OrderHistory';

import GrossisteDashboard from '../pages/grossiste/Dashboard';
import GrossisteOrderHistory from '../pages/grossiste/OrderHistory';

import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';

import Home from '../pages/Home';

export default function AppRoutes() {
    const isAuthenticated = false; // Remplacez par votre logique d'authentification

    return (
        <Routes>
            {/* Route par défaut vers la page d'accueil */}
            <Route path="/" element={<Home />} />

            {/* Routes publiques */}
            <Route path="/home" element={<Home />} />
            <Route path="/produits" element={<ProductList />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/otp" element={<Otp />} />

            {/* Redirection vers login si l'utilisateur clique sur un produit sans être connecté */}
            <Route path="/produits/:id" element={
                isAuthenticated ? <ProductDetails /> : <Navigate to="/login" />
            } />

            {/* Producteur */}
            <Route path="/producteur" element={
                <PrivateRoute roles={['producteur']}>
                    <ProducteurDashboard />
                </PrivateRoute>
            } />
            <Route path="/producteur/publier" element={
                <PrivateRoute roles={['producteur']}>
                    <PublishProduct />
                </PrivateRoute>
            } />

            {/* Consommateur */}
            <Route path="/consommateur" element={
                <PrivateRoute roles={['consommateur']}>
                    <ConsommateurDashboard />
                </PrivateRoute>
            } />
            <Route path="/mes-commandes" element={
                <PrivateRoute roles={['consommateur']}>
                    <OrderHistory />
                </PrivateRoute>
            } />

            {/* Grossiste */}
            <Route path="/grossiste" element={
                <PrivateRoute roles={['grossiste']}>
                    <GrossisteDashboard />
                </PrivateRoute>
            } />
            <Route path="/grossiste/commandes" element={
                <PrivateRoute roles={['grossiste']}>
                    <GrossisteOrderHistory />
                </PrivateRoute>
            } />

            {/* Profil */}
            <Route path="/profil" element={
                <PrivateRoute roles={['producteur', 'consommateur', 'grossiste']}>
                    <Profile />
                </PrivateRoute>
            } />

            {/* Page 404 */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}