"use client";

import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { Project, ProjectStatus, IncentiveLaw } from '@/types/project';
import { projectService } from '@/lib/projectService';

interface EditProjectModalProps {
    project: Project;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: (updatedProject: Project) => void;
}

export function EditProjectModal({ project, isOpen, onClose, onUpdate }: EditProjectModalProps) {
    const [formData, setFormData] = useState({
        name: project.name,
        description: project.description || '',
        status: project.status,
        law: project.law,
        startDate: project.startDate?.split('T')[0] || '',
        endDate: project.endDate?.split('T')[0] || '',
        budgetTotal: project.budget?.total?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Sincroniza o estado se o projeto mudar (ex: ao abrir o modal)
    useEffect(() => {
        setFormData({
            name: project.name,
            description: project.description || '',
            status: project.status,
            law: project.law,
            startDate: project.startDate?.split('T')[0] || '',
            endDate: project.endDate?.split('T')[0] || '',
            budgetTotal: project.budget?.total?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'
        });
    }, [project]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const updates = {
                name: formData.name,
                description: formData.description,
                status: formData.status as ProjectStatus,
                law: formData.law as IncentiveLaw,
                startDate: formData.startDate,
                endDate: formData.endDate,
                budgetTotal: formData.budgetTotal
            };

            await projectService.update(project.id, updates);

            // Calcula o novo valor numérico para o onUpdate
            const numericTotal = parseFloat(formData.budgetTotal.replace(/\./g, '').replace(',', '.')) || 0;

            onUpdate({
                ...project,
                ...updates,
                budget: {
                    ...project.budget,
                    total: numericTotal
                }
            } as any);
            onClose();
        } catch (error) {
            console.error("Erro ao atualizar projeto:", error);
            alert("Erro ao salvar alterações.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="glass-panel w-full max-w-lg p-8 relative animate-in zoom-in-95 duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    Configurações do Projeto
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nome do Projeto</label>
                        <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Status Atual</label>
                            <select
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none appearance-none"
                            >
                                <option value="planning">Em Planejamento</option>
                                <option value="budgeting">Orçamentação</option>
                                <option value="fundraising">Captação de Recursos</option>
                                <option value="execution">Em Execução</option>
                                <option value="reporting">Prestação de Contas</option>
                                <option value="completed">Concluído</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Enquadramento Legal</label>
                            <select
                                value={formData.law}
                                onChange={e => setFormData({ ...formData, law: e.target.value as IncentiveLaw })}
                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none appearance-none"
                            >
                                <option value="rouanet">Lei Rouanet</option>
                                <option value="lpg">Lei Paulo Gustavo</option>
                                <option value="proac">ProAC ICMS</option>
                                <option value="pnab">PNAB (Aldir Blanc)</option>
                                <option value="private">Recursos Próprios / Direto</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Data de Início</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Data de Término</label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-brand-primary uppercase mb-1">Orçamento Total (R$)</label>
                        <input
                            type="text"
                            value={formData.budgetTotal}
                            onChange={e => setFormData({ ...formData, budgetTotal: e.target.value })}
                            className="w-full bg-slate-900 border border-brand-primary/30 rounded-lg p-3 text-lg font-bold text-white focus:border-brand-primary outline-none"
                            placeholder="0,00"
                        />
                        <p className="text-[10px] text-slate-500 mt-1 italic">* Alterar o total não recalcula automaticamente as rubricas individuais.</p>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Descrição / Objeto</label>
                        <textarea
                            rows={3}
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none resize-none"
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-[2] py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Save size={18} />}
                            Salvar Alterações
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
