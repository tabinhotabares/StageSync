"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Building,
    Plus,
    Search,
    Filter,
    MoreVertical,
    Calendar,
    DollarSign,
    PieChart,
    Loader2,
    Trash2,
    Edit3
} from 'lucide-react';
import { projectService } from '@/lib/projectService';
import { Project } from '@/types/project';
import { EditProjectModal } from '@/components/project/EditProjectModal';
import clsx from 'clsx';

export default function ProjectsList() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [editingProject, setEditingProject] = useState<Project | null>(null);

    const loadData = async () => {
        setLoading(true);
        const data = await projectService.getAll();
        setProjects(data);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Tem certeza que deseja excluir o projeto "${name}"? Esta ação não pode ser desfeita.`)) {
            try {
                await projectService.delete(id);
                setProjects(projects.filter(p => p.id !== id));
                setActiveMenu(null);
            } catch (error) {
                console.error("Erro ao excluir projeto:", error);
                alert("Erro ao excluir projeto.");
            }
        }
    };

    const handleUpdateProject = (updated: Project) => {
        setProjects(projects.map(p => p.id === updated.id ? updated : p));
        setEditingProject(null);
    };

    const filteredProjects = projects.filter(p =>
        (p.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (p.law?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto animate-in fade-in pb-20">

            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Meus Projetos</h1>
                    <p className="text-slate-400">Gerencie seu portfólio cultural e acompanhe o status de aprovação.</p>
                </div>
                <Link
                    href="/projects/new"
                    className="px-6 py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg font-bold transition-colors shadow-lg shadow-brand-primary/20 flex items-center gap-2"
                >
                    <Plus size={20} /> Novo Projeto
                </Link>
            </div>

            <div className="flex gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nome, lei ou status..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-12 pr-4 py-3 text-white focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all"
                    />
                </div>
                <button className="px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-400 hover:text-white flex items-center gap-2">
                    <Filter size={20} /> Filtros
                </button>
            </div>

            {loading ? (
                <div className="py-20 flex justify-center">
                    <Loader2 className="animate-spin text-brand-primary" size={40} />
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-xl">
                    <Building size={48} className="mx-auto text-slate-600 mb-4" />
                    <h3 className="text-xl font-bold text-slate-500 mb-2">Nenhum projeto encontrado</h3>
                    <p className="text-slate-600 mb-6">Comece criando sua primeira proposta profissional.</p>
                    <Link href="/projects/new" className="text-brand-primary hover:underline">Criar Projeto</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <div key={project.id} className="relative">
                            <Link
                                href={`/projects/${project.id}`}
                                className="glass-panel p-6 border border-white/5 hover:border-brand-primary/30 transition-all group flex flex-col h-full"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-brand-primary/10 rounded-xl text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors">
                                        <Building size={24} />
                                    </div>
                                    <div className="relative z-20">
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setActiveMenu(activeMenu === project.id ? null : project.id);
                                            }}
                                            className="text-slate-500 hover:text-white p-1 hover:bg-white/10 rounded transition-colors"
                                        >
                                            <MoreVertical size={18} />
                                        </button>

                                        {/* Dropdown Menu */}
                                        {activeMenu === project.id && (
                                            <>
                                                <div
                                                    className="fixed inset-0 z-10"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setActiveMenu(null);
                                                    }}
                                                />
                                                <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-white/10 rounded-lg shadow-2xl z-20 py-1 animate-in fade-in zoom-in-95 duration-100">
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            setEditingProject(project);
                                                            setActiveMenu(null);
                                                        }}
                                                        className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2"
                                                    >
                                                        <Edit3 size={14} /> Editar Projeto
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleDelete(project.id, project.name);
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

                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-primary transition-colors">{project.name}</h3>

                                <div className="flex gap-2 mb-6">
                                    <span className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-400 uppercase border border-slate-700">
                                        {project.law}
                                    </span>
                                    <span className={`text-xs font-mono px-2 py-1 rounded uppercase border
                        ${project.status === 'execution' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            project.status === 'fundraising' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                project.status === 'planning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                    'bg-slate-800 text-slate-500 border-slate-700'}`}>
                                        {project.status === 'planning' ? 'Planejamento' :
                                            project.status === 'execution' ? 'Execução' :
                                                project.status === 'fundraising' ? 'Captação' : project.status}
                                    </span>
                                </div>

                                <div className="mt-auto pt-6 border-t border-white/5 space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 flex items-center gap-2"><DollarSign size={14} /> Orçamento</span>
                                        <span className="text-white font-mono font-medium">
                                            {(project.budget?.total || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 flex items-center gap-2"><PieChart size={14} /> Captado</span>
                                        <span className={`font-mono font-medium ${project.budget?.raised > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                                            {project.budget?.total > 0 ? Math.round((project.budget.raised / project.budget.total) * 100) : 0}%
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de Edição */}
            {editingProject && (
                <EditProjectModal
                    project={editingProject}
                    isOpen={!!editingProject}
                    onClose={() => setEditingProject(null)}
                    onUpdate={handleUpdateProject}
                />
            )}
        </div>
    );
}

