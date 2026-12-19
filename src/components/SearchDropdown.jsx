import React from 'react';
import { Link } from 'react-router-dom';
import './SearchDropdown.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const resolveImageUrl = (img) => {
  if (!img || typeof img !== 'string') return null;
  if (img.startsWith('http')) return img;
  if (img.startsWith('/public/')) return `${API_URL}${img}`;
  if (img.startsWith('public/')) return `${API_URL}/${img}`;
  return `${API_URL}/public/imagenes/${img.replace(/^\//, '')}`;
};

const formatPrice = (price) => {
  const num = Number(price ?? 0);
  return Number.isInteger(num)
    ? num.toLocaleString('es-AR')
    : num.toLocaleString('es-AR', { minimumFractionDigits: 2 });
};

export const SearchDropdown = ({
  results = [],
  isSearching = false,
  searchTerm = '',
  onSelectItem,
  onViewAll,
}) => {
  if (!searchTerm.trim()) return null;

  const previewItems = results.slice(0, 6);

  return (
    <div className="search-dropdown">
      {isSearching ? (
        <div className="search-dropdown-status">Buscando productos...</div>
      ) : previewItems.length === 0 ? (
        <div className="search-dropdown-status">
          No se encontraron productos para "{searchTerm}"
        </div>
      ) : (
        <>
          <ul className="search-dropdown-list">
            {previewItems.map((prod) => {
              const firstImage =
                Array.isArray(prod.imagenes) && prod.imagenes.length > 0
                  ? prod.imagenes[0]
                  : prod.imagen;
              const imgSrc = resolveImageUrl(firstImage);

              return (
                <li key={prod.id}>
                  <Link
                    to={`/products/${prod.id}`}
                    className="search-dropdown-item"
                    onClick={onSelectItem}
                  >
                    <div className="search-dropdown-thumb">
                      {imgSrc ? (
                        <img src={imgSrc} alt={prod.name} />
                      ) : (
                        <span>Sin img</span>
                      )}
                    </div>
                    <div className="search-dropdown-info">
                      <span className="search-dropdown-name">{prod.name}</span>
                      <span className="search-dropdown-price">
                        ${formatPrice(prod.precio)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="search-dropdown-footer">
            <button
              type="button"
              className="search-view-all-btn"
              onClick={onViewAll}
            >
              Ver todos ({results.length})
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SearchDropdown;