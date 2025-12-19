import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import './index.css';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';

// Lazy load other pages
const Products = React.lazy(() => import('./pages/Products'));
const Brands = React.lazy(() => import('./pages/Brands'));
const Categories = React.lazy(() => import('./pages/Categories'));
const PDFGenerator = React.lazy(() => import('./pages/PDFGenerator'));

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuthStore();
    return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
    const { checkAuth } = useAuthStore();

    React.useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<Home />} />
                        <Route
                            path="products"
                            element={
                                <React.Suspense fallback={<div>در حال بارگذاری...</div>}>
                                    <Products />
                                </React.Suspense>
                            }
                        />
                        <Route
                            path="brands"
                            element={
                                <React.Suspense fallback={<div>در حال بارگذاری...</div>}>
                                    <Brands />
                                </React.Suspense>
                            }
                        />
                        <Route
                            path="categories"
                            element={
                                <React.Suspense fallback={<div>در حال بارگذاری...</div>}>
                                    <Categories />
                                </React.Suspense>
                            }
                        />
                        <Route
                            path="pdf"
                            element={
                                <React.Suspense fallback={<div>در حال بارگذاری...</div>}>
                                    <PDFGenerator />
                                </React.Suspense>
                            }
                        />
                    </Route>
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
