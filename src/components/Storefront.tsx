"use client";

import { usePathname } from "next/navigation";
import { OrderProvider } from "@/context/OrderContext";
import GlobalHeader from "./ui/GlobalHeader";
import FooterWrapper from "./ui/FooterWrapper";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartProvider } from "@/context/CartContext";
import { ToastContainer } from "./ToastContainer";
import CookieConsent from "./ui/CookieConsent";
import { CookieBanner } from "./CookieBanner";
import { CartDrawer } from "./CartDrawer";

export function Storefront({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/sumup/") || path === "/maintenance") {
    return (
      <CartProvider>
        <GlobalHeader />
        {children}
        <FooterWrapper />
        <CookieConsent />
        <ToastContainer />
      </CartProvider>
    );
  }

  return (
    <OrderProvider>
      <div className="storefront flex min-h-screen flex-col bg-[#faf6f0] text-[#1c1410]">
        <a href="#main-content" className="sr-only focus:not-sr-only">Skip to main content</a>
        <Navbar />
        <div id="main-content" className="flex-1">{children}</div>
        <Footer />
        <CookieBanner />
        <CartDrawer />
      </div>
    </OrderProvider>
  );
}
