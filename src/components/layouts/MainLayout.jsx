import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../Navbar";
import { Footer } from "../Footer";
import CartPage from "../../pages/CartPage";
import WhatsAppButton from "../WhatsAppButton";

const MainLayout = () => {
  const [showCart, setShowCart] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar onOpenCart={() => setShowCart(true)} />

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      
      <Footer />

      <CartPage isOpen={showCart} onClose={() => setShowCart(false)} />

      <WhatsAppButton />
    </div>
  );
};

export default MainLayout;