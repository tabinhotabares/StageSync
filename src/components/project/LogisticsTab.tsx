import { useState } from 'react';
import {
    Plane,
    Hotel,
    MapPin,
    Calendar,
    Truck,
    CheckCircle2,
    Clock,
    AlertCircle,
    Plus,
    ChevronDown,
    User,
    Users,
    Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Project, LogisticsItem, AccommodationItem } from '@/types/project';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface LogisticsTabProps {
    project: Project;
}

export function LogisticsTab({ project }: LogisticsTabProps) {
    const [activeSection, setActiveSection] = useState<'timeline' | 'travel' | 'map'>('travel');

    // Dados Reais do Projeto
    const travels = project.logistics?.travels || [];
    const hotels = project.logistics?.accommodations || [];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'issued': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
            case 'booked': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            case 'pending': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
            default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'issued': return 'Emitido';
            case 'booked': return 'Reservado';
            case 'pending': return 'Pendente';
            default: return status;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Sub-Header de Logística */}
            <div className="flex gap-4 border-b border-white/5 pb-4 overflow-x-auto">
                <button
                    onClick={() => setActiveSection('travel')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border
                        ${activeSection === 'travel'
                            ? 'bg-brand-primary/10 border-brand-primary text-white'
                            : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
                >
                    <Plane size={16} /> Viagens & Hospedagem
                </button>
                <button
                    onClick={() => setActiveSection('timeline')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border
                        ${activeSection === 'timeline'
                            ? 'bg-brand-primary/10 border-brand-primary text-white'
                            : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
                >
                    <Calendar size={16} /> Cronograma (Gantt)
                </button>
                <button
                    onClick={() => setActiveSection('map')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border
                        ${activeSection === 'map'
                            ? 'bg-brand-primary/10 border-brand-primary text-white'
                            : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
                >
                    <MapPin size={16} /> Mapa da Turnê
                </button>
            </div>

            <AnimatePresence mode="wait">

                {activeSection === 'travel' && (
                    <motion.div
                        key="travel"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                    >
                        {/* Coluna 1: Deslocamentos */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Plane className="text-brand-secondary" size={20} />
                                    Aéreos & Terrestres
                                </h3>
                                <button className="text-xs bg-brand-primary hover:bg-brand-primary/90 text-white px-3 py-1.5 rounded flex items-center gap-1 transition-colors">
                                    <Plus size={14} /> Novo Trecho
                                </button>
                            </div>

                            {travels.length === 0 ? (
                                <div className="glass-panel p-8 text-center border-dashed border-2 border-slate-700 bg-transparent flex flex-col items-center">
                                    <Sparkles size={32} className="text-brand-primary mb-2 opacity-50" />
                                    <h4 className="text-slate-400 font-bold mb-1">Nenhuma viagem cadastrada</h4>
                                    <p className="text-xs text-slate-500 mb-4 max-w-[200px]">
                                        A IA detectou que este projeto ocorre em múltiplos locais.
                                    </p>
                                    <button className="text-xs text-brand-primary hover:underline font-bold">
                                        Gerar Sugestões de Voo
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {travels.map((item) => (
                                        <div key={item.id} className="glass-panel p-4 border border-white/5 hover:border-white/10 transition-all group relative overflow-hidden">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-slate-700 to-transparent"></div>

                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex items-center gap-2">
                                                    {item.type === 'flight' && <Plane size={16} className="text-sky-400" />}
                                                    {item.type === 'van' && <Truck size={16} className="text-emerald-400" />}
                                                    {item.type === 'cargo' && <Truck size={16} className="text-amber-400" />}
                                                    <span className="text-xs font-mono text-slate-500 bg-white/5 px-1.5 rounded uppercase">{item.type}</span>
                                                </div>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${getStatusColor(item.status)}`}>
                                                    {getStatusLabel(item.status)}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="text-right flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-white truncate" title={item.origin}>{item.origin.split('(')[0]}</p>
                                                    <p className="text-xs text-slate-400 font-mono">{item.time}</p>
                                                </div>
                                                <div className="flex flex-col items-center px-2 shrink-0">
                                                    <p className="text-[10px] text-slate-500 mb-0.5">
                                                        {item.date ? format(new Date(item.date), 'dd/MM') : '--/--'}
                                                    </p>
                                                    <div className="w-16 h-px bg-slate-600 relative">
                                                        <div className="absolute right-0 -top-0.5 w-1 h-1 bg-slate-400 rounded-full"></div>
                                                    </div>
                                                </div>
                                                <div className="text-left flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-white truncate" title={item.destination}>{item.destination.split('(')[0]}</p>
                                                    <p className="text-xs text-slate-400 font-mono">Chegada</p>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
                                                <div className="flex items-center gap-1 text-xs text-slate-500">
                                                    <User size={12} />
                                                    {item.paxCount > 0 ? `${item.paxCount} Passageiros` : 'Carga'}
                                                </div>
                                                <button className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
                                                    Ver Detalhes <ChevronDown size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Coluna 2: Hospedagem */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Hotel className="text-brand-accent" size={20} />
                                    Rooming List (Hotéis)
                                </h3>
                                <button className="text-xs bg-white/5 hover:bg-white/10 text-white border border-white/10 px-3 py-1.5 rounded flex items-center gap-1 transition-colors">
                                    <Plus size={14} /> Reservar
                                </button>
                            </div>

                            {hotels.length === 0 ? (
                                <div className="glass-panel p-8 text-center border-dashed border-2 border-slate-700 bg-transparent flex flex-col items-center">
                                    <Hotel size={32} className="text-brand-accent mb-2 opacity-50" />
                                    <h4 className="text-slate-400 font-bold mb-1">Sem hotéis reservados</h4>
                                    <p className="text-xs text-slate-500 mb-4 max-w-[250px]">
                                        Temos parcerias com redes hoteleiras que aceitam faturamento direto.
                                    </p>
                                    <button className="text-xs text-brand-accent hover:underline font-bold">
                                        Cotar Hospedagem
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {hotels.map((hotel) => (
                                        <div key={hotel.id} className="glass-panel p-5 border border-white/5 hover:border-white/10 transition-all">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <p className="text-xs text-brand-accent font-bold uppercase mb-1">{hotel.city}</p>
                                                    <h4 className="text-lg font-bold text-white">{hotel.hotelName}</h4>
                                                </div>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${getStatusColor(hotel.status)}`}>
                                                    {getStatusLabel(hotel.status)}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 mb-4 bg-white/5 p-3 rounded-lg">
                                                <div>
                                                    <p className="text-[10px] text-slate-500 uppercase">Check-in</p>
                                                    <p className="text-sm font-mono text-white flex items-center gap-2">
                                                        <Calendar size={12} className="text-slate-400" />
                                                        {hotel.checkIn ? format(new Date(hotel.checkIn), 'dd/MM/yyyy') : '--'}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] text-slate-500 uppercase">Check-out</p>
                                                    <p className="text-sm font-mono text-white">
                                                        {hotel.checkOut ? format(new Date(hotel.checkOut), 'dd/MM/yyyy') : '--'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between text-xs text-slate-300">
                                                <div className="flex items-center gap-3">
                                                    {/* Simulação de quartos baseada em regras de negócio (não está no tipo por enquanto) */}
                                                    <span className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded">
                                                        <User size={12} /> Vários Quartos
                                                    </span>
                                                </div>
                                                <button className="text-slate-400 hover:text-white hover:underline">
                                                    Baixar Voucher
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Card Alerta de IA Mockado - Só aparece se houver hotéis */}
                                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex gap-3 animate-in slide-in-from-bottom-2">
                                        <AlertCircle className="text-rose-500 mt-1 shrink-0" size={20} />
                                        <div>
                                            <h4 className="text-sm font-bold text-rose-500">Alerta de Orçamento: Salvador</h4>
                                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                                A hospedagem em {hotels[0]?.city || 'Salvador'} está 15% acima da média para a época. Sugerimos renegociar ou buscar hotéis parceiros.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                    </motion.div>
                )}

                {activeSection !== 'travel' && (
                    <motion.div
                        key="placeholder"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="h-[400px] flex items-center justify-center bg-white/5 rounded-xl border border-dashed border-white/10"
                    >
                        <div className="text-center">
                            <Clock size={48} className="text-slate-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-500">Em Desenvolvimento</h3>
                            <p className="text-slate-600">O módulo de {activeSection === 'map' ? 'Mapa' : 'Gantt'} será liberado na versão Pro.</p>
                        </div>
                    </motion.div>
                )}

            </AnimatePresence>
        </div>
    );
}
