import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

// Paginas protegidas
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ProductList from "./pages/ProductList";
import Ventas from "./pages/dashboardPages/Ventas";
import GestionUsu from "./pages/dashboardPages/GestionUsu";
import NuevosProductos from "./pages/dashboardPages/NuevosProductos";
import GestionProductos from "./pages/dashboardPages/GestionProductos";
import Categoria from "./pages/dashboardPages/Categoria";
import ProductListDesc from './pages/ProductListDesc';
import ProductDetail from './pages/ProductDetail';

// Otras paginas
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./components/layouts/MainLayout";
import Home from "./pages/Home";
import QuienesSomos from "./pages/QuienesSomos";

// Contextos y hooks
import { AuthProvider } from "./providers/AuthProvider";
import { CartProvider } from './providers/CartProvider';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const client = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <div className="App">
              <Routes>
                {/* Páginas públicas con Navbar y Footer de ELSEG */}
                <Route element={<MainLayout />}>

                {/* Rutas accesibles para todoslos usuarios sin estar autenticados */}
                  <Route path="/" element={<Home />} />
                  <Route path="/home" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/products" element={<ProductList />} />
                  <Route path="/quienes-somos" element={<QuienesSomos />} />
                  <Route path="/product-list-desc" element={<ProductListDesc />} />
                  <Route path="/products/:id" element={<ProductDetail />} />

                  {/* Rutas accesibles solo para los usuarios autenticados */}
                  <Route path="/profile" element={<ProtectedRoute allowedRoles={['admin', 'usuario']}><Profile /></ProtectedRoute>} />

                  {/* Rutas solo para los administradores autenticados*/}
                  <Route path="/products/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>} />
                  <Route path="/products/ventas" element={<ProtectedRoute allowedRoles={['admin']}><Ventas /></ProtectedRoute>} />
                  <Route path="/products/NuevosProductos" element={<ProtectedRoute allowedRoles={['admin']}><NuevosProductos /></ProtectedRoute>} />
                  <Route path="/products/GestionProductos" element={<ProtectedRoute allowedRoles={['admin']}><GestionProductos /></ProtectedRoute>} />
                  <Route path="/products/Categoria" element={<ProtectedRoute allowedRoles={['admin']}><Categoria /></ProtectedRoute>} />
                  <Route path="/clientes" element={<ProtectedRoute allowedRoles={['admin']}><div>Gestion de Usuarios (ADMIN)</div></ProtectedRoute>} />
                  <Route path="/products/GestionUsu" element={<ProtectedRoute allowedRoles={['admin']}><GestionUsu /></ProtectedRoute>} />

                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;