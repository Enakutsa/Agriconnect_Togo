import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import PrivateRoute          from '../components/PrivateRoute';
import { useAuth }           from '../hooks/useAuth';

import Home                      from '../pages/Home';
import Login                     from '../pages/auth/Login';
import Register                  from '../pages/auth/Register';
import Otp                       from '../pages/auth/Otp';
import ForgotPassword            from '../pages/auth/ForgotPassword';
import ResetPassword             from '../pages/auth/ResetPassword';
import PolitiqueConfidentialite  from '../pages/PolitiqueConfidentialite';
import ConditionsUtilisation     from '../pages/ConditionsUtilisation';

import ProducteurDashboard   from '../pages/producteur/Dashboard';
import PublishProduct        from '../pages/producteur/PublishProduct';
import EditProduct           from '../pages/producteur/EditProduct';
import SalesHistory          from '../pages/producteur/SalesHistory';
import StockManager          from '../pages/producteur/StockManager';
import Messagerie            from '../pages/commun/Messagerie';
import CommandesRecues       from '../pages/producteur/CommandesRecues';

import ConsommateurDashboard from '../pages/consommateur/Dashboard';
import ProductList           from '../pages/consommateur/ProductList';
import ProductDetails        from '../pages/consommateur/ProductDetails';
import OrderHistory          from '../pages/consommateur/OrderHistory';

import GrossisteDashboard    from '../pages/grossiste/Dashboard';
import GrossisteOrderHistory from '../pages/grossiste/OrderHistory';
import GrossisteStats        from '../pages/grossiste/Stats';

import Profile               from '../pages/Profile';
import Paiement              from '../pages/Paiement';
import NotFound              from '../pages/NotFound';

function ProductDetailsGuard({ user }) {
    const location = useLocation();
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return <ProductDetails />;
}

export default function AppRoutes() {
    const { user } = useAuth();

    return (
        <Routes>

            {/* ── Public ── */}
            <Route path="/"     element={<Home />} />
            <Route path="/home" element={<Home />} />

            {/* ── Auth ── */}
            <Route path="/login"           element={<Login />} />
            <Route path="/register"        element={<Register />} />
            <Route path="/otp"             element={<Otp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password"  element={<ResetPassword />} />

            {/* ── Pages légales ── */}
            <Route path="/politique-confidentialite" element={<PolitiqueConfidentialite />} />
            <Route path="/conditions-utilisation"    element={<ConditionsUtilisation />} />

            {/* ── Produits publics ── */}
            <Route path="/produits"     element={<ProductList />} />
            <Route path="/produits/:id" element={<ProductDetailsGuard user={user} />} />

            {/* ── Producteur ── */}
            <Route path="/producteur" element={
                <PrivateRoute roles={['producteur']}><ProducteurDashboard /></PrivateRoute>
            } />
            <Route path="/producteur/publier" element={
                <PrivateRoute roles={['producteur']}><PublishProduct /></PrivateRoute>
            } />
            <Route path="/producteur/produit/:id/modifier" element={
                <PrivateRoute roles={['producteur']}><EditProduct /></PrivateRoute>
            } />
            <Route path="/producteur/ventes" element={
                <PrivateRoute roles={['producteur']}><SalesHistory /></PrivateRoute>
            } />
            <Route path="/producteur/stock" element={
                <>
                    <PrivateRoute roles={['producteur']}><StockManager /></PrivateRoute>
                    <PrivateRoute roles={['producteur','consommateur','grossiste']}><Messagerie /></PrivateRoute>
                </>
            } />
            <Route path="/producteur/commandes" element={
                <PrivateRoute roles={['producteur']}><CommandesRecues /></PrivateRoute>
            } />

            {/* ── Consommateur ── */}
            <Route path="/consommateur" element={
                <PrivateRoute roles={['consommateur']}><ConsommateurDashboard /></PrivateRoute>
            } />
            <Route path="/mes-commandes" element={
                <PrivateRoute roles={['consommateur', 'grossiste']}><OrderHistory /></PrivateRoute>
            } />

            {/* ── Grossiste ── */}
            <Route path="/grossiste" element={
                <PrivateRoute roles={['grossiste']}><GrossisteDashboard /></PrivateRoute>
            } />
            <Route path="/grossiste/commandes" element={
                <PrivateRoute roles={['grossiste']}><GrossisteOrderHistory /></PrivateRoute>
            } />
            <Route path="/grossiste/stats" element={
                <PrivateRoute roles={['grossiste']}><GrossisteStats /></PrivateRoute>
            } />

         <Route path="/messages" element={
         <PrivateRoute roles={['producteur','consommateur','grossiste']}>
        <Messagerie />
        </PrivateRoute>
          } />


            {/* ── Paiement ── */}
            <Route path="/paiement/:commandeId" element={
                <PrivateRoute roles={['consommateur', 'grossiste']}><Paiement /></PrivateRoute>
            } />

            {/* ── Profil ── */}
            <Route path="/profil" element={
                <PrivateRoute roles={['producteur', 'consommateur', 'grossiste']}><Profile /></PrivateRoute>
            } />

            {/* ── 404 ── */}
            <Route path="*" element={<NotFound />} />

        </Routes>
    );
}
