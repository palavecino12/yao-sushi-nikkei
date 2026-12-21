import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { OrderFloatingCart } from "@/components/order/OrderFloatingCart";
import { OrderProvider } from "@/components/order/OrderProvider";
import { site } from "@/data/site";
import "./globals.css";

// Para cambiar la tipografía de los títulos, modificá solo este bloque.
const displayFont = localFont({
  src: "../fonts/lilita-one-latin-400-normal.woff2",
  variable: "--font-lilita",
});

const bodyFont = localFont({
  src: [
    { path: "../fonts/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-AR"
      data-scroll-behavior="smooth"
      className={`${displayFont.variable} ${bodyFont.variable} antialiased`}
    >
      <body>
        <MotionProvider>
          <OrderProvider>
            <SiteHeader />
            {children}
            <OrderFloatingCart />
          </OrderProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
