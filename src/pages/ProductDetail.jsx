import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../axiosConfig";
import { useCart } from "../hooks/useCart";
import "./ProductDetail.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const resolveImageUrl = (img) => {
  if (!img || typeof img !== "string") return null;
  if (img.startsWith("http")) return img;
  if (img.startsWith("/public/")) return `${API_URL}${img}`;
  if (img.startsWith("public/")) return `${API_URL}/${img}`;
  return `${API_URL}/public/imagenes/${img.replace(/^\//, "")}`;
};

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart() || {};

  const [product, setProduct] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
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
          setSelectedIndex(0);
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

  const rawImages =
    Array.isArray(product.imagenes) && product.imagenes.length > 0
      ? product.imagenes
      : product.imagen
      ? [product.imagen]
      : [];

  const images = rawImages.map(resolveImageUrl).filter(Boolean);
  const safeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const currentImage = images[safeIndex] || null;
  const hasMultipleImages = images.length > 1;

  const handlePrevImage = () => {
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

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
          <div className={`detail-gallery ${hasMultipleImages ? "with-thumbs" : ""}`}>
            {hasMultipleImages && (
              <div className="detail-thumbs-col">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`detail-thumb-btn ${idx === safeIndex ? "active" : ""}`}
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`Ver imagen ${idx + 1}`}
                  >
                    <img src={imgUrl} alt={`${product.name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="detail-main-image-box">
              {hasMultipleImages && (
                <span className="detail-image-counter">
                  {safeIndex + 1} / {images.length}
                </span>
              )}

              {currentImage ? (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="detail-main-image"
                />
              ) : (
                <div className="detail-no-image">Sin imagen disponible</div>
              )}

              {hasMultipleImages && (
                <>
                  <button
                    type="button"
                    className="detail-gallery-arrow prev"
                    onClick={handlePrevImage}
                    aria-label="Imagen anterior"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="detail-gallery-arrow next"
                    onClick={handleNextImage}
                    aria-label="Imagen siguiente"
                  >
                    ›
                  </button>
                </>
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