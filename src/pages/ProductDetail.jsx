import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../axiosConfig";
import { useCart } from "../hooks/useCart";
import "./ProductDetail.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart() || {};

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await axiosInstance.get(`/api/producto/${id}`);
        if (isMounted) {
          setProduct(response.data.data);
        }
      } catch (err) {
        console.error("Error al cargar el producto:", err);
        if (isMounted) {
          setError("No se pudo cargar la información del producto.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (id) fetchProduct();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="product-detail-status">
        <p>Cargando producto...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-status">
        <p>{error || "Producto no encontrado."}</p>
        <Link to="/products" className="detail-back-link">
          ← Volver al catálogo
        </Link>
      </div>
    );
  }

  const imageUrl = product.imagen
    ? product.imagen.startsWith("http")
      ? product.imagen
      : `${API_URL}/public/imagenes/${product.imagen}`
    : null;

  const priceNumber = Number(product.precio ?? 0);
  const formattedPrice = Number.isInteger(priceNumber)
    ? priceNumber.toLocaleString("es-AR")
    : priceNumber.toLocaleString("es-AR", { minimumFractionDigits: 2 });

  const stockDisponible = Number(product.stock ?? 0);
  const sinStock = stockDisponible <= 0 || product.estado === false;

  const handleAddToCart = () => {
    if (!addToCart || sinStock) return;
    addToCart(product, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <main className="product-detail-page">
      <div className="elseg-container">
        <nav className="detail-breadcrumb">
          <Link to="/">Inicio</Link>
          <span>/</span>
          <Link to="/products">Productos</Link>
          {product.categoria && (
            <>
              <span>/</span>
              <Link to={`/products?categoria=${product.categoria.id}`}>
                {product.categoria.name}
              </Link>
            </>
          )}
        </nav>

        <div className="product-detail-layout">
          <div className="detail-gallery">
            <div className="detail-main-image-box">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="detail-main-image"
                />
              ) : (
                <div className="detail-no-image">Sin imagen disponible</div>
              )}
            </div>
          </div>

          <div className="detail-info">
            {product.categoria?.name && (
              <span className="detail-category">{product.categoria.name}</span>
            )}

            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-price-row">
              <span className="detail-price">${formattedPrice}</span>
              <span className={`detail-stock ${sinStock ? "out" : "in"}`}>
                {sinStock
                  ? "Sin stock"
                  : `Stock disponible (${stockDisponible} u.)`}
              </span>
            </div>

            <div className="detail-purchase-box">
              <button
                type="button"
                className="detail-add-btn"
                onClick={handleAddToCart}
                disabled={sinStock}
              >
                {sinStock
                  ? "Sin stock disponible"
                  : addedFeedback
                  ? "✓ Agregado al carrito"
                  : "Agregar al carrito"}
              </button>
            </div>

            {product.descripcion && (
              <div className="detail-description-section">
                <h2>Descripción</h2>
                <div className="detail-description-text">
                  {product.descripcion}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetail;