import type { Metadata } from "next";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RouteBodyClass from "./components/RouteBodyClass";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freya | Color, a tu manera",
  description: "Maquillaje para sentirlo todo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-bone text-ink antialiased">
        <RouteBodyClass />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}