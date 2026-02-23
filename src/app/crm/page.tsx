"use client";

import { useState, useEffect } from 'react';
import {
    Users,
    Search,
    Plus,
    Filter,
    Star,
    Mail,
    Phone,
    MapPin,
    MoreVertical,
    Briefcase,
    Music,
    Building2,
    GraduationCap,
    Loader2,
    ChevronRight
} from 'lucide-react';
import { crmService } from '@/lib/crmService';
import { Contact, ContactCategory } from '@/types/crm';
import Link from 'next/link';

export default function CrmPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState<ContactCategory | 'all'>('all');

    useEffect(() => {
        crmService.getAll().then(data => {
            setContacts(data);
            setLoading(false);
        });
    }, []);

    const filteredContacts = contacts.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesCategory = activeCategory === 'all' || c.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const getCategoryIcon = (cat: ContactCategory) => {
        switch (cat) {
            case 'artist': return <Music size={18} />;
            case 'supplier': return <Briefcase size={18} />;
            case 'venue': return <Building2 size={18} />;
            case 'client': return <Users size={18} />;
            default: return <GraduationCap size={18} />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'priority': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
            case 'active': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
            case 'negotiating': return 'text-brand-secondary bg-brand-secondary/10 border-brand-secondary/20';
            default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-20 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <Users className="text-brand-primary" size={32} /> CRM de Produtores
                    </h1>
                    <p className="text-slate-400">
                        Sua rede estratégica de artistas, fornecedores e parceiros culturais.
                    </p>
                </div>
                <button className="px-6 py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg font-bold shadow-lg shadow-brand-primary/20 flex items-center gap-2 transition-all active:scale-95">
                    <Plus size={20} /> Novo Contato
                </button>
            </div>

            {/* Toolbar de Filtros */}
            <div className="flex flex-col lg:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nome, tag ou especialidade..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all shadow-inner"
                    />
                </div>

                <div className="flex gap-2 p-1 bg-slate-900/50 rounded-xl border border-white/5 overflow-x-auto custom-scrollbar">
                    {(['all', 'artist', 'supplier', 'venue', 'client'] as const).map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap
                        ${activeCategory === cat
                                    ? 'bg-brand-primary text-white shadow-lg'
                                    : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                        >
                            {cat === 'all' ? 'Todos' : cat}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4 text-slate-500">
                    <Loader2 className="animate-spin text-brand-primary" size={40} />
                    <p>Sincronizando contatos...</p>
                </div>
            ) : filteredContacts.length === 0 ? (
                <div className="text-center py-20 glass-panel border-dashed border-2 border-white/5">
                    <Users size={48} className="mx-auto text-slate-700 mb-4" />
                    <h3 className="text-xl font-bold text-slate-500">Nenhum contato encontrado</h3>
                    <p className="text-slate-600">Tente ajustar seus filtros ou cadastre um novo parceiro.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredContacts.map((contact) => (
                        <div
                            key={contact.id}
                            className="glass-panel p-6 border border-white/5 hover:border-brand-primary/30 transition-all group relative overflow-hidden flex flex-col h-full"
                        >
                            {/* Background Glow Progressivo */}
                            <div className="absolute -right-10 -top-10 w-32 h-32 bg-brand-primary/5 rounded-full blur-3xl group-hover:bg-brand-primary/10 transition-all"></div>

                            <div className="flex justify-between items-start mb-5 pb-4 border-b border-white/5">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-slate-800 rounded-xl text-brand-secondary group-hover:bg-brand-primary group-hover:text-white transition-all shadow-lg">
                                        {getCategoryIcon(contact.category)}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white group-hover:text-brand-primary transition-colors leading-tight">{contact.name}</h3>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-0.5">{contact.category}</p>
                                    </div>
                                </div>
                                <div className={`p-1 flex gap-0.5`}>
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            size={10}
                                            className={i < contact.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-800'}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3 mb-6 flex-1">
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <Mail size={14} className="text-slate-500" />
                                    <span className="truncate">{contact.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <Phone size={14} className="text-slate-500" />
                                    <span>{contact.phone}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <MapPin size={14} className="text-slate-500" />
                                    <span>{contact.location}</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-6">
                                {contact.tags.map(tag => (
                                    <span key={tag} className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded-md border border-slate-700 font-medium">
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/5">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${getStatusColor(contact.status)}`}>
                                    {contact.status}
                                </span>
                                <Link
                                    href={`/crm/${contact.id}`}
                                    className="text-xs text-slate-500 hover:text-white flex items-center gap-1 font-bold group/link"
                                >
                                    Perfil Completo <ChevronRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}
