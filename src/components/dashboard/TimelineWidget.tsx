import { Calendar, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

interface WidgetProps {
    size?: string;
}

export function TimelineWidget({ size = '1x2' }: WidgetProps) {
    const isCompact = size === '1x1';

    return (
        <div className="glass-panel p-6 border-l-4 border-l-brand-secondary h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h3 className={`font-semibold flex items-center gap-2 text-white ${isCompact ? 'text-sm' : 'text-xl'}`}>
                    <Calendar className="text-brand-secondary" size={isCompact ? 16 : 22} />
                    {isCompact ? 'Cronograma' : 'Cronograma IA'}
                </h3>
                {!isCompact && (
                    <button className="text-slate-500 hover:text-white transition-colors">
                        <MoreHorizontal size={16} />
                    </button>
                )}
            </div>

            <div className="relative flex-1 space-y-6 before:absolute before:inset-y-2 before:left-[7px] before:w-[1px] before:bg-gradient-to-b before:from-brand-secondary before:to-transparent before:opacity-20 translate-x-1">

                {/* Item Current */}
                <div className="relative pl-6">
                    <span className="absolute left-0 top-1.5 w-3.5 h-3.5 bg-brand-secondary rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)] border-2 border-black z-10 animate-pulse"></span>
                    <p className="text-[10px] text-brand-secondary font-mono mb-0.5 uppercase">Urgente • Hoje</p>
                    <h4 className="text-sm font-medium text-white">Contrato: Produtor Executivo</h4>
                    {!isCompact && <p className="text-xs text-slate-400 mt-1">Enviar minuta padrão PJ para análise jurídica.</p>}
                </div>

                {/* Item Next (Esconder de 1x1 se precisar economizar espaço, mas cabe 2 itens) */}
                <div className="relative pl-6 opacity-90">
                    <span className="absolute left-[3px] top-2 w-2 h-2 bg-slate-600 rounded-full border border-black z-10 transition-colors group-hover:bg-white"></span>
                    <p className="text-[10px] text-slate-500 font-mono mb-0.5">+5 DIAS (24/FEV)</p>
                    <h4 className="text-sm font-medium text-slate-200">Definição Hoteleira</h4>
                    {!isCompact && <p className="text-xs text-slate-500 mt-1">Cotar 3 opções 4 estrelas (Regra Edital).</p>}
                </div>

                {/* Item Future (Esconder no compacto) */}
                {!isCompact && (
                    <div className="relative pl-6 opacity-60">
                        <span className="absolute left-[3px] top-2 w-2 h-2 bg-slate-700 rounded-full border border-black z-10"></span>
                        <p className="text-[10px] text-slate-500 font-mono mb-0.5">10/MAR</p>
                        <h4 className="text-sm font-medium text-slate-200">Logística Aérea</h4>
                        <p className="text-xs text-slate-500 mt-1">Emitir passagens Artistas Headliners.</p>
                    </div>
                )}
            </div>

            {!isCompact && (
                <Link href="/projects/festival-jazz" className="w-full mt-auto py-2 rounded border border-white/10 hover:bg-white/5 text-xs text-slate-400 hover:text-white transition-colors text-center block">
                    Ver Gantt Completo
                </Link>
            )}
        </div>
    );
}
