import { useState } from "react";
import { useForm } from "react-hook-form";
import useCategoria from "../../hooks/useCategoria";
import EditCategoriaModal from "../../components/EditCategoriaModal";
import "./Categoria.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const resolveCategoryImageUrl = (img) => {
  if (!img || typeof img !== "string") return null;
  if (img.startsWith("http")) return img;
  if (img.startsWith("/public/")) return `${API_URL}${img}`;
  if (img.startsWith("public/")) return `${API_URL}/${img}`;
  return `${API_URL}/public/imagenes_categorias/${img.replace(/^\//, "")}`;
};

function NuevaCategoria() {
  const {
    categorias = [],
    isLoading,
    createCategoria,
    refetchCategorias,
    updateCategoria,
    deleteCategoria,
    uploadImage,
    searchCategoriasByName,
  } = useCategoria();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const [editingCategory, setEditingCategory] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const displayedCategorias = searchTerm.trim() ? (searchResults || []) : categorias;

  const handleRefetch = () => {
    setSearchTerm("");
    setSearchResults(null);
    refetchCategorias?.();
  };

  const handleSearch = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (!term.trim()) {
      setSearchResults(null);
      return;
    }

    try {
      const result = await searchCategoriasByName(term);
      setSearchResults(result || []);
    } catch (error) {
      console.error("Error en búsqueda:", error);
      setSearchResults([]);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const onSubmit = async (data) => {
    try {
      let imagenUrl;
      const file = data.imagen?.[0];
      if (file) {
        const uploadRes = await uploadImage(file);
        imagenUrl = `/public/imagenes_categorias/${uploadRes.filename}`;
      }

      await createCategoria({
        name: data.name,
        description: data.description,
        ...(imagenUrl && { imagen: imagenUrl }),
      });

      handleRefetch();
      reset();
      setPreviewUrl(null);
    } catch (error) {
      console.error("Error al crear la categoría:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar esta categoría?")) return;
    try {
      setIsBusy(true);
      await deleteCategoria(id);
      handleRefetch();
    } catch (err) {
      console.error("Error al eliminar categoría:", err);
    } finally {
      setIsBusy(false);
    }
  };

  const handleEditSubmit = async (data) => {
    if (!editingCategory) return;
    try {
      setIsBusy(true);
      let imagenUrl = editingCategory.imagen;
      const file = data.imagen?.[0];
      if (file) {
        const uploadRes = await uploadImage(file);
        imagenUrl = `/public/imagenes_categorias/${uploadRes.filename}`;
      }

      await updateCategoria(editingCategory.id, {
        name: data.name,
        description: data.description,
        ...(imagenUrl && { imagen: imagenUrl }),
      });

      handleRefetch();
      setEditingCategory(null);
    } catch (err) {
      console.error("Error al actualizar categoría:", err);
    } finally {
      setIsBusy(false);
    }
  };

  if (isLoading) return <p className="categorias-loading">Cargando categorías...</p>;

  return (
    <div className="categorias-container">
      <div className="categorias-header">
        <h2 className="categorias-title">Categorías</h2>
        <p className="categorias-subtitle">Administrá las categorías e imágenes de tu catálogo</p>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Buscar categorías por nombre..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      <div className="categorias-list">
        {displayedCategorias.map((cat) => (
          <div key={cat.id} className="categoria-card">
            {cat.imagen && (
              <img
                src={resolveCategoryImageUrl(cat.imagen)}
                alt={cat.name}
                className="categoria-thumb"
                loading="lazy"
              />
            )}

            <div className="categoria-info">
              <div className="categoria-nombre">{cat.name}</div>
              {cat.description && (
                <div className="categoria-descripcion">{cat.description}</div>
              )}
            </div>

            <div className="categoria-actions">
              <button
                type="button"
                className="categoria-edit"
                onClick={() => setEditingCategory(cat)}
                title="Editar categoría"
              >
                ✎
              </button>
              <button
                type="button"
                className="categoria-delete"
                onClick={() => handleDelete(cat.id)}
                disabled={isBusy}
                title="Eliminar categoría"
              >
                ✖
              </button>
            </div>
          </div>
        ))}

        {searchTerm && displayedCategorias.length === 0 && (
          <p className="categorias-empty">No se encontraron categorías</p>
        )}
      </div>

      <EditCategoriaModal
        isOpen={!!editingCategory}
        onClose={() => setEditingCategory(null)}
        onSave={handleEditSubmit}
        editingCategory={editingCategory}
        isSaving={isBusy}
      />

      <div className="nueva-categoria">
        <h3 className="nueva-categoria-title">Nueva Categoría</h3>
        <form className="form-categoria" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group">
            <label htmlFor="cat-name">Nombre</label>
            <input
              id="cat-name"
              type="text"
              placeholder="Ej: Herramientas eléctricas"
              {...register("name", {
                required: "El nombre es obligatorio",
                minLength: {
                  value: 2,
                  message: "El nombre debe tener al menos 2 caracteres",
                },
                pattern: {
                  value: /^[A-Za-zÁáÉéÍíÓóÚúÑñ\s]+$/,
                  message: "Solo se permiten letras y espacios",
                },
              })}
            />
            {errors.name && <p className="error-message">{errors.name.message}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="cat-description">Descripción</label>
            <input
              id="cat-description"
              type="text"
              placeholder="Descripción breve de la categoría"
              {...register("description", {
                minLength: {
                  value: 5,
                  message: "La descripción debe tener al menos 5 caracteres",
                },
              })}
            />
            {errors.description && <p className="error-message">{errors.description.message}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="cat-imagen">Imagen (opcional)</label>
            <input
              id="cat-imagen"
              type="file"
              accept="image/*"
              className="file-input"
              {...register("imagen", {
                onChange: handleFileChange,
              })}
            />
            {previewUrl && (
              <div className="imagen-preview-wrapper">
                <img src={previewUrl} alt="Vista previa" className="imagen-preview" />
              </div>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? "Creando..." : "Crear categoría"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default NuevaCategoria;