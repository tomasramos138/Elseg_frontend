import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import useProducts from "../hooks/useProducts";
import "./Productlist.css";

function ProductListDesc() {
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";

  const {
    isLoading,
    isError,
    error,
    products,
    searchProductsByName,
  } = useProducts();

  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const fetchFilteredProducts = async () => {
      if (!searchTerm.trim()) {
        const productsActivos = Array.isArray(products)
          ? products.filter((product) => product.estado === true)
          : [];
        setDisplayedProducts(productsActivos);
        return;
      }

      try {
        setIsSearching(true);
        const filteredResult = await searchProductsByName(searchTerm.trim());
        const activos = Array.isArray(filteredResult)
          ? filteredResult.filter((p) => p.estado === true)
          : [];
        setDisplayedProducts(activos);
      } catch (err) {
        console.error("Error en búsqueda:", err);
        setDisplayedProducts([]);
      } finally {
        setIsSearching(false);
      }
    };

    fetchFilteredProducts();
  }, [searchTerm, products, searchProductsByName]);

  if (isLoading || isSearching) {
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
          Ha ocurrido un error y no se pudieron obtener los productos: {error?.message || "Error desconocido"}
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="header">
        {searchTerm.trim() ? `Resultados para "${searchTerm}"` : "Nuestros Productos"}
      </h1>

      {displayedProducts.length === 0 && (
        <div className="container-centered">
          <p className="message">
            {searchTerm.trim()
              ? `No se encontraron productos para "${searchTerm}".`
              : "No se encontraron productos."}
          </p>
        </div>
      )}

      <div className="grid">
        {displayedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default ProductListDesc;