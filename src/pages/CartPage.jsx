import { useContext, useState } from "react";
import { useCart } from "../hooks/useCart";
import { AuthContext } from "../contexts/auth";
import useProducts from "../hooks/useProducts";
import useMercadoPago from "../hooks/usemercadoPago";
import "./CartPage.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const resolveImageUrl = (img) => {
  if (!img || typeof img !== "string") return null;
  if (img.startsWith("http")) return img;
  if (img.startsWith("/public/")) return `${API_URL}${img}`;
  if (img.startsWith("public/")) return `${API_URL}/${img}`;
  return `${API_URL}/public/imagenes/${img.replace(/^\//, "")}`;
};

const formatMoney = (amount) =>
  Number(amount ?? 0).toLocaleString("es-AR", { minimumFractionDigits: 2 });

const CartPage = ({ isOpen, onClose }) => {
  const { cart = [], removeFromCart, updateQuantity, cartTotal, cartItemCount } = useCart();
  const { user } = useContext(AuthContext) || {};
  const { refetchProducts } = useProducts();
  const { createPreference } = useMercadoPago();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleMercadoPago = async () => {
    if (!cart.length) {
      setError("El carrito está vacío");
      return;
    }

    if (!user?.id) {
      setError("Debes iniciar sesión para realizar una compra");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const payload = {
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: Number(item.quantity),
          precio: Number(item.precio),
        })),
        clienteId: Number(user.id),
      };

      const response = await createPreference(payload);

      if (response?.init_point) {
        sessionStorage.setItem(
          "ventaPendiente",
          JSON.stringify({
            ventaId: response.ventaId,
            timestamp: new Date().toISOString(),
          })
        );
        window.location.href = response.init_point;
      } else {
        throw new Error(response?.error || "No se recibió un enlace de pago válido");
      }
    } catch (err) {
      if (err.message.includes("stock_insuficiente") || err.message.includes("Stock")) {
        setError("Algunos productos no tienen stock suficiente");
        await refetchProducts();
      } else if (err.message.includes("cliente")) {
        setError("Debes iniciar sesión para comprar");
      } else {
        setError(err.message || "Error al procesar la compra");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="cart-overlay" onClick={onClose} />
      <aside className="cart-slider">
        <div className="cart-header">
          <h2>Carrito de compras</h2>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Cerrar carrito"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <div className="cart-content">
          {error && <div className="alert alert-danger">{error}</div>}

          {cartItemCount === 0 ? (
            <div className="empty-cart-box">Tu carrito está vacío</div>
          ) : (
            <>
              <div className="cart-items-list">
                {cart.map((item) => {
                  const firstImage =
                    Array.isArray(item.imagenes) && item.imagenes.length > 0
                      ? item.imagenes[0]
                      : item.imagen;
                  const imgSrc = resolveImageUrl(firstImage);

                  return (
                    <div key={item.id} className="cart-item">
                      <div className="item-media">
                        {imgSrc ? (
                          <img src={imgSrc} alt={item.name} className="item-image" />
                        ) : (
                          <span className="item-no-img">Sin img</span>
                        )}
                      </div>

                      <div className="item-info">
                        <div className="item-top-row">
                          <h3 className="item-name">{item.name}</h3>
                          <button
                            type="button"
                            className="remove-item-btn"
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Eliminar producto"
                            title="Quitar producto"
                          >
                            &times;
                          </button>
                        </div>

                        <div className="item-unit-row">
                          <span className="unit-price">${formatMoney(item.precio)} c/u</span>
                          <span className="stock-info">
                            {item.quantity >= item.stock ? "Máx. disponible" : `Stock: ${item.stock}`}
                          </span>
                        </div>

                        <div className="item-bottom-row">
                          <div className="quantity-controls">
                            <button
                              type="button"
                              className="quantity-btn"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              −
                            </button>
                            <span className="quantity">{item.quantity}</span>
                            <button
                              type="button"
                              className="quantity-btn"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.stock}
                            >
                              +
                            </button>
                          </div>

                          <div className="item-price">
                            ${formatMoney(item.precio * item.quantity)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary">
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>${formatMoney(cartTotal)}</span>
                </div>

                <button
                  type="button"
                  className="checkout-btn"
                  onClick={handleMercadoPago}
                  disabled={isLoading || cartItemCount === 0}
                >
                  {isLoading ? "Procesando..." : "Proceder al pago"}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

export default CartPage;