
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import useProducts from "../hooks/useProducts";
import useCategoria from "../hooks/useCategoria";
import "./Productlist.css";

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("categoria") || "all";

  const {
    isLoading,
    isError,
    error,
    products,
    searchProductsByCategoria,
    serchProductsByPrecio,
  } = useProducts();

  const { categorias } = useCategoria();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [isFiltering, setIsFiltering] = useState(false);

  // Sincronizar si cambia el parámetro ?categoria= en la URL (ej. desde Navbar o Home)
  useEffect(() => {
    const catFromUrl = searchParams.get("categoria") || "all";
    setSelectedCategory(catFromUrl);
  }, [searchParams]);

  // Aplicar filtros combinados de categoría y rango de precio
  useEffect(() => {
    let isMounted = true;

    const applyFilters = async () => {
      const hasCategory = selectedCategory !== "all";
      const hasPrice = minPrice !== "" || maxPrice !== "";

      if (!hasCategory && !hasPrice) {
        const activos = Array.isArray(products)
          ? products.filter((p) => p.estado === true)
          : [];
        if (isMounted) setDisplayedProducts(activos);
        return;
      }

      try {
        setIsFiltering(true);

        if (hasCategory && hasPrice) {
          const min = minPrice !== "" ? Number(minPrice) : 0;
          const max = maxPrice !== "" ? Number(maxPrice) : Number.MAX_SAFE_INTEGER;
          const [byCat, byPrice] = await Promise.all([
            searchProductsByCategoria(selectedCategory),
            serchProductsByPrecio(min, max),
          ]);
          const priceIds = new Set(
            (Array.isArray(byPrice) ? byPrice : []).map((p) => p.id)
          );
          const combined = (Array.isArray(byCat) ? byCat : []).filter(
            (p) => p.estado === true && priceIds.has(p.id)
          );
          if (isMounted) setDisplayedProducts(combined);
        } else if (hasCategory) {
          const byCat = await searchProductsByCategoria(selectedCategory);
          const activos = (Array.isArray(byCat) ? byCat : []).filter(
            (p) => p.estado === true
          );
          if (isMounted) setDisplayedProducts(activos);
        } else {
          const min = minPrice !== "" ? Number(minPrice) : 0;
          const max = maxPrice !== "" ? Number(maxPrice) : Number.MAX_SAFE_INTEGER;
          const byPrice = await serchProductsByPrecio(min, max);
          const activos = (Array.isArray(byPrice) ? byPrice : []).filter(
            (p) => p.estado === true
          );
          if (isMounted) setDisplayedProducts(activos);
        }
      } catch (err) {
        console.error("Error al filtrar productos:", err);
        if (isMounted) setDisplayedProducts([]);
      } finally {
        if (isMounted) setIsFiltering(false);
      }
    };

    const timer = setTimeout(applyFilters, 250);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [
    selectedCategory,
    minPrice,
    maxPrice,
    products,
    searchProductsByCategoria,
    serchProductsByPrecio,
  ]);

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    if (categoryId === "all") {
      searchParams.delete("categoria");
      setSearchParams(searchParams);
    } else {
      setSearchParams({ categoria: categoryId });
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory("all");
    setMinPrice("");
    setMaxPrice("");
    searchParams.delete("categoria");
    setSearchParams(searchParams);
  };

  const hasActiveFilters =
    selectedCategory !== "all" || minPrice !== "" || maxPrice !== "";

  const categoriasUnicas = [
    { id: "all", name: "Todas las categorías" },
    ...(Array.isArray(categorias) ? categorias : []),
  ];

  if (isLoading) {
    return (
      <div className="container-centered">
        <p className="message">Cargando productos...</p>
        <div className="spinner"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container-centered">
        <p className="error-message">
          Ha ocurrido un error y no se pudieron obtener los productos:{" "}
          {error?.message || "Error desconocido"}
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="catalog-header">
        <h1 className="header">Nuestros Productos</h1>
        <span className="results-count">
          {displayedProducts.length}{" "}
          {displayedProducts.length === 1 ? "producto" : "productos"}
        </span>
      </div>

      {/* Barra minimalista de filtros: Categoría y Precio */}
      <div className="filters-bar">
        <div className="filter-group">
          <label htmlFor="category-select" className="filter-label">
            Categoría
          </label>
          <select
            id="category-select"
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="filter-control category-select"
          >
            {categoriasUnicas.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <span className="filter-label">Precio</span>
          <div className="price-inputs">
            <input
              type="number"
              min="0"
              placeholder="Mínimo"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="filter-control price-input"
              aria-label="Precio mínimo"
            />
            <span className="price-separator">–</span>
            <input
              type="number"
              min="0"
              placeholder="Máximo"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="filter-control price-input"
              aria-label="Precio máximo"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="clear-filters-btn"
            onClick={handleClearFilters}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {isFiltering ? (
        <div className="container-centered">
          <p className="message">Filtrando productos...</p>
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="container-centered">
          <p className="message">
            {hasActiveFilters
              ? "No se encontraron productos con los filtros aplicados."
              : "No se encontraron productos."}
          </p>
        </div>
      ) : (
        <div className="grid">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductList;