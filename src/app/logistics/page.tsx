"use client";
import React from 'react';
import { LogisticsCenter } from '@/components/logistics/LogisticsCenter';
import { Truck } from 'lucide-react';

export default function LogisticsPage() {
    return (
        <div className="max-w-7xl mx-auto pb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-xl md:text-3xl font-bold text-white mb-1 md:mb-2 flex items-center gap-3">
                        <Truck className="text-brand-secondary" size={24} /> Central de Logística Global
                    </h1>
                    <p className="text-xs md:text-sm text-slate-400">
                        Monitore deslocamentos e emissões em tempo real.
                    </p>
                </div>
                <button className="w-full md:w-auto px-4 py-2 bg-white/5 border border-white/10 text-slate-300 rounded-lg hover:text-white transition-colors text-xs md:text-sm">
                    Exportar Relatório Global
                </button>
            </div>

            <LogisticsCenter />
        </div>
    );
}
