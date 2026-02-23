"use client";

import React, { useState, useEffect } from 'react';
import {
    Calendar as CalendarIcon,
    Clock,
    CheckCircle2,
    AlertCircle,
    Plus,
    Search,
    ChevronDown,
    Sparkles,
    Filter,
    MoreHorizontal,
    FileText,
    DollarSign,
    Truck,
    Gavel,
    Palette
} from 'lucide-react';
import { Project, TimelineTask } from '@/types/project';
import { projectService } from '@/lib/projectService';
import { aiService } from '@/lib/aiService';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TimelineTabProps {
    project: Project;
}

export function TimelineTab({ project: initialProject }: TimelineTabProps) {
    const [project, setProject] = useState<Project>(initialProject);
    const [tasks, setTasks] = useState<TimelineTask[]>(initialProject.aiTimeline?.tasks || []);
    const [isGenerating, setIsGenerating] = useState(false);
    const [filter, setFilter] = useState<string>('all');

    const handleGenerateAI = async () => {
        setIsGenerating(true);
        // Simulação de processamento da IA
        await new Promise(resolve => setTimeout(resolve, 2000));

        const suggestedTasks = aiService.suggestTimeline(project);
        setTasks(suggestedTasks);

        await projectService.update(project.id, {
            aiTimeline: {
                tasks: suggestedTasks,
                lastCalculated: new Date().toISOString()
            }
        });
        setIsGenerating(false);
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'logistics': return <Truck size={14} className="text-sky-400" />;
            case 'financial': return <DollarSign size={14} className="text-emerald-400" />;
            case 'legal': return <Gavel size={14} className="text-amber-400" />;
            case 'artistic': return <Palette size={14} className="text-purple-400" />;
            case 'marketing': return <FileText size={14} className="text-rose-400" />;
            default: return <Clock size={14} />;
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'done': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'in_progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'blocked': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
            default: return 'bg-slate-800 text-slate-400 border-slate-700';
        }
    };

    const filteredTasks = tasks.filter(t => filter === 'all' || t.type === filter);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">

            {/* Header com Ações */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        Linha do Tempo Executiva
                    </h3>
                    <p className="text-xs text-slate-500">Gestão de entregas, logística e fluxos financeiros.</p>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="w-full md:w-40 bg-slate-900 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-brand-primary"
                        >
                            <option value="all">Todas as Categorias</option>
                            <option value="logistics">Logística</option>
                            <option value="financial">Financeiro</option>
                            <option value="legal">Jurídico</option>
                            <option value="artistic">Artístico</option>
                        </select>
                    </div>

                    <button
                        onClick={handleGenerateAI}
                        disabled={isGenerating}
                        className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-50"
                    >
                        {isGenerating ? <Clock className="animate-spin" size={14} /> : <Sparkles size={14} />}
                        {tasks.length > 0 ? 'Recalcular com IA' : 'Gerar Cronograma IA'}
                    </button>

                    <button className="p-2 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <Plus size={18} />
                    </button>
                </div>
            </div>

            {tasks.length === 0 ? (
                <div className="glass-panel p-20 text-center flex flex-col items-center justify-center border-dashed border-2 border-white/10 bg-transparent">
                    <CalendarIcon size={48} className="text-slate-700 mb-4" />
                    <h4 className="text-lg font-bold text-slate-400 mb-2">Cronograma Vazio</h4>
                    <p className="text-sm text-slate-500 max-w-sm mb-6">
                        Use a inteligência artificial para ler a descrição do projeto e sugerir as datas críticas de logística, contratos e pagamentos.
                    </p>
                    <button
                        onClick={handleGenerateAI}
                        className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white px-6 py-3 rounded-xl font-bold transition-all"
                    >
                        <Sparkles size={18} /> Iniciar Motor IA
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredTasks.map((task, idx) => (
                        <div
                            key={task.id}
                            className="glass-panel p-5 border border-white/5 hover:border-white/10 transition-all flex flex-col md:flex-row gap-6 relative overflow-hidden group"
                        >
                            {/* Indicador de Tipo Lateral */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-white/5 group-hover:bg-brand-primary transition-colors"></div>

                            {/* Data e Status */}
                            <div className="flex md:flex-col items-center md:items-start justify-between min-w-[120px] gap-2">
                                <div className="text-sm font-bold text-white flex items-center gap-2">
                                    <CalendarIcon size={14} className="text-brand-primary" />
                                    {format(new Date(task.date), 'dd MMM', { locale: ptBR })}
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase ${getStatusStyle(task.status)}`}>
                                    {task.status === 'todo' ? 'Pendente' :
                                        task.status === 'in_progress' ? 'Em Curso' :
                                            task.status === 'done' ? 'Concluído' : 'Bloqueado'}
                                </span>
                            </div>

                            {/* Conteúdo da Tarefa */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="p-1 px-2 bg-white/5 rounded-md flex items-center gap-1.5 text-[10px] font-bold text-slate-400 border border-white/10 uppercase">
                                        {getTypeIcon(task.type)} {task.type}
                                    </span>
                                    {task.priority === 'high' && (
                                        <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                                            <AlertCircle size={10} /> CRÍTICO
                                        </span>
                                    )}
                                </div>
                                <h4 className="text-md font-bold text-white mb-1 group-hover:text-brand-primary transition-colors">
                                    {task.title}
                                </h4>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    {task.description}
                                </p>
                            </div>

                            {/* Ações e Auditoria */}
                            <div className="flex items-center md:flex-col justify-end gap-3 min-w-[100px]">
                                <button className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                                    <CheckCircle2 size={18} />
                                </button>
                                <button className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                                    <MoreHorizontal size={18} />
                                </button>

                                <div className="hidden md:block mt-auto">
                                    <div className="flex -space-x-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[8px] font-bold text-slate-400">
                                            IA
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* AI Insights Sidebar Placeholder */}
            {tasks.length > 0 && (
                <div className="glass-panel p-6 bg-brand-primary/5 border border-brand-primary/20 relative overflow-hidden">
                    <Sparkles className="absolute right-[-20px] top-[-20px] text-brand-primary opacity-10" size={120} />
                    <div className="flex gap-4 items-start relative z-10">
                        <div className="p-3 bg-brand-primary/20 rounded-xl text-brand-primary shrink-0">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-brand-primary mb-1 uppercase tracking-widest">Audit Trail & Compliance</h4>
                            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                                Todas as alterações neste cronograma são registradas. A IA monitora se os prazos de emissão de NF e pagamentos respeitam os limites impostos pela {project.law.toUpperCase()}.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
