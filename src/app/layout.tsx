import type { Metadata, Viewport } from "next";
import "@fontsource/outfit/300.css";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/cormorant-garamond/500.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CarritoProvider } from "@/components/carrito/CarritoProvider";
import { CarritoPanel } from "@/components/carrito/CarritoPanel";
import { Asistente } from "@/components/asistente/Asistente";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Tu Hogar con Estilo | Decoración para tu casa",
    template: "%s | Tu Hogar con Estilo",
  },
  description: "Jarrones, almohadones, lámparas y plantas elegidos a mano para cada rincón de tu casa. Pedidos por WhatsApp, envíos en Uruguay.",
  openGraph: { locale: "es_UY", siteName: "Tu Hogar con Estilo", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#2a2a2a",
};

/*
  Roda antes de a página aparecer: marca que há JavaScript (para a animação
  do título) e reaplica a luz apagada, se a pessoa deixou assim da última vez.
*/
const SCRIPT_INICIO = `try{var d=document.documentElement;d.classList.add("js");if(localStorage.getItem("thce-luz")==="apagada")d.classList.add("night")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-UY" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_INICIO }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">
          Saltar al contenido
        </a>
        <CarritoProvider>
          <Header />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer />
          <CarritoPanel />
          <Asistente />
        </CarritoProvider>
      </body>
    </html>
  );
}
