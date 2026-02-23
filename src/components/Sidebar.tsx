"use client";

import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Users,
    FileText,
    Truck,
    Settings,
    Calendar,
    Menu,
    X
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
    { icon: FileText, label: 'Projetos & Editais', href: '/projects' },
    { icon: Truck, label: 'Logística IA', href: '/logistics' },
    { icon: Calendar, label: 'Calendário Global', href: '/calendar' },
    { icon: Users, label: 'CRM Produtora', href: '/crm' },
];

export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    // Fecha o menu ao mudar de rota (mobile)
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    const toggleMenu = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Mobile Header / Toggle Button */}
            <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900/80 backdrop-blur-lg border-b border-white/5 z-[60] flex items-center justify-between px-6">
                <h1 className="text-xl font-bold tracking-tighter text-gradient">STAGESYNC</h1>
                <button
                    onClick={toggleMenu}
                    className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Backdrop Overlay (Mobile) */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] lg:hidden animate-in fade-in duration-300"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                w-64 h-screen fixed left-0 top-0 glass-panel rounded-none border-y-0 border-l-0 
                flex flex-col p-6 z-[60] transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="mb-10 mt-2 hidden lg:block">
                    <h1 className="text-2xl font-bold tracking-tighter text-gradient">STAGESYNC</h1>
                    <p className="text-[10px] text-slate-500 tracking-[0.2em] uppercase mt-1">Produtora 360°</p>
                </div>

                {/* Mobile Close Button inside Sidebar (Optional) */}
                <div className="lg:hidden flex justify-between items-center mb-10">
                    <h1 className="text-xl font-bold tracking-tighter text-gradient">STAGESYNC</h1>
                    <button onClick={() => setIsOpen(false)} className="text-slate-400">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1">
                    {menuItems.map((item, index) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={index}
                                href={item.href}
                                className={`
                                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                                    ${isActive
                                        ? 'bg-brand-primary/10 text-white border border-brand-primary/20'
                                        : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}
                                `}
                            >
                                <item.icon
                                    size={18}
                                    className={isActive ? 'text-brand-primary' : 'group-hover:text-brand-primary'}
                                />
                                <span className={`font-medium text-sm ${isActive ? 'text-white' : ''}`}>
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-6 border-t border-white/5">
                    <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white w-full transition-colors group">
                        <Settings size={18} className="group-hover:rotate-45 transition-transform" />
                        <span className="font-medium text-sm">Configurações</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
