import { useState } from "react";
import { AuthContext } from "../contexts/auth";
import axios from "axios";
import { jwtDecode } from "jwt-decode";


// URL del backend desde Vite
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";


if (!import.meta.env.VITE_API_URL) {
  console.warn(
    "VITE_API_URL no definida. Revisa tus variables de entorno."
  );
}


// Función para verificar expiración de JWT
function isExpired(exp) {
  return Date.now() / 1000 > exp;
}


// Función para decodificar el JWT y obtener datos del usuario
function getUser(token) {
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    if (isExpired(decoded.exp)) {
      localStorage.removeItem("token");
      return null;
    }

    return {
      id: decoded.id,
      usuario: decoded.usuario,
      name: decoded.name,
      apellido: decoded.apellido,
      telefono: decoded.telefono || "",
      rol: decoded.rol,
    };
  } catch (error) {
    console.error("Error decoding JWT:", error);
    localStorage.removeItem("token");
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => getUser(localStorage.getItem("token")));
  const [wasAuthenticated, setWasAuthenticated] = useState(false);
  const [errorLogin, setErrorLogin] = useState(null);

  // Si el token inicial estaba vencido, getUser ya lo borró de localStorage; sincronizamos el estado
  if (token && !user) {
    setToken(null);
  }

  // Ahora isAuthenticated devuelve true SOLO si hay un usuario válido y con token vigente
  const isAuthenticated = () => !!user;

  const login = async (userData) => {
    setErrorLogin(null);
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, userData);

      const newToken = response.data.token;

      // Guardar en localStorage Y en el estado
      localStorage.setItem("token", newToken);
      console.log("TOKEN GUARDADO:", localStorage.getItem("token"));
      setToken(newToken);

      const loggedUser = getUser(newToken);
      setUser(loggedUser);
      setWasAuthenticated(true);
    } catch (error) {
      console.error("Login error:", error);
      setErrorLogin(error.response?.data?.message || "Error al iniciar sesión");
    }
  };

  const registerUser = async (userData) => {
    setErrorLogin(null);
    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, userData);
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Error registrando usuario:", error);
      const message = error.response?.data?.message || "Error al registrar usuario";
      setErrorLogin(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    setWasAuthenticated(false);
  };

  const authValue = {
    token,
    isAuthenticated,
    user,
    login,
    registerUser,
    logout,
    wasAuthenticated,
    errorLogin,
  };

  return <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>;
};