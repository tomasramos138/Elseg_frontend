import React from 'react';
import { Link } from 'react-router-dom';
import { HeroCarousel } from '../components/HeroCarousel';
import { ProductCarousel } from '../components/ProductCarousel';
import useProducts from '../hooks/useProducts';
import useCategoria from '../hooks/useCategoria';
import './Home.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const WHATSAPP_NUMBER = import.meta.env.WHATSAPP_NUMBER;

const resolveCategoryImageUrl = (img) => {
  if (!img || typeof img !== 'string') return null;
  if (img.startsWith('http')) return img;
  if (img.startsWith('/public/')) return `${API_URL}${img}`;
  if (img.startsWith('public/')) return `${API_URL}/${img}`;
  return `${API_URL}/public/imagenes_categorias/${img.replace(/^\//, '')}`;
};

const BENEFITS = [
  {
    img: `${API_URL}/public/Otras_imagenes/0001.png`,
    title: 'Envíos a todo el país',
    subtitle: 'Envío gratis en productos seleccionados',
  },
  {
    img: `${API_URL}/public/Otras_imagenes/0002.png`,
    title: 'Retiro en planta',
    subtitle: 'Parque Empresarial Villa Constitución',
  },
  {
    img: `${API_URL}/public/Otras_imagenes/0003.png`,
    title: 'Todos los medios de pago',
    subtitle: 'Tarjetas, transferencia y efectivo',
  },
  {
    img: `${API_URL}/public/Otras_imagenes/0004.png`,
    title: 'Trato directo',
    subtitle: 'Hablás con nosotros por WhatsApp',
  },
];

const CATEGORY_COLORS = [
  { bg: '#104596', text: '#FFFFFF' },
  { bg: '#132238', text: '#FFFFFF' },
  { bg: '#3B65B8', text: '#FFFFFF' },
  { bg: '#1D3557', text: '#FFFFFF' },
  { bg: '#2B59A1', text: '#FFFFFF' },
  { bg: '#0D3B66', text: '#FFFFFF' },
];

const Home = () => {
  const { products, isLoading } = useProducts();
  const { categorias } = useCategoria();

  return (
    <main className="elseg-home">
      {/* 1. Carrusel Hero */}
      <HeroCarousel />

      {/* 2. Tira de Beneficios */}
      <section className="benefits-strip">
        <div className="elseg-container benefits-grid">
          {BENEFITS.map(({ img, title, subtitle }) => (
            <div key={title} className="benefit-item">
              <img src={img} alt={title} className="benefit-icon-img" loading="lazy" />
              <strong>{title}</strong>
              <small>{subtitle}</small>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Carrusel de Productos ("Stock inmediato") */}
      {isLoading ? (
        <div className="elseg-container" style={{ padding: '40px 20px' }}>
          Cargando productos...
        </div>
      ) : (
        

<ProductCarousel title="Stock inmediato" products={products} />
      )}

      {/* 4. Tarjetas de Categorías */}
      {categorias && categorias.length > 0 && (
        <section className="categories-cards-section">
          <div className="elseg-container categories-cards-grid">
            {categorias.map((cat, idx) => {
              const palette = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
              const catName = cat.name || cat.nombre || 'Categoría';
              const catImage = resolveCategoryImageUrl(cat.imagen);

              return (
                <Link
                  key={cat.id}
                  to={`/products?categoria=${cat.id}`}
                  className="category-color-card"
                  style={{ backgroundColor: palette.bg, color: palette.text }}
                >
                  <div className="category-card-inner-box">
                    {catImage ? (
                      <img
                        src={catImage}
                        alt={catName}
                        className="category-card-img"
                        loading="lazy"
                      />
                    ) : (
                      <span className="category-initial">
                        {catName.substring(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="category-card-label">
                    {catName.toUpperCase()}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Banner CTA Inferior */}
      <section className="cta-whatsapp-banner">
        <div className="elseg-container cta-banner-content">
          <h2>¿Necesitás asesoramiento para tu compra?</h2>
          <p>
            Escribinos por WhatsApp y te pasamos precio y disponibilidad. Atención directa, sin intermediarios.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            className="cta-yellow-btn"
          >
            Consultanos por WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
};

export default Home;