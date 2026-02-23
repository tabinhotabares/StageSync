"use client";

import { useState, useEffect } from 'react';
import { CalendarView } from '@/components/CalendarView';
import { projectService } from '@/lib/projectService';
import { Project } from '@/types/project';
import { Loader2, Calendar as CalendarIcon, Plus } from 'lucide-react';
import Link from 'next/link';

export default function CalendarPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await projectService.getAll();
                setProjects(data);
            } catch (error) {
                console.error("Erro ao carregar calendário:", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <div className="max-w-7xl mx-auto animate-in fade-in pb-20 h-[calc(100vh-100px)] flex flex-col">

            <div className="flex justify-between items-center mb-6 shrink-0">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <CalendarIcon className="text-brand-primary" size={32} /> Calendário Global
                    </h1>
                    <p className="text-slate-400">
                        Acompanhe todos os prazos de editais, shows e tarefas de produção em um só lugar.
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white/5 border border-white/10 text-slate-300 rounded-lg hover:text-white transition-colors text-sm">
                        Sincronizar Google Calendar
                    </button>
                    <Link href="/projects/new" className="hidden md:flex bg-brand-primary hover:bg-brand-primary/90 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg shadow-brand-primary/20 items-center gap-2">
                        <Plus size={16} /> Novo Projeto
                    </Link>
                </div>
            </div>

            {loading ? (
                <div className="flex-1 flex justify-center items-center">
                    <Loader2 className="animate-spin text-brand-primary" size={40} />
                    <span className="ml-3 text-slate-400">Carregando Agenda...</span>
                </div>
            ) : (
                <div className="flex-1 min-h-0">
                    <CalendarView projects={projects} />
                </div>
            )}

        </div>
    );
}
