import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import useClientesCount from "../hooks/useCliente";
import useVentasCount from "../hooks/useVenta";
import useProducts from "../hooks/useProducts";
import "./Dashboard.css";

const QUICK_ACTIONS = [
  { to: "/products/NuevosProductos", icon: "🛍️", label: "Nuevo Producto" },
  { to: "/products/GestionProductos", icon: "📊", label: "Gestión productos" },
  { to: "/products/Categoria", icon: "🏷️", label: "Categoría" },
];

const MAIN_MODULES = [
  {
    to: "/products/ventas",
    icon: "💰",
    title: "Reporte de Ventas",
    description: "Analiza y filtra tus ventas",
  },
  {
    to: "/products/GestionUsu",
    icon: "👥",
    title: "Gestión de Usuarios",
    description: "Administra tu base de usuarios",
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const { clientesCount, isLoading: isClientesLoading, isError: isClientesError } = useClientesCount();
  const { ventasCount, isLoading: isVentasLoading, isError: isVentasError } = useVentasCount();
  const { totalStock, isStockLoading, isStockError } = useProducts();

  const metrics = [
    {
      icon: "👥",
      title: "Clientes",
      value: clientesCount,
      isLoading: isClientesLoading,
      isError: isClientesError,
    },
    {
      icon: "📦",
      title: "Stock Total",
      value: totalStock?.toLocaleString(),
      isLoading: isStockLoading,
      isError: isStockError,
    },
    {
      icon: "💰",
      title: "Cantidad de Ventas",
      value: ventasCount,
      isLoading: isVentasLoading,
      isError: isVentasError,
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Panel de control</h1>
        <p>Bienvenido nuevamente, {user?.name || "Usuario"}!</p>
      </div>

      <div className="dashboard-grid">
        <section className="metrics-section">
          <h2 className="section-title">Resumen General</h2>
          <div className="metrics-grid">
            {metrics.map(({ icon, title, value, isLoading, isError }) => (
              <div key={title} className="metric-card">
                <div className="metric-icon">{icon}</div>
                <div className="metric-content">
                  <h3>{title}</h3>
                  {isLoading ? (
                    <div className="spinner" />
                  ) : (
                    <p className="metric-value">{isError ? "Error" : value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="quick-actions-section">
          <h2 className="section-title">Acciones Rápidas</h2>
          <div className="actions-grid">
            {QUICK_ACTIONS.map(({ to, icon, label }) => (
              <Link key={to} to={to} className="action-card">
                <span className="action-icon">{icon}</span>
                <span className="action-label">{label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="modules-section">
          <h2 className="section-title">Módulos Principales</h2>
          <div className="modules-grid">
            {MAIN_MODULES.map(({ to, icon, title, description }) => (
              <Link key={to} to={to} className="module-card">
                <span className="action-icon">{icon}</span>
                <div className="module-content">
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
