import { Music, TrendingUp, Zap } from 'lucide-react';

interface WidgetProps {
    size?: string;
}

export function ScoreWidget({ size = '1x1' }: WidgetProps) {
    const isCompact = size === '1x1';
    const isWide = size === '2x1';

    return (
        <div className={`glass-panel p-6 border border-white/5 hover:border-brand-primary/30 transition-all h-full cursor-pointer flex flex-col justify-between group`}>
            <div className="flex justify-between items-start mb-2 h-8">
                <h3 className={`font-semibold flex items-center gap-2 text-white ${isCompact ? 'text-sm' : 'text-lg'}`}>
                    <Music size={isCompact ? 16 : 20} className="text-slate-400 group-hover:text-brand-primary transition-colors" />
                    {isCompact ? 'Score' : 'StageScore™'}
                </h3>
                <TrendingUp size={isCompact ? 16 : 20} className="text-emerald-400 animate-pulse" />
            </div>

            <div className={`flex items-center ${isCompact ? 'justify-between' : 'gap-4'} mb-4`}>
                <div className={`${isCompact ? 'w-10 h-10 text-xl' : 'w-14 h-14 text-2xl'} rounded-xl bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-primary/20 transition-all`}>
                    94
                </div>

                {(!isCompact || isWide) && (
                    <div>
                        <p className="font-bold text-lg text-white leading-tight">Djonga</p>
                        <div className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 w-fit mt-1">
                            <Zap size={10} fill="currentColor" />
                            <span>Alta Procura</span>
                        </div>
                    </div>
                )}
            </div>

            {!isCompact && (
                <div className="space-y-2 border-t border-white/5 pt-3">
                    <div className="flex justify-between text-xs items-center text-slate-400">
                        <span>Engajamento Mensal</span>
                        <span className="text-emerald-400 font-mono font-bold">+15%</span>
                    </div>
                    <div className="flex justify-between text-xs items-center text-slate-400">
                        <span>Cachê Médio</span>
                        <span className="text-white font-mono">R$ 120k</span>
                    </div>
                </div>
            )}
        </div>
    );
}
