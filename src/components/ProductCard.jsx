import React from 'react';
import { Link } from 'react-router-dom';
import './ProductCard.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const resolveImageUrl = (img) => {
  if (!img || typeof img !== 'string') return null;
  if (img.startsWith('http')) return img;
  if (img.startsWith('/public/')) return `${API_URL}${img}`;
  if (img.startsWith('public/')) return `${API_URL}/${img}`;
  return `${API_URL}/public/imagenes/${img.replace(/^\//, '')}`;
};

export const ProductCard = ({ product }) => {
  if (!product) return null;

  const imagesList =
    Array.isArray(product.imagenes) && product.imagenes.length > 0
      ? product.imagenes
      : product.imagen
      ? [product.imagen]
      : [];

  const primaryImage = resolveImageUrl(imagesList[0]);
  const secondaryImage = resolveImageUrl(imagesList[1]);

  const priceNumber = Number(product.precio ?? 0);
  const formattedPrice = Number.isInteger(priceNumber)
    ? priceNumber.toLocaleString('es-AR')
    : priceNumber.toLocaleString('es-AR', { minimumFractionDigits: 2 });

  return (
    <Link to={`/products/${product.id}`} className="elseg-product-card">
      <div className={`elseg-product-card-media ${secondaryImage ? 'has-secondary' : ''}`}>
        {primaryImage ? (
          <>
            <img
              src={primaryImage}
              alt={product.name}
              className="elseg-product-card-img primary"
              loading="lazy"
            />
            {secondaryImage && (
              <img
                src={secondaryImage}
                alt={`${product.name} - vista alternativa`}
                className="elseg-product-card-img secondary"
                loading="lazy"
              />
            )}
          </>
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