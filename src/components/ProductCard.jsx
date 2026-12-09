import React from 'react';
import { Link } from 'react-router-dom';
import './ProductCard.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export const ProductCard = ({ product }) => {
  if (!product) return null;

  const imageUrl = product.imagen
    ? product.imagen.startsWith('http')
      ? product.imagen
      : `${API_URL}/public/imagenes/${product.imagen}`
    : null;

  const priceNumber = Number(product.precio ?? 0);
  const formattedPrice = Number.isInteger(priceNumber)
    ? priceNumber.toLocaleString('es-AR')
    : priceNumber.toLocaleString('es-AR', { minimumFractionDigits: 2 });

  return (
    <Link to={`/products/${product.id}`} className="elseg-product-card">
      <div className="elseg-product-card-media">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="elseg-product-card-img"
            loading="lazy"
          />
        ) : (
          <div className="elseg-product-card-placeholder">Sin imagen</div>
        )}
      </div>

      <div className="elseg-product-card-body">
        <h3 className="elseg-product-card-title">{product.name}</h3>
        <p className="elseg-product-card-price">${formattedPrice}</p>
        <span className="elseg-product-card-link">Ver producto</span>
      </div>
    </Link>
  );
};

export default ProductCard;