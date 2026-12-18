import React, { useRef } from 'react';
import useProducts from '../hooks/useProducts';
import ProductCard from './ProductCard';
import './ProductCarousel.css';

export const ProductCarousel = ({ title = 'Stock inmediato', products: propProducts }) => {
  const trackRef = useRef(null);
  const { products: hookProducts = [], isLoading } = useProducts();

  const items = propProducts ?? hookProducts;
  const activeProducts = items.filter(
    (prod) => prod.estado !== false && Number(prod.stock) > 0
  );

  const scrollTrack = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = 320;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  if (isLoading && !propProducts) {
    return (
      <section className="product-carousel-section">
        <div className="elseg-container">
          <h2 className="section-heading">{title}</h2>
          <p>Cargando productos...</p>
        </div>
      </section>
    );
  }

  if (!activeProducts || activeProducts.length === 0) return null;

  return (
    <section className="product-carousel-section">
      <div className="elseg-container">
        <h2 className="section-heading">{title}</h2>

        <div className="carousel-wrapper">
          <button
            type="button"
            className="carousel-nav-btn left"
            onClick={() => scrollTrack('left')}
            aria-label="Desplazar izquierda"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="product-carousel-track" ref={trackRef}>
            {activeProducts.map((prod, idx) => (
              <div key={prod.id || idx} className="carousel-card-slot">
                <ProductCard product={prod} />
              </div>
            ))}
          </div>

          <button
            type="button"
            className="carousel-nav-btn right"
            onClick={() => scrollTrack('right')}
            aria-label="Desplazar derecha"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProductCarousel;