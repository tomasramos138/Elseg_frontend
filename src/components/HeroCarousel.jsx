import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HeroCarousel.css';

// TODO: Cuando tengas tus banners finales, importalos acá:
// import banner1 from '../assets/banner1.jpg';
// import banner2 from '../assets/banner2.jpg';

const SLIDES = [
  {
    id: 1,
    image: 'https://placehold.co/1600x500/00469B/FFF000?text=ELSEG+-+Asesoramiento+Tecnico+Sin+Compromiso',
    alt: 'Asesoramiento técnico sin compromiso - ELSEG',
    link: 'https://wa.me/5493400657226',
    isExternal: true,
  },
  {
    id: 2,
    image: 'https://placehold.co/1600x500/060E21/FFFFFF?text=Stock+Inmediato+y+Envios+a+Todo+el+Pais',
    alt: 'Ofertas y stock inmediato - ELSEG',
    link: '/products',
    isExternal: false,
  },
  {
    id: 3,
    image: 'https://picsum.photos/id/1070/1600/500',
    alt: 'Catálogo general - ELSEG',
    link: '/products',
    isExternal: false,
  },
];

export const HeroCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || SLIDES.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [isPaused]);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      className="hero-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-slides-track">
        {SLIDES.map((slide, index) => {
          const isActive = index === current;
          const imageElement = (
            <img
              src={slide.image}
              alt={slide.alt}
              className="hero-slide-img"
            />
          );

          return (
            <div
              key={slide.id}
              className={`hero-slide ${isActive ? 'active' : ''}`}
              aria-hidden={!isActive}
            >
              {slide.link ? (
                slide.isExternal ? (
                  <a href={slide.link} target="_blank" rel="noreferrer" className="hero-slide-link">
                    {imageElement}
                  </a>
                ) : (
                  <Link to={slide.link} className="hero-slide-link">
                    {imageElement}
                  </Link>
                )
              ) : (
                imageElement
              )}
            </div>
          );
        })}
      </div>

      {SLIDES.length > 1 && (
        <>
          <button className="hero-arrow left" onClick={prevSlide} aria-label="Anterior">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>

          <button className="hero-arrow right" onClick={nextSlide} aria-label="Siguiente">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M12 5l7 7-7 7" />
            </svg>
          </button>

          <div className="hero-counter">
            {current + 1}/{SLIDES.length}
          </div>

          <div className="hero-dots">
            {SLIDES.map((slide, index) => (
              <button
                key={slide.id}
                className={`hero-dot ${index === current ? 'active' : ''}`}
                onClick={() => setCurrent(index)}
                aria-label={`Ir a imagen ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};