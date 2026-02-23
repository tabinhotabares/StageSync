"use client";

import { useEffect, useState } from 'react';
import { Briefcase, Plus, CheckCircle2, Zap, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { projectService } from '@/lib/projectService';
import { Project } from '@/types/project';

interface WidgetProps {
    size?: string;
}

export function ProjectsWidget({ size = '2x2' }: WidgetProps) {
    const isCompact = size === '1x1' || size === '1x2';
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProjects = async () => {
            try {
                const data = await projectService.getAll();
                setProjects(data);
            } catch (error) {
                console.error("Erro ao carregar projetos:", error);
            } finally {
                setLoading(false);
            }
        };
        loadProjects();
    }, []); // Executa apenas na montagem

    // Ordena por data de criação (mais recentes primeiro) se houver campo date, ou usa ordem do array
    const displayedProjects = isCompact ? projects.slice(0, 1) : projects.slice(0, 5);

    return (
        <div className="glass-panel p-6 border-brand-primary/20 h-full flex flex-col justify-between">
            <div className="flex justify-between items-center mb-2">
                <h3 className={`font-semibold flex items-center gap-2 ${isCompact ? 'text-sm' : 'text-xl'}`}>
                    <Briefcase className="text-brand-primary" size={isCompact ? 16 : 22} />
                    {isCompact ? 'Projetos' : 'Projetos & Editais'}
                </h3>
                {!isCompact && (
                    <Link href="/projects/new" className="text-xs text-brand-primary hover:text-white flex items-center gap-1 transition-colors">
                        <Plus size={14} /> Novo
                    </Link>
                )}
            </div>

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-2">
                    <Loader2 className="animate-spin" size={24} />
                    <span className="text-xs">Carregando projetos...</span>
                </div>
            ) : isCompact ? (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                    <div className="text-3xl font-bold text-white">{projects.length}</div>
                    <div className="text-xs text-slate-400 text-center uppercase tracking-wider">Ativos</div>
                    {projects.length > 0 && (
                        <div className="w-full h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
                            <div className="bg-brand-primary h-full w-[70%]"></div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar mt-4">

                    {projects.length === 0 && (
                        <div className="text-center py-8 opacity-50">
                            <p className="text-sm text-slate-400 mb-2">Nenhum projeto encontrado.</p>
                            <Link href="/projects/new" className="text-brand-primary hover:underline text-sm">Criar meu primeiro projeto</Link>
                        </div>
                    )}

                    {displayedProjects.map((proj) => (
                        <Link key={proj.id} href={`/projects/${proj.id}`} className="relative group block cursor-pointer">
                            <div className="flex justify-between mb-2">
                                <div>
                                    <h4 className="font-bold text-lg text-white group-hover:text-brand-primary transition-colors truncate max-w-[200px]">
                                        {proj.name}
                                    </h4>
                                    <p className="text-xs text-slate-400">
                                        {proj.law ? proj.law.toUpperCase() : 'FUNDO PRÓPRIO'} • {proj.status === 'planning' ? 'Em Planejamento' : 'Em Execução'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className={`text-xs font-mono px-2 py-1 rounded border 
                        ${proj.budget.raised > 0
                                            ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                                            : 'text-brand-accent bg-brand-accent/10 border-brand-accent/20'}`}>
                                        {proj.budget.raised > 0
                                            ? `${Math.round((proj.budget.raised / proj.budget.total) * 100)}% CAPTADO`
                                            : 'R$ ' + (proj.budget.total / 1000).toFixed(0) + 'k META'}
                                    </span>
                                </div>
                            </div>

                            <div className="relative pt-4 pb-2">
                                <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 rounded-full"></div>
                                {/* Barra de Progresso Real */}
                                <div
                                    className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-brand-primary to-brand-secondary -translate-y-1/2 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.5)] transition-all duration-1000"
                                    style={{ width: `${Math.max(5, (proj.budget.raised / proj.budget.total) * 100)}%` }}
                                ></div>

                                <div className="relative flex justify-between w-full">
                                    {['Inscrição', 'Aprovação', 'Captação', 'Execução'].map((label, i) => {
                                        // Lógica visual simplificada de status
                                        let isActive = false;
                                        // Fase 1: Inscrição (Todos)
                                        if (i === 0) isActive = true;
                                        // Fase 2: Aprovação (Todos exceto 'planning')
                                        if (proj.status !== 'planning' && i <= 1) isActive = true;
                                        // Fase 3: Captação (Fundraising ou Execution)
                                        if ((proj.status === 'fundraising' || proj.status === 'execution' || proj.status === 'completed') && i <= 2) isActive = true;
                                        // Fase 4: Execução (Execution ou Completed)
                                        if ((proj.status === 'execution' || proj.status === 'completed') && i <= 3) isActive = true;

                                        return (
                                            <div key={i} className="flex flex-col items-center gap-2 group/step">
                                                <div className={`w-2 h-2 rounded-full z-10 transition-all 
                                        ${isActive ? 'bg-brand-primary scale-125 shadow-glow' : 'bg-slate-800'}`}>
                                                </div>
                                                <span className={`text-[8px] uppercase tracking-wider font-medium opacity-0 group-hover:opacity-100 transition-opacity absolute -top-4 w-20 text-center ${isActive ? 'text-brand-primary' : 'text-slate-500'}`}>{label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </Link>
                    ))}

                    {projects.length > 0 && (
                        <div className="pt-2 text-center">
                            <Link href="/projects" className="text-xs text-slate-500 hover:text-white flex items-center justify-center gap-1 transition-colors">
                                Ver todos os projetos <ArrowRight size={10} />
                            </Link>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
}
