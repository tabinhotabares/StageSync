import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StageSync | Gestão de Produção Cultural",
  description: "Plataforma inteligente para produtores executivos e artísticos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} antialiased`}>
        <div className="flex min-h-screen relative overflow-x-hidden">
          <Sidebar />
          <main className="flex-1 w-full lg:ml-64 p-4 md:p-8 mt-16 lg:mt-0 transition-all duration-300">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

