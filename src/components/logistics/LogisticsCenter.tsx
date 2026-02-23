"use client";

import { useState, useEffect } from 'react';
import {
    Plane,
    MapPin,
    Hotel,
    AlertTriangle,
    Calendar,
    MoreVertical,
    Truck,
    Search,
    Users,
    Clock,
    Zap,
    CheckCircle2,
    XCircle,
    AlertCircle
} from 'lucide-react';
import { projectService } from '@/lib/projectService';
import { Project, LogisticsItem } from '@/types/project';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface LogisticsDashboardItem extends LogisticsItem {
    projectId: string;
    projectName: string;
}

export function LogisticsCenter() {
    const [activeTab, setActiveTab] = useState('global');
    const [projects, setProjects] = useState<Project[]>([]);
    const [allTravels, setAllTravels] = useState<LogisticsDashboardItem[]>([]);

    // Efeito para carregar e achatar os dados de logística
    useEffect(() => {
        projectService.getAll().then(data => {
            setProjects(data);

            // Extrai todas as viagens de todos os projetos
            const travels: LogisticsDashboardItem[] = [];
            data.forEach(p => {
                if (p.logistics?.travels) {
                    p.logistics.travels.forEach(t => {
                        travels.push({
                            ...t,
                            projectId: p.id,
                            projectName: p.name
                        });
                    });
                }
            });

            // Ordena por data (mais próximo primeiro)
            travels.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setAllTravels(travels);
        });
    }, []);

    // Métricas Rápidas
    const totalFlights = allTravels.filter(t => t.type === 'flight').length;
    const pendingIssues = allTravels.filter(t => t.status === 'pending' || t.status === 'booked' && new Date(t.date).getTime() - new Date().getTime() < 86400000 * 7).length; // Pendente ou Reservado < 7 dias
    const activeCities = new Set(allTravels.map(t => t.destination)).size;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* KPIs Logísticos */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                <div className="glass-panel p-5 border-l-4 border-l-brand-primary">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <Plane size={14} className="text-brand-primary" /> Trechos Totais
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">{totalFlights + allTravels.filter(t => t.type !== 'flight').length}</p>
                    <span className="text-xs text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded border border-brand-primary/20">
                        {totalFlights} Aéreos
                    </span>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-rose-500 relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-5">
                        <AlertTriangle size={80} />
                    </div>
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <AlertCircle size={14} className="text-rose-500" /> Atenção Necessária
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">{pendingIssues}</p>
                    <span className="text-xs text-rose-400">Emissões Pendentes (7 dias)</span>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-brand-secondary">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <MapPin size={14} className="text-brand-secondary" /> Cidades Ativas
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">{activeCities || 0}</p>
                    <span className="text-xs text-slate-500">Operação Simultânea</span>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-emerald-500">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <Users size={14} className="text-emerald-500" /> Pax Movimentados
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">
                        {allTravels.reduce((acc, t) => acc + t.paxCount, 0)}
                    </p>
                    <span className="text-xs text-emerald-400">Equipe & Artistas</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Coluna Principal: Lista de Próximos Embarques */}
                <div className="lg:col-span-2 space-y-4 md:space-y-6">

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/5 p-3 md:p-4 rounded-xl border border-white/5 gap-4">
                        <div className="flex gap-4">
                            <button
                                onClick={() => setActiveTab('global')}
                                className={`text-sm font-bold transition-colors ${activeTab === 'global' ? 'text-white' : 'text-slate-500 hover:text-white'}`}
                            >
                                Todos os Embarques
                            </button>
                            <button
                                onClick={() => setActiveTab('cargo')}
                                className={`text-sm font-bold transition-colors ${activeTab === 'cargo' ? 'text-white' : 'text-slate-500 hover:text-white'}`}
                            >
                                Cargas & Cenário
                            </button>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                            <input
                                type="text"
                                placeholder="Buscar voo, cidade ou pax..."
                                className="bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-primary w-64"
                            />
                        </div>
                    </div>

                    {allTravels.length === 0 ? (
                        <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-xl">
                            <Plane size={48} className="mx-auto text-slate-600 mb-4 opacity-50" />
                            <h3 className="text-xl font-bold text-slate-500 mb-2">Sem viagens programadas</h3>
                            <p className="text-slate-600 mb-6">Cadastre a logística dentro de cada projeto para ver o painel global.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {allTravels.map((t) => (
                                <div key={t.id} className="glass-panel p-4 border border-white/5 hover:border-brand-primary/30 transition-all group relative overflow-hidden">

                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg 
                                          ${t.type === 'flight' ? 'bg-sky-500/10 text-sky-400' :
                                                    t.type === 'van' ? 'bg-emerald-500/10 text-emerald-400' :
                                                        'bg-amber-500/10 text-amber-400'}`}>
                                                {t.type === 'flight' ? <Plane size={18} /> : t.type === 'van' ? <Truck size={18} /> : <Truck size={18} />}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">{t.projectName}</span>
                                                    {t.status === 'pending' && <AlertTriangle size={12} className="text-rose-500" />}
                                                </div>
                                                <h4 className="font-bold text-white text-lg flex items-center gap-2">
                                                    {t.origin.split(' ')[0]} <span className="text-slate-600">➝</span> {t.destination.split(' ')[0]}
                                                </h4>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-white leading-none mb-1">
                                                {format(new Date(t.date), 'dd')}
                                                <span className="text-xs text-slate-500 font-normal uppercase ml-1 block">{format(new Date(t.date), 'MMM', { locale: ptBR })}</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 text-xs text-slate-300 bg-white/5 p-3 rounded-lg">
                                        <div>
                                            <span className="block text-slate-500 uppercase text-[10px] mb-0.5">Horário</span>
                                            <span className="font-mono text-white flex items-center gap-1"><Clock size={12} /> {t.time}</span>
                                        </div>
                                        <div>
                                            <span className="block text-slate-500 uppercase text-[10px] mb-0.5">Passageiros</span>
                                            <span className="font-mono text-white flex items-center gap-1"><Users size={12} /> {t.paxCount}</span>
                                        </div>
                                        <div>
                                            <span className="block text-slate-500 uppercase text-[10px] mb-0.5">Status</span>
                                            <span className={`font-bold uppercase ${t.status === 'issued' ? 'text-emerald-400' :
                                                t.status === 'booked' ? 'text-blue-400' :
                                                    'text-rose-400'
                                                }`}>
                                                {t.status === 'booked' ? 'Reservado' : t.status === 'issued' ? 'Emitido' : 'Pendente'}
                                            </span>
                                        </div>
                                        <div className="flex justify-end items-center">
                                            <button className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded transition-colors">
                                                Gerenciar
                                            </button>
                                        </div>
                                    </div>

                                </div>
                            ))}
                        </div>
                    )}

                </div>

                {/* Sidebar: Inteligência Artificial Logística */}
                <div className="space-y-6">

                    <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-xl p-6 relative overflow-hidden animate-pulse-glow">
                        <div className="absolute right-0 top-0 p-3 opacity-10">
                            <Zap size={100} className="text-brand-primary transform rotate-12" />
                        </div>
                        <h3 className="text-sm font-bold text-brand-primary mb-2 flex items-center gap-2">
                            <Zap size={16} /> StageSync AI Logistics
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed mb-4 relative z-10">
                            Detectei um possível gargalo: O voo para Salvador (15/05) tem apenas 2h de intervalo para passagem de som. O trânsito em Salvador costuma ser intenso nesse horário.
                        </p>
                        <button className="w-full text-xs bg-brand-primary hover:bg-brand-primary/90 text-white px-3 py-2 rounded transition-colors shadow-lg relative z-10">
                            Ver Plano de Contingência
                        </button>
                    </div>

                    <div className="glass-panel p-5">
                        <h3 className="text-sm font-semibold text-white mb-4">Mapa de Parceiros Locais</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors cursor-pointer border border-transparent hover:border-white/10">
                                <div className="bg-slate-800 p-2 rounded text-slate-400"><Truck size={16} /></div>
                                <div>
                                    <p className="text-sm font-bold text-white">Recife: TransVIP</p>
                                    <p className="text-[10px] text-emerald-400 flex items-center gap-1"><CheckCircle2 size={10} /> Contrato Ativo</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors cursor-pointer border border-transparent hover:border-white/10">
                                <div className="bg-slate-800 p-2 rounded text-slate-400"><Hotel size={16} /></div>
                                <div>
                                    <p className="text-sm font-bold text-white">Salvador: Rede Wish</p>
                                    <p className="text-[10px] text-emerald-400 flex items-center gap-1"><CheckCircle2 size={10} /> Desconto Parceiro (15%)</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel p-5 border-l-4 border-l-rose-500">
                        <h3 className="text-sm font-bold text-rose-500 flex items-center gap-2 mb-2">
                            <AlertCircle size={16} /> Alertas de Mercado
                        </h3>
                        <ul className="space-y-2">
                            <li className="text-xs text-slate-300 pb-2 border-b border-white/5">
                                Greve de Aeroviários prevista para 12/05 em GRU.
                            </li>
                            <li className="text-xs text-slate-300">
                                Alta ocupação hoteleira em Recife (São João).
                            </li>
                        </ul>
                    </div>

                </div>

            </div>
        </div>
    );
}
