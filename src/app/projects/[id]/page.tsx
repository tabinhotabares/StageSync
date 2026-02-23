"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectService } from '@/lib/projectService';
import { Project } from '@/types/project';
import {
    ChevronRight,
    Download,
    Loader2,
    AlertTriangle,
    ArrowLeft,
    Settings,
    Edit3,
    Trash2
} from 'lucide-react';
import Link from 'next/link';
import { EditProjectModal } from '@/components/project/EditProjectModal';

// Importação dos Módulos das Abas
import { OverviewTab } from '@/components/project/OverviewTab';
import { BudgetTab } from '@/components/project/BudgetTab';
import { LogisticsTab } from '@/components/project/LogisticsTab';
import { DocumentsTab } from '@/components/project/DocumentsTab';
import { TeamTab } from '@/components/project/TeamTab';
import { TimelineTab } from '@/components/project/TimelineTab';

export default function ProjectDetails() {
    const params = useParams();
    const router = useRouter();
    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Visão Geral');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const loadProject = async () => {
        if (params.id) {
            const data = await projectService.getById(params.id as string);
            setProject(data || null);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProject();
    }, [params.id]);

    const handleDelete = async () => {
        if (!project) return;

        if (confirm(`Tem certeza que deseja excluir o projeto "${project.name}"? Esta ação removerá permanentemente todos os dados vinculados.`)) {
            try {
                await projectService.delete(project.id);
                router.push('/projects');
            } catch (error) {
                console.error("Erro ao excluir:", error);
                alert("Erro ao excluir projeto.");
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Loader2 className="animate-spin text-brand-primary mb-4" size={40} />
                <p className="text-slate-400">Carregando dados do projeto...</p>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <AlertTriangle className="text-rose-500 mb-4" size={48} />
                <h2 className="text-2xl font-bold text-white mb-2">Projeto Não Encontrado</h2>
                <p className="text-slate-400 mb-6">O projeto que você está procurando não existe ou foi removido.</p>
                <Link href="/projects" className="px-6 py-3 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors">
                    Voltar para Lista
                </Link>
            </div>
        );
    }

    // Renderização Condicional das Abas
    const renderTabContent = () => {
        switch (activeTab) {
            case 'Visão Geral':
                return <OverviewTab project={project} />;
            case 'Orçamento & Fiscal':
                return <BudgetTab project={project} />;
            case 'Logística':
                return <LogisticsTab project={project} />;
            case 'Equipe':
                return <TeamTab project={project} />;
            case 'Timeline IA':
                return <TimelineTab project={project} />;
            case 'Documentos':
                return <DocumentsTab project={project} />;
            default:
                return <OverviewTab project={project} />;
        }
    };

    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-500 pb-20">

            {/* Breadcrumb e Header */}
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
                <Link href="/" className="hover:text-brand-primary transition-colors">Dashboard</Link>
                <ChevronRight size={14} />
                <Link href="/projects" className="hover:text-brand-primary transition-colors">Projetos</Link>
                <ChevronRight size={14} />
                <span className="text-white truncate max-w-[200px]">{project.name}</span>
            </div>

            <header className="flex flex-col md:flex-row justify-between items-start mb-10 gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h1 className="text-3xl font-bold text-white">{project.name}</h1>
                        <span className={`text-xs font-mono px-2 py-1 rounded border uppercase
                            ${project.status === 'execution' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                project.status === 'planning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                    project.status === 'fundraising' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                        'bg-slate-800 text-slate-400 border-slate-700'}`}>
                            {project.status === 'planning' ? 'Em Planejamento' :
                                project.status === 'execution' ? 'Em Execução' :
                                    project.status === 'fundraising' ? 'Captação de Recursos' : project.status}
                        </span>
                        <span className="bg-slate-800 text-slate-400 text-xs px-2 py-1 rounded border border-slate-700 uppercase">
                            {project.law}
                        </span>
                    </div>
                    <p className="text-slate-400 max-w-2xl leading-relaxed">
                        {project.description || "Sem descrição disponível para este projeto."}
                    </p>
                </div>
                <div className="flex gap-3 w-full md:w-auto relative">
                    <button className="flex-1 md:flex-none px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-sm font-medium transition-colors flex items-center justify-center gap-2">
                        <Download size={16} /> Exportar
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="w-full md:flex-none px-4 py-2 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg font-medium transition-colors shadow-lg shadow-brand-primary/20 whitespace-nowrap flex items-center gap-2"
                        >
                            <Settings size={16} /> Configurações
                        </button>

                        {isMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
                                <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-white/10 rounded-xl shadow-2xl z-20 py-2 animate-in fade-in zoom-in-95 duration-100">
                                    <button
                                        onClick={() => {
                                            setIsMenuOpen(false);
                                            setIsEditModalOpen(true);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2"
                                    >
                                        <Edit3 size={14} /> Editar Projeto
                                    </button>
                                    <div className="my-1 border-t border-white/5" />
                                    <button
                                        onClick={() => {
                                            setIsMenuOpen(false);
                                            handleDelete();
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-rose-500 hover:bg-rose-500/10 flex items-center gap-2"
                                    >
                                        <Trash2 size={14} /> Excluir Projeto
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Navegação por Abas */}
            <div className="flex border-b border-white/10 mb-8 overflow-x-auto custom-scrollbar">
                {['Visão Geral', 'Orçamento & Fiscal', 'Equipe', 'Timeline IA', 'Logística', 'Documentos'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                            ${activeTab === tab ? 'border-brand-secondary text-brand-secondary' : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Conteúdo Dinâmico da Aba Ativa */}
            <div className="min-h-[400px]">
                {renderTabContent()}
            </div>

            {/* Modal de Edição */}
            {isEditModalOpen && project && (
                <EditProjectModal
                    project={project}
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onUpdate={(updated) => {
                        setProject(updated);
                        setIsEditModalOpen(false);
                    }}
                />
            )}

        </div>
    );
}
