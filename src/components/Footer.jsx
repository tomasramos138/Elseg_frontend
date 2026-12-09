import React from 'react';
import { Link } from 'react-router-dom';
import useCategoria from '../hooks/useCategoria';
import './Footer.css';

export const Footer = () => {
  const { categorias } = useCategoria();

  return (
    <footer id="footer-contacto" className="elseg-footer">
      <div className="elseg-container footer-grid">
        <div className="footer-col">
          <div className="footer-logo">✳ ELSEG</div>
          <p className="footer-desc">
            Más de 15 años ofreciendo calidad y variedad. Venta por mayor y menor con atención personalizada.
          </p>
          <div className="footer-contact-info">
            <p>WhatsApp 3400 657226</p>
            <p>ventas@elseg.com.ar</p>
            <p>Dr. Begnis 1500 - Parque Empresarial Constitución - Villa Constitución, Santa Fe, Argentina.</p>
          </div>
        </div>

        <div className="footer-col">
          <h4>Información</h4>
          <ul>
            <Link to="/quienes-somos">Quiénes Somos</Link>
            <li><Link to="/products">Nuestros productos</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Categorías</h4>
          <ul>
            <li><Link to="/products">Ver todos los productos</Link></li>
            {categorias?.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <Link to={`/products?categoria=${cat.id}`}>{cat.name || cat.nombre}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Ayuda</h4>
          <ul>
            <li><a href="https://wa.me/5493400657226" target="_blank" rel="noreferrer">Consultas por WhatsApp</a></li>
            <li><Link to="/products/profile">Mi cuenta</Link></li>
            <li><Link to="/products">Catálogo</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};