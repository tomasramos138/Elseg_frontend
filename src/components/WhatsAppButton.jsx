import React from "react";
import "./WhatsAppButton.css";

const WHATSAPP_NUMBER = import.meta.env.WHATSAPP_NUMBER;
const DEFAULT_MESSAGE = "Hola! Quisiera hacer una consulta.";

const WhatsAppButton = ({
  phone = WHATSAPP_NUMBER,
  message = DEFAULT_MESSAGE,
}) => {
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float-btn"
      aria-label="Contactar por WhatsApp"
      title="Escribinos por WhatsApp"
    >
      <svg
        viewBox="0 0 32 32"
        width="30"
        height="30"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.2 28.8l6.584-1.682a12.74 12.74 0 0 0 6.22 1.616h.006c7.058 0 12.798-5.74 12.798-12.8 0-3.42-1.332-6.636-3.75-9.054A12.716 12.716 0 0 0 16.004 3.2zm0 23.386h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.23-3.908.998 1.044-3.81-.252-.402a10.575 10.575 0 0 1-1.622-5.662c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.106 7.506 3.112a10.548 10.548 0 0 1 3.106 7.51c0 5.856-4.764 10.582-10.612 10.582zm5.826-7.954c-.32-.16-1.888-.932-2.18-1.038-.292-.106-.506-.16-.718.16-.214.32-.824 1.038-1.01 1.252-.186.212-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.586-.95-.848-1.592-1.894-1.778-2.214-.186-.32-.02-.492.14-.652.144-.144.32-.372.48-.558.16-.186.212-.32.32-.532.106-.214.054-.4-.026-.56-.08-.16-.718-1.732-.984-2.372-.26-.622-.522-.538-.718-.548l-.612-.01c-.212 0-.558.08-.85.4-.292.32-1.116 1.092-1.116 2.662 0 1.57 1.142 3.088 1.302 3.3.16.214 2.248 3.432 5.446 4.812.76.328 1.354.524 1.818.672.764.242 1.46.208 2.01.126.614-.092 1.888-.772 2.154-1.518.266-.744.266-1.384.186-1.518-.08-.132-.292-.212-.612-.372z" />
      </svg>
    </a>
  );
};

export default WhatsAppButton;