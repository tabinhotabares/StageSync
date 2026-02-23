"use client";

import React, { useState } from 'react';
import {
    CircleDollarSign,
    MapPin,
    Calendar,
    Users,
    BarChart,
    ArrowUpRight,
    Zap,
    CheckCircle2,
    AlertTriangle,
    Plus,
    X as XIcon,
    Edit2,
    Check,
    Trash2
} from 'lucide-react';
import { Project, ChecklistItem, BudgetItem } from '@/types/project';
import { projectService } from '@/lib/projectService';
import { budgetService } from '@/lib/budgetService';
import { aiService } from '@/lib/aiService';
import { ChevronDown, ChevronUp, FileWarning, HelpCircle, Sparkles } from 'lucide-react';

interface OverviewTabProps {
    project: Project;
}

export function OverviewTab({ project: initialProject }: OverviewTabProps) {
    const [project, setProject] = useState<Project>(initialProject);
    const [checklist, setChecklist] = useState<ChecklistItem[]>(initialProject.checklist || []);
    const [isAdding, setIsAdding] = useState(false);
    const [newItemText, setNewItemText] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');
    const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
    const [showPendencies, setShowPendencies] = useState(false);

    const isExecution = project.status === 'execution';

    // Carregar dados adicionais para análise de pendências
    React.useEffect(() => {
        const loadExtras = async () => {
            const items = await budgetService.getByProject(project.id);
            setBudgetItems(items);
        };
        loadExtras();
    }, [project.id]);

    // Cálculo dinâmico de pendências integrando IA
    const pendencies = React.useMemo(() => {
        const list: { category: string; item: string; severity: 'high' | 'medium' | 'low'; type?: 'ai' }[] = [];

        // 1. Auditoria de IA (IN 29/2026 & SALIC)
        const aiAudit = aiService.analyzeBudget(project, budgetItems);

        aiAudit.violations.forEach(v => {
            list.push({ category: 'Legal/Documental', item: v, severity: 'high', type: 'ai' });
        });

        aiAudit.warnings.forEach(w => {
            list.push({ category: 'Sugestão IA', item: w, severity: 'medium', type: 'ai' });
        });

        // 2. Orçamento (Interno)
        const pendingReviews = budgetItems.filter(i => i.status === 'pending_review');
        if (pendingReviews.length > 0 && budgetItems.length > 0) {
            list.push({ category: 'Orçamento', item: `${pendingReviews.length} rubricas aguardando revisão oficial.`, severity: 'high' });
        }

        // 3. Equipe
        if (!project.team || project.team.length === 0) {
            list.push({ category: 'Equipe', item: 'Nenhum membro da equipe cadastrado no projeto.', severity: 'medium' });
        }

        // 4. Checklist
        const uncompletedChecklist = checklist.filter(c => !c.completed);
        if (uncompletedChecklist.length > 0) {
            list.push({ category: 'Checklist', item: `${uncompletedChecklist.length} tarefas do checklist inicial pendentes.`, severity: 'low' });
        }

        // 5. Datas
        if (!project.startDate || !project.endDate) {
            list.push({ category: 'Cronograma', item: 'Datas de início ou fim não definidas.', severity: 'high' });
        }

        return list;
    }, [budgetItems, project, checklist]);

    const getPendencyColor = () => {
        if (pendencies.some(p => p.severity === 'high')) return 'text-rose-500 border-l-rose-500 bg-rose-500/5';
        if (pendencies.length > 0) return 'text-amber-500 border-l-amber-500 bg-amber-500/5';
        return 'text-emerald-500 border-l-emerald-500 bg-emerald-500/5';
    };

    const saveChecklist = async (newChecklist: ChecklistItem[]) => {
        try {
            await projectService.update(project.id, { checklist: newChecklist });
        } catch (error) {
            console.error("Erro ao salvar checklist:", error);
        }
    };

    const toggleItem = async (id: string) => {
        const newChecklist = checklist.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        );
        setChecklist(newChecklist);
        await saveChecklist(newChecklist);
    };

    const addItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItemText.trim()) return;

        const newItem: ChecklistItem = {
            id: Math.random().toString(36).substr(2, 9),
            text: newItemText,
            completed: false
        };

        const newChecklist = [...checklist, newItem];
        setChecklist(newChecklist);
        setNewItemText('');
        setIsAdding(false);
        await saveChecklist(newChecklist);
    };

    const removeItem = async (id: string) => {
        const newChecklist = checklist.filter(item => item.id !== id);
        setChecklist(newChecklist);
        await saveChecklist(newChecklist);
    };

    const startEditing = (item: ChecklistItem) => {
        setEditingId(item.id);
        setEditText(item.text);
    };

    const saveEdit = async () => {
        if (!editingId) return;
        const newChecklist = checklist.map(item =>
            item.id === editingId ? { ...item, text: editText } : item
        );
        setChecklist(newChecklist);
        setEditingId(null);
        await saveChecklist(newChecklist);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">

            {/* Cards de KPIs Principais */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-panel p-5 border-l-4 border-l-brand-primary">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <CircleDollarSign size={14} className="text-brand-primary" /> Captado Total
                    </span>
                    <p className="text-2xl font-bold text-white mb-2">
                        {project.budget.raised.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                    <span className="text-xs text-brand-primary px-1.5 py-0.5 bg-brand-primary/10 rounded border border-brand-primary/20">
                        {Math.round((project.budget.raised / project.budget.total) * 100)}% da Meta
                    </span>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-brand-secondary">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <Users size={14} className="text-brand-secondary" /> Equipe Ativa
                    </span>
                    <p className="text-2xl font-bold text-white mb-2">{project.team?.length || 0}</p>
                    <span className="text-xs text-slate-400">Produtores & Técnicos</span>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-brand-accent">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <Calendar size={14} className="text-brand-accent" /> Prazo Execução
                    </span>
                    <p className="text-2xl font-bold text-white mb-2">
                        {project.startDate && project.endDate ? (
                            `${Math.ceil((new Date(project.endDate).getTime() - new Date(project.startDate).getTime()) / (1000 * 60 * 60 * 24))} Dias`
                        ) : '---'}
                    </p>
                    <span className="text-xs text-brand-accent">
                        Fim: {project.endDate ? new Date(project.endDate).toLocaleDateString('pt-BR') : 'Não definido'}
                    </span>
                </div>

                <div className={`glass-panel p-5 border-l-4 transition-all ${getPendencyColor()}`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                                <AlertTriangle size={14} className={pendencies.length > 0 ? (pendencies.some(p => p.severity === 'high') ? 'text-rose-500' : 'text-amber-500') : 'text-emerald-500'} /> Pendências do Projeto
                            </span>
                            <p className="text-2xl font-bold text-white mb-2">
                                {pendencies.length === 0 ? 'Regular' : `${pendencies.length} Alerta${pendencies.length > 1 ? 's' : ''}`}
                            </p>
                        </div>
                        {pendencies.length > 0 && (
                            <button
                                onClick={() => setShowPendencies(!showPendencies)}
                                className="p-1 px-2 hover:bg-white/10 rounded text-[10px] font-bold flex items-center gap-1 transition-colors text-slate-300"
                            >
                                {showPendencies ? <ChevronUp size={12} /> : <ChevronDown size={12} />} Detalhes
                            </button>
                        )}
                    </div>

                    {showPendencies && pendencies.length > 0 && (
                        <div className="mt-4 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                            {pendencies.map((p, idx) => (
                                <div key={idx} className="flex gap-2 items-start text-[10px] leading-tight border-b border-white/5 pb-2 last:border-0">
                                    <div className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${p.severity === 'high' ? 'bg-rose-500 shadow-[0_0_5px_rgba(244,63,94,0.5)]' : p.severity === 'medium' ? 'bg-amber-500' : 'bg-slate-500'}`}></div>
                                    <div className="flex-1">
                                        <span className="font-bold text-slate-300 uppercase flex items-center gap-1">
                                            {p.type === 'ai' && <Sparkles size={10} className="text-brand-primary" />}
                                            {p.category}:
                                        </span>
                                        <span className="text-slate-400 ml-1">{p.item}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {pendencies.length === 0 && (
                        <span className="text-xs text-emerald-400">Excelência fiscal detectada</span>
                    )}
                    {pendencies.length > 0 && (
                        <span className={`text-xs ${pendencies.some(p => p.severity === 'high') ? 'text-rose-400' : 'text-amber-400'}`}>
                            {pendencies.some(p => p.severity === 'high') ? 'Ação imediata necessária' : 'Revisão sugerida'}
                        </span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Painel Central: Linha do Tempo Macro */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-panel p-6 border border-white/5 relative overflow-hidden">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-white">Linha do Tempo Executiva</h3>
                            <button className="text-xs text-brand-primary flex items-center gap-1 hover:text-white">Ver Detalhado <ArrowUpRight size={12} /></button>
                        </div>

                        <div className="relative pl-6 border-l border-white/10 space-y-8">
                            <div className="relative">
                                <span className="absolute -left-[31px] top-1 bg-brand-primary h-2.5 w-2.5 rounded-full ring-4 ring-slate-900 border border-white/20 shadow-[0_0_10px_rgba(139,92,246,0.5)]"></span>
                                <h4 className="text-md font-bold text-white flex items-center gap-2">
                                    Pré-Produção e Briefing <span className="text-[10px] bg-brand-primary/20 text-brand-primary px-1.5 rounded">Em Andamento</span>
                                </h4>
                                <p className="text-sm text-slate-400 mb-2 mt-1">Definição de identidade visual, contratação de curadoria e início da divulgação.</p>
                                <div className="flex gap-2">
                                    <span className="text-[10px] text-slate-500 px-2 py-1 bg-white/5 rounded">Responsável: Ana Silva</span>
                                    <span className="text-[10px] text-slate-500 px-2 py-1 bg-white/5 rounded">Deadline: 15/05</span>
                                </div>
                            </div>

                            <div className="relative opacity-60">
                                <span className="absolute -left-[31px] top-1 bg-slate-700 h-2.5 w-2.5 rounded-full ring-4 ring-slate-900 border border-white/10"></span>
                                <h4 className="text-md font-bold text-slate-300">Contratação Artística</h4>
                                <p className="text-sm text-slate-500 mb-2 mt-1">Assinatura de contratos com as 5 bandas principais e pagamentos.</p>
                            </div>

                            <div className="relative opacity-40">
                                <span className="absolute -left-[31px] top-1 bg-slate-800 h-2.5 w-2.5 rounded-full ring-4 ring-slate-900 border border-white/5"></span>
                                <h4 className="text-md font-bold text-slate-500">Montagem e Evento</h4>
                                <p className="text-sm text-slate-600 mb-2 mt-1">Montagem de palco, som e realização dos 3 dias de festival.</p>
                            </div>
                        </div>
                    </div>

                    {/* Mapa de Cidades (Apenas se houver logística) */}
                    {(project.logistics?.travels?.length || 0) > 0 && (
                        <div className="glass-panel p-6 border border-white/5 min-h-[300px] flex flex-col justify-center items-center relative overflow-hidden bg-gradient-to-br from-slate-900 to-black">
                            <div className="absolute inset-0 bg-[url('/img/map_pattern.svg')] opacity-5"></div>
                            <MapPin size={48} className="text-brand-secondary mb-4 animate-bounce" />
                            <h3 className="text-xl font-bold text-white">Logística de Deslocamento</h3>
                            <p className="text-slate-400 text-center max-w-md mb-6">Visualização geoespacial do roteiro. Otimize a logística de deslocamento entre as cidades.</p>

                            <div className="flex gap-4">
                                {Array.from(new Set(project.logistics?.travels.map(t => t.destination.split(' (')[0]))).map(city => (
                                    <div key={city} className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full text-xs text-slate-300 border border-white/10">
                                        <div className="w-1.5 h-1.5 rounded-full bg-brand-secondary"></div> {city}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar: IA Insights & Checklist */}
                <div className="space-y-6">
                    <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-xl p-5 relative overflow-hidden">
                        <Zap className="absolute right-0 top-0 text-brand-primary opacity-5 transform rotate-12 scale-150 p-2" size={120} />
                        <div className="relative z-10">
                            <h3 className="text-sm font-bold text-brand-primary mb-2 flex items-center gap-2">
                                <Zap size={16} /> StageSync AI Insights
                            </h3>
                            <p className="text-xs text-slate-300 leading-relaxed mb-4">
                                A análise de dados sugere que eventos do mesmo porte em {project.law.toUpperCase()} tendem a ter um custo 15% maior em "Transporte Aéreo" na alta temporada. Sugerimos antecipar a compra para garantir.
                            </p>
                            <button className="w-full text-xs bg-brand-primary hover:bg-brand-primary/90 text-white px-3 py-2 rounded transition-colors shadow-lg">
                                Ver Análise de Logística
                            </button>
                        </div>
                    </div>

                    <div className="glass-panel p-5 relative overflow-hidden">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-semibold text-white">Checklist Inicial</h3>
                            <button
                                onClick={() => setIsAdding(true)}
                                className="p-1 text-slate-400 hover:text-brand-primary transition-colors"
                            >
                                <Plus size={16} />
                            </button>
                        </div>

                        <ul className="space-y-3">
                            {checklist.map((item) => (
                                <li key={item.id} className="flex items-start gap-3 group">
                                    <button
                                        onClick={() => toggleItem(item.id)}
                                        className={`mt-0.5 shrink-0 transition-colors ${item.completed ? 'text-emerald-500' : 'text-slate-600 hover:text-emerald-400'}`}
                                    >
                                        {item.completed ? <CheckCircle2 size={16} /> : <div className="w-4 h-4 rounded-full border border-current"></div>}
                                    </button>

                                    {editingId === item.id ? (
                                        <div className="flex-1 flex gap-2">
                                            <input
                                                autoFocus
                                                type="text"
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                                className="bg-slate-900 border border-brand-primary/30 rounded px-2 py-1 text-[10px] text-white outline-none flex-1"
                                                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                                            />
                                            <button onClick={saveEdit} className="text-emerald-500 hover:text-emerald-400">
                                                <Check size={14} />
                                            </button>
                                            <button onClick={() => setEditingId(null)} className="text-rose-500 hover:text-rose-400">
                                                <XIcon size={14} />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <span
                                                className={`text-xs transition-colors truncate flex-1 ${item.completed ? 'text-slate-500 line-through' : 'text-white'}`}
                                                onDoubleClick={() => startEditing(item)}
                                            >
                                                {item.text}
                                            </span>
                                            <div className="hidden group-hover:flex items-center gap-1">
                                                <button onClick={() => startEditing(item)} className="p-0.5 text-slate-600 hover:text-brand-primary">
                                                    <Edit2 size={12} />
                                                </button>
                                                <button onClick={() => removeItem(item.id)} className="p-0.5 text-slate-600 hover:text-rose-500">
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </li>
                            ))}

                            {isAdding && (
                                <li className="flex items-start gap-3">
                                    <div className="w-4 h-4 rounded-full border border-slate-700 mt-0.5 shrink-0"></div>
                                    <form onSubmit={addItem} className="flex-1 flex gap-2">
                                        <input
                                            autoFocus
                                            type="text"
                                            value={newItemText}
                                            onChange={(e) => setNewItemText(e.target.value)}
                                            placeholder="Nova tarefa..."
                                            className="bg-slate-900 border border-brand-primary/30 rounded px-2 py-1 text-[10px] text-white outline-none flex-1"
                                            onBlur={() => !newItemText.trim() && setIsAdding(false)}
                                        />
                                        <button type="submit" className="text-brand-primary hover:text-brand-primary/80">
                                            <Check size={14} />
                                        </button>
                                    </form>
                                </li>
                            )}
                        </ul>

                        {checklist.length === 0 && !isAdding && (
                            <p className="text-[10px] text-slate-500 italic text-center py-4">Nenhuma tarefa pendente.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
