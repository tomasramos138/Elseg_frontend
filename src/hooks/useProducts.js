import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../axiosConfig";
import { useAuth } from "../hooks/useAuth";

const getProducts = async () => {
  const response = await axiosInstance.get("/api/producto");
  return response.data.data;
};

const searchProductsByName = async (param) => {
  const response = await axiosInstance.get("/api/producto/search", {
    params: { q: param },
  });
  return response.data.data;
};

const searchProductsByCategoria = async (categoriaId) => {
  const response = await axiosInstance.get("/api/producto/searchCat", {
    params: { categoriaId },
  });
  return response.data.data;
};

const serchProductsByPrecio = async (min, max) => {
  const response = await axiosInstance.get("/api/producto/searchPrecio", {
    params: { min, max },
  });
  return response.data.data;
};

const getTotalStock = async () => {
  const response = await axiosInstance.get("/api/producto/stockTotal");
  return response.data.data;
};

const updateProduct = async (data) => {
  try {
    const response = await axiosInstance.put(`/api/producto/${data.Productid}`, data.param);
    return response.data;
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    alert("Error al actualizar el producto");
    throw error;
  }
};

const createProduct = async (producto) => {
  try {
    const response = await axiosInstance.post("/api/producto", producto);
    return response.data;
  } catch (error) {
    console.error("Error al crear producto:", error);
    alert("Error al crear el producto");
    throw error;
  }
};

const removeProduct = async (id) => {
  try {
    const response = await axiosInstance.delete(`/api/producto/${id}`);
    alert("Producto eliminado con éxito");
    return response.data;
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    alert("Error al eliminar el producto");
    throw error;
  }
};

const uploadImages = async (imageFiles) => {
  try {
    const formData = new FormData();
    const filesArray = Array.from(imageFiles);

    filesArray.forEach((file) => {
      formData.append("imagenes", file);
    });

    const response = await axiosInstance.post("/api/producto/imagen", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data; // Devuelve { message, filenames: [...] }
  } catch (error) {
    console.error("Error al subir imágenes:", error);
    alert("Error al subir las imágenes");
    throw error;
  }
};

function useProducts() {
  const { token } = useAuth();
  const { data: products, isError, error, isLoading, refetch } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  const { data: totalStock, refetch: refetchStock } = useQuery({
    queryKey: ["totalStock", token],
    queryFn: getTotalStock,
    enabled: !!token,
  });

  return {
    products,
    totalStock,
    isError,
    error,
    isLoading,
    refetchProducts: refetch,
    refetchStock,
    createProduct,
    updateProduct,
    removeProduct,
    uploadImages,
    uploadImage: uploadImages,
    searchProductsByName,
    searchProductsByCategoria,
    serchProductsByPrecio,
  };
}

export default useProducts;