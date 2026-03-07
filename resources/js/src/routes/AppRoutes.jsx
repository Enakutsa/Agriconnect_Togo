import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from '../components/PrivateRoute';
import { useAuth } from '../hooks/useAuth';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Otp from '../pages/auth/Otp';
import ProducteurDashboard from '../pages/producteur/Dashboard';
import PublishProduct from '../pages/producteur/PublishProduct';
import EditProduct from '../pages/producteur/EditProduct';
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
    const { user } = useAuth();
    return (
        <Routes>
            <Route path="/"     element={<Home />} />
            <Route path="/home" element={<Home />} />

            {/* Auth */}
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/otp"      element={<Otp />} />

            {/* Produits publics */}
            <Route path="/produits" element={<ProductList />} />
            <Route path="/produits/:id" element={
                user ? <ProductDetails /> : <Navigate to="/login" replace />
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
            {/* ✅ Route modifier produit */}
            <Route path="/producteur/produit/:id/modifier" element={
                <PrivateRoute roles={['producteur']}>
                    <EditProduct />
                </PrivateRoute>
            } />

            {/* Consommateur */}
            <Route path="/consommateur" element={
                <PrivateRoute roles={['consommateur']}>
                    <ConsommateurDashboard />
                </PrivateRoute>
            } />
            <Route path="/mes-commandes" element={
                <PrivateRoute roles={['consommateur', 'grossiste']}>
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

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}