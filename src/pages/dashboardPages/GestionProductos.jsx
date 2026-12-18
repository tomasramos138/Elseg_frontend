import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import useProducts from "../../hooks/useProducts";
import useCategoria from "../../hooks/useCategoria";
import EditProductModal from "../../components/EditProductModal";
import "./GestionProductos.css";

const Gestion_productos = () => {
  const {
    products = [],
    isLoading,
    isError,
    updateProduct,
    removeProduct,
    refetchProducts,
    searchProductsByName,
  } = useProducts();
  const { categorias, isLoading: isLoadingCategorias } = useCategoria();

  const { register, watch } = useForm();
  const [searchResults, setSearchResults] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isProcessingUpdate, setIsProcessingUpdate] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const searchTerm = watch("searchTerm") || "";
  const displayedProducts = searchTerm.trim() ? (searchResults || []) : products;

  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults(null);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        const result = await searchProductsByName(searchTerm);
        setSearchResults(result || []);
      } catch (error) {
        console.error("Error en búsqueda:", error);
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, searchProductsByName]);

  const handleToggleEstado = async (id, currentEstado) => {
    try {
      await updateProduct({
        Productid: id,
        param: { estado: !currentEstado },
      });
      refetchProducts();
    } catch (error) {
      console.error("Error cambiando estado:", error);
      alert("Error al cambiar el estado del producto");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    try {
      setIsDeleting(true);
      await removeProduct(id);
      refetchProducts();
      if (searchResults) {
        setSearchResults((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error("Error al eliminar producto:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditSubmit = async (data) => {
    if (!editingProduct) return;

    try {
      setIsProcessingUpdate(true);
      await updateProduct({
        Productid: editingProduct.id,
        param: {
          name: data.name,
          descripcion: data.descripcion,
          precio: parseFloat(data.precio),
          stock: Number(data.stock),
          categoria: data.categoriaId,
        },
      });
      refetchProducts();
      setEditingProduct(null);
      alert("Producto actualizado exitosamente!");
    } catch (err) {
      console.error("Error al actualizar producto:", err);
      alert("Error al actualizar el producto");
    } finally {
      setIsProcessingUpdate(false);
    }
  };

  if (isLoading) return <div className="loading">Cargando productos...</div>;
  if (isError) return <div className="error">Error al cargar los productos</div>;

  return (
    <div className="stock-container">
      <div className="gestion-header">
        <h1>Gestión de Productos</h1>
        <p className="gestion-subtitle">Administrá precios, stock, categorías y disponibilidad del catálogo</p>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Buscar productos por nombre..."
          {...register("searchTerm")}
          className="search-input"
        />
      </div>

      <div className="stock-table-container">
        {displayedProducts.length > 0 ? (
          <table className="stock-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                <th>Alta / Baja</th>
                <th>Editar</th>
                <th>Eliminar</th>
              </tr>
            </thead>
            <tbody>
              {displayedProducts.map((producto) => (
                <tr key={producto.id} className={producto.estado ? "activo" : "inactivo"}>
                  <td>#{producto.id}</td>
                  <td className="product-name-cell">{producto.name}</td>
                  <td>{producto.categoria?.name || "Sin categoría"}</td>
                  <td>${Number(producto.precio ?? 0).toLocaleString("es-AR", { minimumFractionDigits: 2 })}</td>
                  <td>
                    <span className="stock-badge">{producto.stock} u.</span>
                  </td>
                  <td>
                    <span className={producto.estado ? "estado-activo" : "estado-inactivo"}>
                      {producto.estado ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>
                    <div className="role-checkbox">
                      <input
                        type="checkbox"
                        id={`estado-switch-${producto.id}`}
                        checked={producto.estado}
                        onChange={() => handleToggleEstado(producto.id, producto.estado)}
                      />
                      <label htmlFor={`estado-switch-${producto.id}`}></label>
                      <span>{producto.estado ? "Alta" : "Baja"}</span>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="product-edit"
                      onClick={() => setEditingProduct(producto)}
                      title="Editar producto"
                    >
                      ✎
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="product-delete"
                      onClick={() => handleDelete(producto.id)}
                      disabled={isDeleting}
                      title="Eliminar producto"
                    >
                      ✖
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-productos">
            {searchTerm.trim()
              ? "No se encontraron productos con ese nombre"
              : "No hay productos registrados"}
          </p>
        )}
      </div>

      <EditProductModal
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={handleEditSubmit}
        editingProduct={editingProduct}
        categorias={categorias}
        isLoadingCategorias={isLoadingCategorias}
        isSaving={isProcessingUpdate}
      />
    </div>
  );
};

export default Gestion_productos;