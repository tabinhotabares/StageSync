import { AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface WidgetProps {
    size?: string;
}

export function FiscalWidget({ size = '3x1' }: WidgetProps) {
    const isCompact = size === '1x1';

    return (
        <div className={`glass-panel p-6 border-l-4 border-l-rose-500 h-full flex flex-col justify-between ${isCompact ? 'bg-rose-500/10' : ''}`}>
            <div className="flex items-start gap-4">
                {!isCompact && (
                    <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500 shrink-0">
                        <AlertCircle size={24} />
                    </div>
                )}

                <div className="flex-1">
                    <h3 className={`font-semibold text-white ${isCompact ? 'text-sm mb-2 flex items-center gap-2' : 'text-base mb-1'}`}>
                        {isCompact && <AlertCircle size={16} className="text-rose-500" />}
                        Alerta Fiscal
                    </h3>

                    {!isCompact && (
                        <p className="text-sm text-slate-400 mb-3 leading-relaxed">
                            O projeto <span className="text-white font-medium">"Festival de Jazz"</span> está destinando <span className="text-rose-400 font-bold">22%</span> para custos administrativos. Teto Rouanet: 20%.
                        </p>
                    )}

                    {isCompact ? (
                        <div className="text-center">
                            <span className="text-3xl font-bold text-rose-500">22%</span>
                            <p className="text-[10px] text-rose-400 uppercase font-bold">Risco de Glosa</p>
                        </div>
                    ) : (
                        <>
                            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2">
                                <div className="bg-rose-500 h-full rounded-full w-[92%] animate-pulse"></div>
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-500 font-mono mb-4">
                                <span>R$ 185.000 Gastos</span>
                                <span>Limite: R$ 200.000</span>
                            </div>
                        </>
                    )}

                    {!isCompact && (
                        <div className="flex flex-wrap gap-2">
                            <Link href="/projects/festival-jazz" className="text-xs bg-rose-500/10 text-rose-400 px-3 py-1.5 rounded border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-colors flex items-center gap-1">
                                Resolver Agora <ArrowRight size={12} />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
