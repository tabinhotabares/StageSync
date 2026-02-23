"use client";

import {
  Zap,
} from 'lucide-react';
import Link from 'next/link';

// Componente de Grid Interativo
import { DashboardGrid } from '@/components/dashboard/DashboardGrid';

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-700 pb-10">

      {/* Header Section */}
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-slate-400 text-sm font-medium uppercase tracking-widest mb-1">
            Visão Geral
          </h2>
          <h1 className="text-4xl font-bold">Painel de <span className="text-gradient">Controle</span>.</h1>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <Link href="/projects/new" className="bg-brand-primary hover:bg-brand-primary/90 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-brand-primary/20 flex items-center gap-2 w-full md:w-auto justify-center">
            <Zap size={18} />
            Novo Projeto via IA
          </Link>
        </div>
      </header>

      {/* Grid Interativo Modular */}
      <DashboardGrid />

    </div>
  );
}
