import { Construction, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface UnderConstructionProps {
    title: string;
    description?: string;
}

export default function UnderConstruction({ title, description = "Estamos finalizando os últimos detalhes deste módulo." }: UnderConstructionProps) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center animate-in fade-in zoom-in duration-500">
            <div className="p-6 bg-brand-primary/10 rounded-full mb-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-brand-primary/20 animate-ping rounded-full opacity-20"></div>
                <Construction size={64} className="text-brand-primary relative z-10" />
            </div>

            <h1 className="text-4xl font-bold text-white mb-2">{title}</h1>
            <p className="text-slate-400 max-w-md mb-8 leading-relaxed">
                {description} <br />
                Este recurso estará disponível na próxima atualização do <strong>StageSync Pro</strong>.
            </p>

            <div className="flex gap-4">
                <Link
                    href="/"
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors border border-white/10 flex items-center gap-2"
                >
                    <ArrowLeft size={18} /> Voltar ao Dashboard
                </Link>
                <button className="px-6 py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg font-bold shadow-lg shadow-brand-primary/20 transition-transform active:scale-95">
                    Notificar-me quando lançar
                </button>
            </div>
        </div>
    );
}
