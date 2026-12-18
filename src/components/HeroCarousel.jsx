import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HeroCarousel.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const SLIDE_CONFIGS = [
  {
    id: 1,
    baseName: 'C1',
    alt: 'Asesoramiento técnico sin compromiso - ELSEG',
    link: 'https://wa.me/5493400657226',
    isExternal: true,
  },
  {
    id: 2,
    baseName: 'C2',
    alt: 'Ofertas y stock inmediato - ELSEG',
    link: '/products',
    isExternal: false,
  },
  {
    id: 3,
    baseName: 'C3',
    alt: 'Catálogo general - ELSEG',
    link: '/products',
    isExternal: false,
  },
];

const EXTENSIONS = ['jpg', 'png', 'webp', 'jpeg'];

const checkImageExists = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
  });

const resolveSlideImage = async (baseName) => {
  for (const ext of EXTENSIONS) {
    const url = `${API_URL}/public/Carousel/${baseName}.${ext}`;
    const validUrl = await checkImageExists(url);
    if (validUrl) return validUrl;
  }
  return null;
};

export const HeroCarousel = () => {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSlides = async () => {
      const resolved = await Promise.all(
        SLIDE_CONFIGS.map(async (config) => {
          const imageUrl = await resolveSlideImage(config.baseName);
          return imageUrl ? { ...config, image: imageUrl } : null;
        })
      );

      if (isMounted) {
        const availableSlides = resolved.filter(Boolean);
        setSlides(availableSlides);
        setCurrent(0);
      }
    };

    loadSlides();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  // Si no hay ninguna imagen disponible, no se muestra nada
  if (slides.length === 0) return null;

  return (
    <section
      className="hero-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-viewport">
        <div className="hero-slides-track">
          {slides.map((slide, index) => {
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

        {slides.length > 1 && (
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
              {current + 1}/{slides.length}
            </div>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="hero-dots">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              className={`hero-dot ${index === current ? 'active' : ''}`}
              onClick={() => setCurrent(index)}
              aria-label={`Ir a imagen ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};