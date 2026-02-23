"use client";

import React, { useState, useEffect } from 'react';
import {
    PieChart,
    DollarSign,
    TrendingUp,
    AlertTriangle,
    MoreVertical,
    Plus,
    FileText,
    Search,
    Filter,
    Edit3,
    Trash2,
    CheckCircle2,
    Clock,
    History,
    Sparkles,
    Loader2,
    ChevronDown,
    ChevronRight,
    X,
    Save
} from 'lucide-react';
import { Project, BudgetItem } from '@/types/project';
import { budgetService } from '@/lib/budgetService';
import { pdfService } from '@/lib/pdfService';
import { aiService } from '@/lib/aiService';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface BudgetTabProps {
    project: Project;
}

export function BudgetTab({ project: initialProject }: BudgetTabProps) {
    const [project, setProject] = useState<Project>(initialProject);
    const [items, setItems] = useState<BudgetItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Partial<BudgetItem> | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const categories = ['Pre-Produção', 'Produção', 'Divulgação', 'Admin', 'Impostos'];

    const loadItems = async () => {
        setIsLoading(true);
        try {
            const data = await budgetService.getByProject(project.id);
            setItems(data);
        } catch (error) {
            console.error("Erro ao carregar itens:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadItems();
    }, [project.id]);

    const handleSaveItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem) return;
        setIsSubmitting(true);

        try {
            if (editingItem.id) {
                // Update with audit trail
                const auditEntry = {
                    user: 'Usuário Ativo',
                    action: 'Editou rubrica',
                    date: new Date().toISOString()
                };
                const updatedItem = {
                    ...editingItem,
                    auditTrail: [...(editingItem.auditTrail || []), auditEntry]
                };
                await budgetService.updateItem(editingItem.id, updatedItem);
            } else {
                // Create with audit trail
                const auditEntry = {
                    user: 'Usuário Ativo',
                    action: 'Criou rubrica',
                    date: new Date().toISOString()
                };
                await budgetService.createItem(project.id, {
                    ...editingItem,
                    auditTrail: [auditEntry]
                });
            }
            await loadItems();
            setIsEditModalOpen(false);
        } catch (error) {
            console.error("Erro ao salvar:", error);
            alert("Erro ao salvar rubrica.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteItem = async (id: string) => {
        if (!confirm("Tem certeza que deseja excluir esta rubrica?")) return;
        try {
            await budgetService.deleteItem(id);
            await loadItems();
        } catch (error) {
            console.error("Erro ao excluir:", error);
        }
    };

    const handlePdfExport = () => {
        pdfService.generateBudgetPDF(project, items);
    };

    const percentageRaised = Math.round((project.budget.raised / project.budget.total) * 100);

    const budgetAnalysis = aiService.analyzeBudget(project, items);

    const filteredItems = items.filter(item => {
        const matchesSearch = item.itemName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'paid': return <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1"><CheckCircle2 size={10} /> PAGO</span>;
            case 'approved_ai': return <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded border border-brand-primary/20 flex items-center gap-1"><Sparkles size={10} /> IA APROVA</span>;
            case 'manually_edited': return <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1"><History size={10} /> EDITADO</span>;
            default: return <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1"><Clock size={10} /> PENDENTE</span>;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">

            {/* Dashboards Financeiros */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-panel p-5 border-l-4 border-l-emerald-500">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Orçamento Total</p>
                    <p className="text-2xl font-bold text-white">
                        {project.budget.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                </div>
                <div className="glass-panel p-5 border-l-4 border-l-brand-secondary">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Captado</p>
                    <p className="text-2xl font-bold text-white">
                        {project.budget.raised.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                </div>
                <div className="glass-panel p-5 border-l-4 border-l-brand-accent">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Saldo Atual</p>
                    <p className="text-2xl font-bold text-white">
                        {(project.budget.raised - project.budget.spent).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                </div>
            </div>

            {/* Controles da Planilha */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                            type="text"
                            placeholder="Buscar rubrica..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-brand-primary outline-none"
                        />
                    </div>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-brand-primary"
                    >
                        <option value="all">Todas as Etapas</option>
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <button
                        onClick={handlePdfExport}
                        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-bold border border-white/10 transition-all"
                    >
                        <FileText size={18} /> Exportar PDF
                    </button>
                    <button
                        onClick={() => {
                            setEditingItem({
                                category: 'Produção',
                                status: 'pending_review',
                                priceSource: 'MERCADO',
                                unitType: 'serviço',
                                quantity: 1,
                                unitValue: 0
                            });
                            setIsEditModalOpen(true);
                        }}
                        className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-brand-primary/20"
                    >
                        <Plus size={18} /> Adicionar Rubrica
                    </button>
                </div>
            </div>

            {/* Planilha de Itens */}
            <div className="glass-panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 border-b border-white/5 text-[10px] uppercase text-slate-400 font-bold">
                            <tr>
                                <th className="px-6 py-4">Item / Categoria</th>
                                <th className="px-6 py-4 text-center">Unid/Qtd</th>
                                <th className="px-6 py-4 text-right">Vlr Unitário</th>
                                <th className="px-6 py-4 text-right font-bold">Total</th>
                                <th className="px-6 py-4 text-center">Status / Fonte</th>
                                <th className="px-6 py-4 text-right">Audit</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <Loader2 className="animate-spin text-brand-primary mx-auto mb-2" size={32} />
                                        <p className="text-slate-500">Sincronizando planilha...</p>
                                    </td>
                                </tr>
                            ) : filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center text-slate-500 italic">
                                        Nenhuma rubrica encontrada para os filtros aplicados.
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-white group-hover:text-brand-primary transition-colors flex items-center gap-2">
                                                {item.itemName}
                                                {budgetAnalysis.itemFindings[item.id] && (
                                                    <div className={`p-1 rounded-full ${budgetAnalysis.itemFindings[item.id].type === 'error' ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'}`} title={budgetAnalysis.itemFindings[item.id].message}>
                                                        <AlertTriangle size={10} />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-[10px] text-slate-500 uppercase flex items-center justify-between mt-0.5">
                                                <span className="flex items-center gap-1"><FileText size={10} /> {item.category}</span>
                                                {budgetAnalysis.itemFindings[item.id] && (
                                                    <span className={`text-[8px] animate-pulse font-bold ${budgetAnalysis.itemFindings[item.id].type === 'error' ? 'text-rose-400' : 'text-amber-400'}`}>
                                                        {budgetAnalysis.itemFindings[item.id].message}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="text-xs text-white">{item.quantity}x</div>
                                            <div className="text-[10px] text-slate-500">{item.unitType}</div>
                                        </td>
                                        <td className="px-6 py-4 text-right text-xs font-mono text-slate-400">
                                            R$ {item.unitValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-white font-mono">
                                            R$ {(item.quantity * item.unitValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col items-center gap-1">
                                                {getStatusBadge(item.status)}
                                                <span className="text-[8px] text-slate-600 bg-white/5 px-1 rounded uppercase tracking-tighter">Fonte: {item.priceSource || 'MERCADO'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingItem(item);
                                                        setIsEditModalOpen(true);
                                                    }}
                                                    className="p-1.5 text-slate-500 hover:text-white hover:bg-white/10 rounded transition-all"
                                                >
                                                    <Edit3 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    className="p-1.5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Edição / Auditoria */}
            {isEditModalOpen && editingItem && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-2xl p-8 relative animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
                        <button
                            onClick={() => setIsEditModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <X size={20} />
                        </button>

                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            {editingItem.id ? <Edit3 className="text-brand-primary" /> : <Plus className="text-brand-primary" />}
                            {editingItem.id ? 'Editar Rubrica & Auditoria' : 'Nova Rubrica Orçamentária'}
                        </h2>

                        <form onSubmit={handleSaveItem} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nome do Item</label>
                                        <input
                                            required
                                            type="text"
                                            value={editingItem.itemName || ''}
                                            onChange={e => setEditingItem({ ...editingItem, itemName: e.target.value })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                            placeholder="Ex: Aluguel de Palco"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Etapa do Projeto</label>
                                        <select
                                            value={editingItem.category || 'Produção'}
                                            onChange={e => setEditingItem({ ...editingItem, category: e.target.value as any })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        >
                                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="col-span-1">
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unidade</label>
                                            <input
                                                type="text"
                                                value={editingItem.unitType || ''}
                                                onChange={e => setEditingItem({ ...editingItem, unitType: e.target.value })}
                                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                                placeholder="diária"
                                            />
                                        </div>
                                        <div className="col-span-1">
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Qtd</label>
                                            <input
                                                type="number"
                                                value={editingItem.quantity || 1}
                                                onChange={e => setEditingItem({ ...editingItem, quantity: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                            />
                                        </div>
                                        <div className="col-span-1">
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Vlr Unit</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editingItem.unitValue || 0}
                                                onChange={e => setEditingItem({ ...editingItem, unitValue: parseFloat(e.target.value) || 0 })}
                                                className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="p-3 bg-brand-primary/10 rounded-lg border border-brand-primary/20">
                                        <span className="text-[10px] text-brand-primary uppercase font-bold">Total Calculado</span>
                                        <p className="text-xl font-mono font-bold text-white">
                                            R$ {((editingItem.quantity || 0) * (editingItem.unitValue || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4 border-l border-white/5 pl-6">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Status de Auditoria</label>
                                        <select
                                            value={editingItem.status || 'pending_review'}
                                            onChange={e => setEditingItem({ ...editingItem, status: e.target.value as any })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        >
                                            <option value="pending_review">Pendente de Revisão</option>
                                            <option value="approved_ai">Aprovado pela IA</option>
                                            <option value="manually_edited">Editado Manualmente</option>
                                            <option value="paid">Pago / Liquidado</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Fonte do Preço</label>
                                        <select
                                            value={editingItem.priceSource || 'MERCADO'}
                                            onChange={e => setEditingItem({ ...editingItem, priceSource: e.target.value as any })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        >
                                            <option value="MERCADO">Média de Mercado</option>
                                            <option value="SALIC">Base SALIC (MinC)</option>
                                            <option value="SATED">Tabela SATED</option>
                                            <option value="IA">Inteligência Artificial StageSync</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Justificativa / Observação</label>
                                        <textarea
                                            rows={3}
                                            value={editingItem.justification || ''}
                                            onChange={e => setEditingItem({ ...editingItem, justification: e.target.value })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none resize-none"
                                            placeholder="Descreva a necessidade deste item para o projeto..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Audit Trail Section */}
                            {editingItem.auditTrail && editingItem.auditTrail.length > 0 && (
                                <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                    <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                        <History size={12} /> Log de Auditoria
                                    </h3>
                                    <div className="space-y-2">
                                        {editingItem.auditTrail.map((log, idx) => (
                                            <div key={idx} className="flex justify-between items-center text-[10px] text-slate-500 pb-1 border-b border-white/5 last:border-0">
                                                <span>{log.user} <span className="text-white">{log.action}</span></span>
                                                <span className="font-mono">{format(new Date(log.date), 'dd/MM HH:mm')}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-[2] py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                    Salvar Alterações
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* AI Insights Sidebar */}
            <div className={`border rounded-xl p-5 relative overflow-hidden transition-colors ${budgetAnalysis.violations.length > 0 ? 'bg-rose-500/5 border-rose-500/20' : 'bg-brand-primary/5 border-brand-primary/20'}`}>
                <Sparkles className={`absolute right-[-20px] top-[-20px] opacity-5 ${budgetAnalysis.violations.length > 0 ? 'text-rose-500' : 'text-brand-primary'}`} size={140} />
                <div className="flex gap-4 items-start relative z-10">
                    <div className={`p-3 rounded-xl shrink-0 animate-pulse ${budgetAnalysis.violations.length > 0 ? 'bg-rose-500/20 text-rose-500' : 'bg-brand-primary/20 text-brand-primary'}`}>
                        {budgetAnalysis.violations.length > 0 ? <AlertTriangle size={24} /> : <DollarSign size={24} />}
                    </div>
                    <div>
                        <h4 className={`text-sm font-bold mb-1 uppercase tracking-widest ${budgetAnalysis.violations.length > 0 ? 'text-rose-500' : 'text-brand-primary'}`}>
                            AI Financial Guard {budgetAnalysis.violations.length > 0 ? '• Alerta de Conformidade' : '• Análise Ativa'}
                        </h4>

                        <div className="space-y-2">
                            {budgetAnalysis.violations.length > 0 ? (
                                budgetAnalysis.violations.map((v, i) => (
                                    <div key={i} className="text-xs text-rose-200 leading-relaxed flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> {v}
                                    </div>
                                ))
                            ) : budgetAnalysis.warnings.length > 0 ? (
                                budgetAnalysis.warnings.map((w, i) => (
                                    <div key={i} className="text-xs text-amber-200 leading-relaxed flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div> {w}
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                                    Análise concluída: Sua planilha está em plena conformidade com a {project.law.toUpperCase()}.
                                    Os limites de teto administrativo e divulgação estão dentro dos parâmetros legais.
                                </p>
                            )}
                        </div>

                        {budgetAnalysis.violations.length === 0 && budgetAnalysis.warnings.length === 0 && items.length > 0 && (
                            <p className="text-[10px] text-emerald-500 mt-2 font-bold flex items-center gap-1">
                                <CheckCircle2 size={12} /> Excelência fiscal detectada
                            </p>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
}
