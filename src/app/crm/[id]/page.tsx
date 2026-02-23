"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Instagram,
    Globe,
    Star,
    Calendar,
    MessageSquare,
    Edit3,
    History,
    Zap,
    MoreVertical,
    CheckCircle2,
    AlertCircle,
    Music,
    Building2,
    Briefcase,
    Users,
    Plus
} from 'lucide-react';
import { crmService } from '@/lib/crmService';
import { Contact, ContactCategory } from '@/types/crm';
import Link from 'next/link';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function ContactDetails() {
    const params = useParams();
    const router = useRouter();
    const [contact, setContact] = useState<Contact | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            crmService.getById(params.id as string).then(data => {
                setContact(data || null);
                setLoading(false);
            });
        }
    }, [params.id]);

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="animate-spin text-brand-primary">
                    <Zap size={40} />
                </div>
            </div>
        );
    }

    if (!contact) {
        return (
            <div className="flex h-[60vh] flex-col items-center justify-center text-center">
                <AlertCircle size={48} className="text-rose-500 mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Contato não encontrado</h2>
                <Link href="/crm" className="text-brand-primary hover:underline">Voltar para o CRM</Link>
            </div>
        );
    }

    const getCategoryIcon = (cat: ContactCategory) => {
        switch (cat) {
            case 'artist': return <Music size={24} />;
            case 'supplier': return <Briefcase size={24} />;
            case 'venue': return <Building2 size={24} />;
            case 'theater_group': return <Building2 size={24} />;
            default: return <Users size={24} />;
        }
    };

    return (
        <div className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-20">

            {/* Top Bar Navigation */}
            <div className="flex justify-between items-center mb-10">
                <Link href="/crm" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Voltar para Lista</span>
                </Link>
                <div className="flex gap-3">
                    <button className="p-2.5 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-white transition-all">
                        <Edit3 size={18} />
                    </button>
                    <button className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                        <MoreVertical size={18} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Profile Card */}
                <div className="space-y-6">
                    <div className="glass-panel p-8 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary shadow-[0_0_15px_rgba(139,92,246,0.5)]"></div>

                        <div className="w-24 h-24 bg-slate-800 rounded-3xl mx-auto mb-6 flex items-center justify-center text-brand-primary shadow-2xl border border-white/5 group relative">
                            <div className="absolute inset-0 bg-brand-primary/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            {getCategoryIcon(contact.category)}
                        </div>

                        <h1 className="text-3xl font-bold text-white mb-1">{contact.name}</h1>
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-4">{contact.category.replace('_', ' ')}</p>

                        <div className="flex justify-center gap-1 mb-8">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={16} className={i < contact.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-800'} />
                            ))}
                        </div>

                        <div className="space-y-3 pt-6 border-t border-white/5">
                            <div className="flex items-center justify-center gap-2 text-slate-400 hover:text-brand-primary transition-colors cursor-pointer p-2 rounded-lg hover:bg-white/5">
                                <Phone size={16} /> <span>{contact.phone}</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 text-slate-400 hover:text-brand-primary transition-colors cursor-pointer p-2 rounded-lg hover:bg-white/5">
                                <Mail size={16} /> <span className="truncate max-w-[200px]">{contact.email}</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 text-slate-400 p-2">
                                <MapPin size={16} /> <span>{contact.location}</span>
                            </div>
                        </div>

                        <div className="flex justify-center gap-4 mt-8 pt-6 border-t border-white/5">
                            {contact.socials?.instagram && (
                                <button className="p-3 bg-slate-900 rounded-xl text-slate-500 hover:text-white transition-all hover:-translate-y-1">
                                    <Instagram size={20} />
                                </button>
                            )}
                            {contact.socials?.website && (
                                <button className="p-3 bg-slate-900 rounded-xl text-slate-500 hover:text-white transition-all hover:-translate-y-1">
                                    <Globe size={20} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="glass-panel p-6 bg-brand-primary/5 border-l-4 border-l-brand-primary">
                        <h3 className="text-sm font-bold text-brand-primary mb-3 flex items-center gap-2">
                            <Zap size={16} /> IA Connect
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                            O perfil de <strong>{contact.name}</strong> combina com o projeto <em>Festival Jazz 2026</em>.
                            {contact.category === 'artist' && " O cachê médio para este período está em linha com o budget aprovado."}
                        </p>
                        <button className="mt-4 w-full py-2 bg-brand-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-lg shadow-lg shadow-brand-primary/20 hover:bg-brand-primary/90 transition-all">
                            Sugerir Contratação
                        </button>
                    </div>
                </div>

                {/* Right Column: Interaction Records & Notes */}
                <div className="lg:col-span-2 space-y-8">

                    <div className="glass-panel p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <History size={20} className="text-brand-secondary" />
                                Histórico de Interação
                            </h2>
                            <button className="text-xs text-brand-secondary hover:underline flex items-center gap-1">
                                <Plus size={14} /> Registrar Contato
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="relative pl-6 border-l border-white/10 space-y-8">
                                <div className="relative">
                                    <span className="absolute -left-[31px] top-1 bg-brand-secondary h-2.5 w-2.5 rounded-full ring-4 ring-slate-900"></span>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-sm font-bold text-white">Último Contato Realizado</h4>
                                            <p className="text-xs text-slate-500">Realizado por: Marcos (Produtor)</p>
                                        </div>
                                        <span className="text-[10px] text-slate-500 font-mono">
                                            {contact.lastInteraction ? format(new Date(contact.lastInteraction), "dd/MM/yyyy", { locale: ptBR }) : '--'}
                                        </span>
                                    </div>
                                    <div className="mt-3 p-4 bg-white/5 rounded-xl border border-white/5 text-sm text-slate-300 italic">
                                        "{contact.notes || "Nenhuma nota específica registrada."}"
                                    </div>
                                </div>

                                <div className="relative opacity-60">
                                    <span className="absolute -left-[31px] top-1 bg-slate-700 h-2.5 w-2.5 rounded-full ring-4 ring-slate-900"></span>
                                    <div className="flex justify-between items-start">
                                        <h4 className="text-sm font-bold text-slate-400">Primeiro Contato / Cadastro</h4>
                                        <span className="text-[10px] text-slate-600 font-mono">10/01/2026</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel p-8">
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                            <MessageSquare size={20} className="text-emerald-500" />
                            Notas e Tags Estratégicas
                        </h2>

                        <div className="flex flex-wrap gap-2 mb-8">
                            {contact.tags.map(tag => (
                                <span key={tag} className="px-3 py-1 bg-slate-800 text-slate-300 text-xs rounded-full border border-slate-700 hover:border-brand-primary transition-colors cursor-default">
                                    #{tag}
                                </span>
                            ))}
                            <button className="px-3 py-1 border border-dashed border-slate-700 text-slate-500 text-xs rounded-full hover:border-white hover:text-white transition-all">
                                + Adicionar Tag
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-900/50 rounded-xl border border-white/5">
                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Status do Relacionamento</p>
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${contact.status === 'priority' ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}></div>
                                    <span className="text-sm text-white font-medium capitalize">{contact.status}</span>
                                </div>
                            </div>
                            <div className="p-4 bg-slate-900/50 rounded-xl border border-white/5">
                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Confiança Técnica</p>
                                <div className="text-sm text-white font-medium">98.5% (Baseado em 12 entregas)</div>
                            </div>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}
