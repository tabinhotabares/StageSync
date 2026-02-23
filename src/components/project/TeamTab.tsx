"use client";

import React, { useState, useEffect } from 'react';
import {
    Users,
    Mail,
    Phone,
    DollarSign,
    AlertCircle,
    CheckCircle2,
    Plus,
    MoreVertical,
    UserPlus,
    X,
    Loader2,
    Sparkles,
    Search,
    UserCheck,
    ChevronDown,
    Edit2,
    Trash2
} from 'lucide-react';
import { Project, TeamMember } from '@/types/project';
import { projectService } from '@/lib/projectService';
import { crmService } from '@/lib/crmService';
import { Contact } from '@/types/crm';
import { aiService, TeamSuggestion } from '@/lib/aiService';
import { PRICING_DB } from '@/lib/pricingIntelligence';

interface TeamTabProps {
    project: Project;
}

export function TeamTab({ project: initialProject }: TeamTabProps) {
    const [project, setProject] = useState<Project>(initialProject);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isCrmPickerOpen, setIsCrmPickerOpen] = useState(false);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isLoadingContacts, setIsLoadingContacts] = useState(false);
    const [activeSuggestion, setActiveSuggestion] = useState<TeamSuggestion | null>(null);
    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

    const [newMember, setNewMember] = useState({
        name: '',
        role: '',
        email: '',
        phone: '',
        remuneration: '',
        quantity: '1',
        unitType: 'unidade',
        addToCrm: true
    });
    const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

    const totalValue = (parseFloat(newMember.remuneration) || 0) * (parseFloat(newMember.quantity) || 1);

    // Inteligência de Preço em Real-Time
    const pricingReference = React.useMemo(() => {
        if (!newMember.role) return null;

        const roleLower = newMember.role.toLowerCase();

        // 1. Procura no PRICING_DB (SATED/SALIC)
        const match = PRICING_DB.find(p =>
            p.item.toLowerCase().includes(roleLower) ||
            roleLower.includes(p.item.toLowerCase())
        );

        if (match) return { value: match.avgValue, source: match.source };

        // 2. Procura nas regras gerais do aiService
        if (roleLower.includes('coord') || roleLower.includes('dire')) return { value: 25000, source: 'SALIC' };
        if (roleLower.includes('tec') || roleLower.includes('roadie')) return { value: 8500, source: 'MERCADO' };

        return null;
    }, [newMember.role]);

    const team = project.team || [];

    // Gera sugestões baseadas na descrição (filtra as que já existem na equipe)
    const suggestions = aiService.suggestTeam(project.description || '', project.law || '')
        .filter((s: TeamSuggestion) => !team.some(m => m.role.toLowerCase() === s.role.toLowerCase()));

    const handleAddMember = async (e?: React.FormEvent, fromCrm?: Contact) => {
        if (e) e.preventDefault();
        setIsSubmitting(true);

        try {
            let updatedTeam;

            if (editingMemberId) {
                // Modo Edição
                updatedTeam = (project.team || []).map(m =>
                    m.id === editingMemberId ? {
                        ...m,
                        name: newMember.name,
                        role: newMember.role,
                        email: newMember.email,
                        phone: newMember.phone,
                        remuneration: parseFloat(newMember.remuneration) || 0
                    } : m
                );
            } else {
                // Modo Criação
                const member: TeamMember = fromCrm ? {
                    id: Math.random().toString(36).substr(2, 9),
                    name: fromCrm.name,
                    role: activeSuggestion?.role || fromCrm.tags[0] || 'Membro',
                    email: fromCrm.email,
                    phone: fromCrm.phone || '',
                    remuneration: activeSuggestion?.estimatedRemuneration || 0,
                    quantity: 1,
                    unitType: 'unidade',
                    paymentStatus: 'pending',
                    pendingTasks: 0
                } : {
                    id: Math.random().toString(36).substr(2, 9),
                    name: newMember.name,
                    role: newMember.role,
                    email: newMember.email,
                    phone: newMember.phone,
                    remuneration: parseFloat(newMember.remuneration) || 0,
                    quantity: parseFloat(newMember.quantity) || 1,
                    unitType: newMember.unitType,
                    paymentStatus: 'pending',
                    pendingTasks: 0
                };
                updatedTeam = [...(project.team || []), member];

                // Salva no CRM se solicitado
                if (!fromCrm && newMember.addToCrm) {
                    await crmService.create({
                        name: member.name,
                        category: 'producer',
                        email: member.email,
                        phone: member.phone,
                        location: 'Brasil',
                        status: 'active',
                        tags: [member.role],
                        notes: `Adicionado via equipe do projeto: ${project.name}`
                    });
                }
            }

            const updatedProject = { ...project, team: updatedTeam };
            await projectService.update(project.id, { team: updatedTeam });
            setProject(updatedProject);

            setIsModalOpen(false);
            setEditingMemberId(null);
            setNewMember({
                name: '',
                role: '',
                email: '',
                phone: '',
                remuneration: '',
                quantity: '1',
                unitType: 'unidade',
                addToCrm: true
            });
        } catch (error) {
            console.error("Erro ao salvar membro da equipe:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteMember = async (id: string) => {
        if (!confirm("Tem certeza que deseja remover este membro da equipe?")) return;

        try {
            const updatedTeam = (project.team || []).filter(m => m.id !== id);
            await projectService.update(project.id, { team: updatedTeam });
            setProject({ ...project, team: updatedTeam });
        } catch (error) {
            console.error("Erro ao remover membro:", error);
        }
    };

    const startEditingMember = (member: TeamMember) => {
        setEditingMemberId(member.id);
        setNewMember({
            name: member.name,
            role: member.role,
            email: member.email,
            phone: member.phone || '',
            remuneration: (member.remuneration || 0).toString(),
            quantity: (member.quantity || 1).toString(),
            unitType: (member.unitType || 'unidade') as string,
            addToCrm: false
        });
        setIsModalOpen(true);
        setActiveMenuId(null);
    };

    const loadContacts = async () => {
        setIsLoadingContacts(true);
        try {
            const data = await crmService.getAll();
            setContacts(data);
        } catch (error) {
            console.error("Erro ao carregar contatos:", error);
        } finally {
            setIsLoadingContacts(false);
        }
    };

    const handleOpenCrmPicker = (suggestion: TeamSuggestion) => {
        setActiveSuggestion(suggestion);
        setIsCrmPickerOpen(true);
        loadContacts();
    };

    const handleOpenNewMemberForm = (suggestion: TeamSuggestion) => {
        setActiveSuggestion(suggestion);
        setNewMember({
            ...newMember,
            role: suggestion.role,
            remuneration: (suggestion.estimatedRemuneration || 0).toString()
        });
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">

            {/* Team Header Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-panel p-5 border-l-4 border-l-brand-primary">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <Users size={14} className="text-brand-primary" /> Total da Equipe
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">{team.length} Membros</p>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-amber-500">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <AlertCircle size={14} className="text-amber-500" /> Pendências Totais
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">
                        {team.reduce((acc, member) => acc + (member.pendingTasks || 0), 0)}
                    </p>
                </div>

                <div className="glass-panel p-5 border-l-4 border-l-emerald-500">
                    <span className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-2">
                        <DollarSign size={14} className="text-emerald-500" /> Folha de Pagamento
                    </span>
                    <p className="text-2xl font-bold text-white mb-1">
                        R$ {team.reduce((acc, member) => acc + (member.remuneration || 0), 0).toLocaleString('pt-BR')}
                    </p>
                </div>
            </div>

            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    Membros do Projeto
                </h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            setActiveSuggestion(null);
                            setIsModalOpen(true);
                        }}
                        className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-brand-primary/20"
                    >
                        <UserPlus size={18} /> Adicionar Membro
                    </button>
                </div>
            </div>

            {/* Team List Table */}
            <div className="glass-panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/5">
                                <th className="px-6 py-4 text-[10px] uppercase text-slate-400 font-bold">Membro / Função</th>
                                <th className="px-6 py-4 text-[10px] uppercase text-slate-400 font-bold">Contato</th>
                                <th className="px-6 py-4 text-[10px] uppercase text-slate-400 font-bold">Pendências</th>
                                <th className="px-6 py-4 text-[10px] uppercase text-slate-400 font-bold">Remuneração</th>
                                <th className="px-6 py-4 text-[10px] uppercase text-slate-400 font-bold">Status Pgto</th>
                                <th className="px-6 py-4 text-[10px] uppercase text-slate-400 font-bold text-right">Ação</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {team.map((member) => (
                                <tr key={member.id} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-brand-primary font-bold">
                                                {member.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white group-hover:text-brand-primary transition-colors">{member.name}</p>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">{member.role}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                                <Mail size={12} className="text-slate-600" /> {member.email}
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                                <Phone size={12} className="text-slate-600" /> {member.phone}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${(member.pendingTasks || 0) > 0 ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}>
                                                {member.pendingTasks || 0} PENDÊNCIAS
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-mono text-white">
                                        R$ {(member.remuneration || 0).toLocaleString('pt-BR')}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded inline-flex items-center gap-1
                                            ${member.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                                member.paymentStatus === 'partially_paid' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                                    'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                                            {member.paymentStatus === 'paid' && <CheckCircle2 size={10} />}
                                            {member.paymentStatus === 'paid' ? 'PAGO' :
                                                member.paymentStatus === 'partially_paid' ? 'PARCIAL' : 'PENDENTE'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="relative inline-block text-left">
                                            <button
                                                onClick={() => setActiveMenuId(activeMenuId === member.id ? null : member.id)}
                                                className="p-2 text-slate-600 hover:text-white transition-colors"
                                            >
                                                <MoreVertical size={18} />
                                            </button>

                                            {activeMenuId === member.id && (
                                                <>
                                                    <div className="fixed inset-0 z-20" onClick={() => setActiveMenuId(null)} />
                                                    <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-white/10 rounded-xl shadow-2xl z-30 py-2 animate-in fade-in zoom-in-95 duration-100">
                                                        <button
                                                            onClick={() => startEditingMember(member)}
                                                            className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2"
                                                        >
                                                            <Edit2 size={14} /> Editar Dados
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteMember(member.id)}
                                                            className="w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                                                        >
                                                            <Trash2 size={14} /> Remover da Equipe
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/* Ghost Items (Sugestões da IA) */}
                            {suggestions.map((suggestion, idx) => (
                                <tr key={`ghost-${idx}`} className="bg-white/[0.01] transition-colors border-dashed border-white/5 opacity-40 hover:opacity-100 group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full border border-dashed border-white/20 flex items-center justify-center text-slate-600">
                                                <Sparkles size={16} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-400 italic">Vaga Sugerida</p>
                                                <p className="text-[10px] text-brand-primary uppercase tracking-widest flex items-center gap-1">
                                                    <Sparkles size={10} /> {suggestion.role}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td colSpan={3} className="px-6 py-4">
                                        <p className="text-xs text-slate-500 italic max-w-xs line-clamp-1">
                                            {suggestion.reason}
                                        </p>
                                    </td>
                                    <td colSpan={2} className="px-6 py-4 text-right">
                                        <div className="relative inline-block text-left">
                                            <button
                                                onClick={() => setActiveMenuId(activeMenuId === `suggestion-${idx}` ? null : `suggestion-${idx}`)}
                                                className="flex items-center gap-2 bg-white/5 hover:bg-brand-primary text-white px-4 py-2 rounded-lg text-xs font-bold transition-all border border-white/10"
                                            >
                                                Cadastrar Membro <ChevronDown size={14} />
                                            </button>

                                            {activeMenuId === `suggestion-${idx}` && (
                                                <>
                                                    <div className="fixed inset-0 z-20" onClick={() => setActiveMenuId(null)} />
                                                    <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-white/10 rounded-xl shadow-2xl z-30 py-2 animate-in fade-in zoom-in-95 duration-100">
                                                        <button
                                                            onClick={() => {
                                                                setActiveMenuId(null);
                                                                handleOpenCrmPicker(suggestion);
                                                            }}
                                                            className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2"
                                                        >
                                                            <Search size={14} /> Escolher do CRM
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setActiveMenuId(null);
                                                                handleOpenNewMemberForm(suggestion);
                                                            }}
                                                            className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2"
                                                        >
                                                            <UserPlus size={14} /> Novo Membro
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {team.length === 0 && suggestions.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500 italic">
                                        Nenhum membro ou sugestão disponível.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Adição (Novo Membro) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-md p-8 relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <X size={20} />
                        </button>

                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            {editingMemberId ? <Edit2 className="text-brand-primary" size={24} /> : <UserPlus className="text-brand-primary" size={24} />}
                            {editingMemberId ? 'Editar Membro' : activeSuggestion ? `Contratar ${activeSuggestion.role}` : 'Novo Membro da Equipe'}
                        </h2>

                        <form onSubmit={handleAddMember} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nome Completo</label>
                                <input
                                    required
                                    type="text"
                                    value={newMember.name}
                                    onChange={e => setNewMember({ ...newMember, name: e.target.value })}
                                    className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                    placeholder="Ex: João Silva"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Função / Cargo</label>
                                <input
                                    required
                                    type="text"
                                    value={newMember.role}
                                    onChange={e => setNewMember({ ...newMember, role: e.target.value })}
                                    className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={newMember.email}
                                        onChange={e => setNewMember({ ...newMember, email: e.target.value })}
                                        className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        placeholder="joao@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Telefone / WhatsApp</label>
                                    <input
                                        type="text"
                                        value={newMember.phone}
                                        onChange={e => setNewMember({ ...newMember, phone: e.target.value })}
                                        className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        placeholder="(00) 00000-0000"
                                    />
                                </div>
                            </div>

                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-4">
                                <label className="block text-xs font-bold text-brand-primary uppercase">Estrutura de Remuneração</label>

                                <div className="grid grid-cols-3 gap-3">
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Qtd</label>
                                        <input
                                            type="number"
                                            value={newMember.quantity}
                                            onChange={e => setNewMember({ ...newMember, quantity: e.target.value })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Unidade</label>
                                        <select
                                            value={newMember.unitType}
                                            onChange={e => setNewMember({ ...newMember, unitType: e.target.value })}
                                            className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        >
                                            <option value="unidade">Unidade / Cachê</option>
                                            <option value="mes">Mês (Salarial)</option>
                                            <option value="hora">Hora</option>
                                            <option value="diaria">Diária</option>
                                            <option value="verba">Verba Global</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Valor Unitário (R$)</label>
                                    <input
                                        type="number"
                                        value={newMember.remuneration}
                                        onChange={e => setNewMember({ ...newMember, remuneration: e.target.value })}
                                        className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-brand-primary outline-none"
                                        placeholder={pricingReference ? `Ref. ${pricingReference.source}: R$ ${pricingReference.value.toLocaleString()}` : "Ex: 2.500,00"}
                                    />
                                    {pricingReference && (
                                        <div className="flex justify-between mt-1 px-1">
                                            <span className="text-[9px] text-brand-primary font-bold animate-pulse">
                                                💡 Sugestão {pricingReference.source}: R$ {pricingReference.value.toLocaleString()}
                                            </span>
                                            {parseFloat(newMember.remuneration) > pricingReference.value && (
                                                <span className="text-[9px] text-rose-500 font-bold">
                                                    ⚠️ Acima da referência
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-400 uppercase">Valor Total do Contrato</span>
                                    <span className="text-lg font-mono font-bold text-brand-primary">
                                        R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/5">
                                <input
                                    type="checkbox"
                                    id="addToCrm"
                                    checked={newMember.addToCrm}
                                    onChange={e => setNewMember({ ...newMember, addToCrm: e.target.checked })}
                                    className="w-4 h-4 rounded border-slate-700 text-brand-primary focus:ring-brand-primary bg-slate-900"
                                />
                                <label htmlFor="addToCrm" className="text-xs text-slate-300">
                                    Atualizar/Adicionar ao CRM da Produtora
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-4 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={18} />}
                                Confirmar Contratação
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Escolha do CRM */}
            {isCrmPickerOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-2xl p-8 relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setIsCrmPickerOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <X size={20} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <Search className="text-brand-primary" size={24} />
                            <div>
                                <h2 className="text-xl font-bold text-white">Escolher do CRM</h2>
                                <p className="text-xs text-slate-400">Vaga: <span className="text-brand-primary font-bold">{activeSuggestion?.role}</span></p>
                            </div>
                        </div>

                        <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                            {isLoadingContacts ? (
                                <div className="py-10 flex flex-col items-center gap-2">
                                    <Loader2 className="animate-spin text-brand-primary" size={24} />
                                    <p className="text-xs text-slate-500">Consultando base de contatos...</p>
                                </div>
                            ) : contacts.length === 0 ? (
                                <p className="text-center py-10 text-slate-500">Nenhum contato encontrado no CRM.</p>
                            ) : (
                                contacts.map(contact => (
                                    <button
                                        key={contact.id}
                                        onClick={() => handleAddMember(undefined, contact)}
                                        className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-brand-primary/10 border border-white/5 hover:border-brand-primary/30 rounded-xl transition-all group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-brand-primary font-bold">
                                                {contact.name.charAt(0)}
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-bold text-white group-hover:text-brand-primary">{contact.name}</p>
                                                <div className="flex gap-2">
                                                    {contact.tags.slice(0, 2).map(tag => (
                                                        <span key={tag} className="text-[10px] text-slate-500 uppercase tracking-tighter">#{tag}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <UserCheck className="text-slate-600 group-hover:text-brand-primary" size={20} />
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* AI Team Insights */}
            <div className="glass-panel p-6 bg-brand-primary/5 border border-brand-primary/20 relative overflow-hidden">
                <div className="flex gap-4 items-start relative z-10">
                    <div className="p-3 bg-brand-primary/20 rounded-xl text-brand-primary shrink-0 animate-pulse">
                        <Sparkles size={24} />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-brand-primary mb-1 uppercase tracking-widest">IA Team Strategy</h4>
                        <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                            Com base na descrição do evento, sugeri {suggestions.length} funções críticas que ainda não foram preenchidas.
                            Você pode contratar novos profissionais ou escolher talentos da sua base do CRM para acelerar o processo.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}
