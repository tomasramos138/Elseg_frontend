import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import useClientesCount from "../hooks/useCliente";
import useVentasCount from "../hooks/useVenta";
import useProducts from "../hooks/useProducts";
import "./Dashboard.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
const getAdminImage = (filename) =>
  `${API_URL}/public/Otras_imagenes/${encodeURIComponent(filename)}`;

const MANAGEMENT_ITEMS = [
  {
    to: "/products/GestionProductos",
    title: "Gestión de Productos",
    description: "Editá precios, stock, imágenes y descripciones del catálogo.",
    image: `${API_URL}/public/Otras_imagenes/Gestión de Productos.png`,
    actionText: "Administrar catálogo",
  },
  {
    to: "/products/Categoria",
    title: "Categorías",
    description: "Organizá las familias de productos y sus portadas.",
    image: `${API_URL}/public/Otras_imagenes/Categorías.png`,
    actionText: "Ver categorías",
  },
  {
    to: "/products/ventas",
    title: "Reporte de Ventas",
    description: "Consultá pedidos, filtrá por fecha y revisá ingresos.",
    image: `${API_URL}/public/Otras_imagenes/Reporte de Ventas.png`,
    actionText: "Abrir reportes",
  },
  {
    to: "/products/GestionUsu",
    title: "Gestión de Usuarios",
    description: "Administrá clientes registrados y permisos de cuenta.",
    image: `${API_URL}/public/Otras_imagenes/Gestión de Usuarios.png`,
    actionText: "Ver usuarios",
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const { clientesCount, isLoading: isClientesLoading, isError: isClientesError } = useClientesCount();
  const { ventasCount, isLoading: isVentasLoading, isError: isVentasError } = useVentasCount();
  const { totalStock, isStockLoading, isStockError } = useProducts();

  const metrics = [
    {
      label: "Clientes registrados",
      detail: "Base total de cuentas activas",
      value: clientesCount,
      isLoading: isClientesLoading,
      isError: isClientesError,
    },
    {
      label: "Stock total",
      detail: "Unidades disponibles en catálogo",
      value: totalStock?.toLocaleString("es-AR"),
      isLoading: isStockLoading,
      isError: isStockError,
    },
    {
      label: "Ventas realizadas",
      detail: "Operaciones acumuladas",
      value: ventasCount,
      isLoading: isVentasLoading,
      isError: isVentasError,
    },
  ];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">Administración · ELSEG</span>
          <h1>Panel de control</h1>
          <p>Hola, {user?.name || "Administrador"}. Resumen general de la tienda y accesos de gestión.</p>
        </div>

        <Link to="/products/NuevosProductos" className="dashboard-primary-btn">
          + Nuevo producto
        </Link>
      </header>

      {/* Sección de información para el administrador */}
      <section className="admin-info-section">
        <div className="section-head">
          <h2>Información general</h2>
        </div>

        <div className="metrics-grid">
          {metrics.map(({ label, detail, value, isLoading, isError }) => (
            <div key={label} className="metric-card">
              <span className="metric-label">{label}</span>
              {isLoading ? (
                <div className="spinner" />
              ) : (
                <p className="metric-value">{isError ? "Sin datos" : value ?? 0}</p>
              )}
              <span className="metric-detail">{detail}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Resto de las opciones */}
      <section className="admin-modules-section">
        <div className="section-head">
          <h2>Gestión de la tienda</h2>
        </div>

        <div className="modules-grid">
          {MANAGEMENT_ITEMS.map(({ to, title, description, image, actionText }) => (
            <Link key={to} to={to} className="module-card">
              <div className="module-img-wrap">
                <img
                  src={image}
                  alt={title}
                  className="module-img"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div className="module-body">
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="module-link-text">{actionText} →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;