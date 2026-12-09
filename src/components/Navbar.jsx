import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import useCategoria from '../hooks/useCategoria';
import useProducts from '../hooks/useProducts';
import SearchDropdown from './SearchDropdown';
import './Navbar.css';

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const Navbar = ({ onOpenCart }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);

  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);

  const searchWrapperRef = useRef(null);

  const { user, logout } = useAuth() || {};
  const { cart = [], cartTotal, cartItemCount } = useCart() || {};
  const { categorias = [] } = useCategoria() || {};
  const { searchProductsByName } = useProducts();
  const navigate = useNavigate();

  const isAdmin = user?.rol === 'admin';
  const userName = user?.name || user?.nombre || 'Mi cuenta';

  const totalAmount = typeof cartTotal === 'number'
    ? cartTotal
    : cart.reduce((acc, item) => acc + (item.price || item.precio || 0) * (item.quantity || item.cantidad || 1), 0);

  const itemCount = typeof cartItemCount === 'number'
    ? cartItemCount
    : cart.reduce((acc, item) => acc + (item.quantity || item.cantidad || 1), 0);

  // Cerrar el desplegable de búsqueda al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Buscar productos por nombre usando el hook
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setSearchResults([]);
      setSearchDropdownOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        setSearchDropdownOpen(true);
        const data = await searchProductsByName(trimmed);
        setSearchResults(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error buscando productos:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm, searchProductsByName]);

  const closeMenus = () => {
    setMegaMenuOpen(false);
    setAccountMenuOpen(false);
    setMobileDrawerOpen(false);
    setSearchDropdownOpen(false);
  };

  const goToAllResults = () => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    navigate(`/product-list-desc?search=${encodeURIComponent(trimmed)}`);
    closeMenus();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    goToAllResults();
  };

  const handleLogout = () => {
    logout();
    closeMenus();
    navigate('/login');
  };

  return (
    <header className="elseg-header">
      {/* Barra superior informativa */}
      <div className="elseg-topbar">
        <div className="elseg-container topbar-content">
          <span className="topbar-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
            Envíos a todo el país · Retiro en planta
          </span>
          <a href="https://wa.me/5493400657226" target="_blank" rel="noreferrer" className="topbar-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            WhatsApp 3400 657226
          </a>
        </div>
      </div>

      {/* Fila Principal */}
      <div className="elseg-mainbar">
        <div className="elseg-container mainbar-content">
          <button
            type="button"
            className="mobile-menu-trigger"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Abrir menú"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E2430" strokeWidth="1.8" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="15" y2="12" />
              <line x1="3" y1="18" x2="11" y2="18" />
            </svg>
          </button>

          <Link to="/" className="elseg-logo" onClick={closeMenus}>
            <svg className="logo-emblem" width="30" height="30" viewBox="0 0 36 36" fill="none">
              <path d="M18 2L21 13L32 10L23 18L32 26L21 23L18 34L15 23L4 26L13 18L4 10L15 13L18 2Z" fill="url(#elsegGrad)" />
              <defs>
                <linearGradient id="elsegGrad" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00A651" />
                  <stop offset="35%" stopColor="#FFF000" />
                  <stop offset="70%" stopColor="#ED1C24" />
                  <stop offset="100%" stopColor="#00469B" />
                </linearGradient>
              </defs>
            </svg>
            <span className="logo-text">ELSEG</span>
          </Link>

          <div className="elseg-search-wrapper" ref={searchWrapperRef}>
            <form className="elseg-search-form" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Buscar"
                value={searchTerm}
                onFocus={() => searchTerm.trim() && setSearchDropdownOpen(true)}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" aria-label="Buscar">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5A6475" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </form>

            {searchDropdownOpen && (
              <SearchDropdown
                results={searchResults}
                isSearching={isSearching}
                searchTerm={searchTerm}
                onSelectItem={closeMenus}
                onViewAll={goToAllResults}
              />
            )}
          </div>

          <div className="elseg-actions">
            <div
              className="account-dropdown-wrapper desktop-only"
              onMouseEnter={() => setAccountMenuOpen(true)}
              onMouseLeave={() => setAccountMenuOpen(false)}
            >
              <button type="button" className="action-btn">
                <UserIcon />
                <span>{userName}</span>
                <ChevronDown />
              </button>

              {accountMenuOpen && (
                <div className="account-dropdown">
                  {user ? (
                    <>
                      <Link to="/profile" onClick={closeMenus}>Mi Perfil</Link>
                      {isAdmin && (
                        <Link to="/products/dashboard" onClick={closeMenus}>
                          Panel de Control
                        </Link>
                      )}
                      <button type="button" onClick={handleLogout}>Cerrar Sesión</button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" onClick={closeMenus}>Iniciar Sesión</Link>
                      <Link to="/register" onClick={closeMenus}>Registrarse</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="cart-btn"
              onClick={onOpenCart}
              aria-label="Abrir carrito"
            >
              <div className="cart-icon-wrap">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
              </div>
              <span className="cart-total desktop-only">
                ${Number(totalAmount).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Navegación Desktop */}
      <nav className="elseg-desktop-nav" onMouseLeave={() => setMegaMenuOpen(false)}>
        <div className="elseg-container nav-links">
          <Link to="/">Inicio</Link>
          <Link to="/quienes-somos">Quiénes Somos</Link>
          <div className="nav-item-dropdown" onMouseEnter={() => setMegaMenuOpen(true)}>
            <Link to="/products" className="nav-dropdown-trigger">
              Nuestros Productos
              <ChevronDown />
            </Link>
          </div>
          <a href="#footer-contacto">Contacto</a>
          {isAdmin && <Link to="/products/dashboard">Panel de Control</Link>}
        </div>

        {megaMenuOpen && (
          <div className="elseg-megamenu">
            <div className="elseg-container megamenu-grid">
              {categorias.length > 0 ? (
                categorias.map((cat) => (
                  <div key={cat.id} className="megamenu-col">
                    <Link
                      to={`/products?categoria=${cat.id}`}
                      className="megamenu-title"
                      onClick={closeMenus}
                    >
                      {cat.name || cat.nombre}
                    </Link>
                    <p className="megamenu-desc">
                      {cat.description || cat.descripcion || 'Ver productos de esta categoría'}
                    </p>
                  </div>
                ))
              ) : (
                <div className="megamenu-col">
                  <Link to="/products" className="megamenu-title" onClick={closeMenus}>
                    Ver todos los productos
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Drawer Lateral Móvil */}
      {mobileDrawerOpen && (
        <div className="mobile-drawer-overlay" onClick={closeMenus}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <button
                type="button"
                className="close-drawer-btn"
                onClick={closeMenus}
                aria-label="Cerrar menú"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <ul className="mobile-drawer-list">
              <li><Link to="/" onClick={closeMenus}>INICIO</Link></li>
              <li><Link to="/quienes-somos" onClick={closeMenus}>QUIÉNES SOMOS</Link></li>
              <li className="mobile-submenu-item">
                <div
                  className="mobile-submenu-header"
                  onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                >
                  <span>NUESTROS PRODUCTOS</span>
                  <span>{mobileProductsOpen ? '▾' : '›'}</span>
                </div>
                {mobileProductsOpen && (
                  <ul className="mobile-sublist">
                    <li>
                      <Link to="/products" onClick={closeMenus}>Ver todos los productos</Link>
                    </li>
                    {categorias.map((cat) => (
                      <li key={cat.id}>
                        <Link to={`/products?categoria=${cat.id}`} onClick={closeMenus}>
                          {cat.name || cat.nombre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              <li><a href="#footer-contacto" onClick={closeMenus}>CONTACTO</a></li>
              {isAdmin && (
                <li>
                  <Link to="/products/dashboard" onClick={closeMenus}>PANEL DE CONTROL</Link>
                </li>
              )}
            </ul>

            <div className="mobile-drawer-footer">
              <Link
                to={user ? '/products/profile' : '/login'}
                className="mobile-account-link"
                onClick={closeMenus}
              >
                <UserIcon />
                <span>{userName}</span>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};

export default Navbar;