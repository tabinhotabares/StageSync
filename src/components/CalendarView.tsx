"use client";

import { useState, useMemo } from 'react';
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    isSameMonth,
    isSameDay,
    addDays,
    eachDayOfInterval,
    isToday
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Plus,
    Clock,
    MapPin,
    CheckCircle2,
    MoreHorizontal
} from 'lucide-react';
import { Project } from '@/types/project';

// Mocks estáticos de eventos extra (simulando API de Calendário)
const MOCK_GLOBAL_EVENTS = [
    { id: '1', title: 'Reunião SECULT', date: new Date(), type: 'meeting' },
    { id: '2', title: 'Prestação Contas ProAC', date: addDays(new Date(), 5), type: 'deadline' },
    { id: '3', title: 'Montagem Palco - Sto Amaro', date: addDays(new Date(), 12), type: 'production' },
    { id: '4', title: 'Show Estreia - Festival Jazz', date: addDays(new Date(), 15), type: 'show' },
];

interface CalendarViewProps {
    projects: Project[]; // Projetos reais para extrair datas
}

export function CalendarView({ projects }: CalendarViewProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Gera todas as datas a serem exibidas no grid (incluindo dias cinza do mês anterior/próximo)
    const calendarDays = useMemo(() => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);
        return eachDayOfInterval({ start: startDate, end: endDate });
    }, [currentMonth]);

    // Combina tarefas dos projetos com eventos mockados
    const allEvents = useMemo(() => {
        // 1. Eventos Globais Avulsos
        const events = [...MOCK_GLOBAL_EVENTS];

        // 2. Extrai Marcos dos Projetos Reais
        projects.forEach(p => {
            // Evento de Início
            if (p.startDate) {
                events.push({
                    id: `start-${p.id}`,
                    title: `Início: ${p.name}`,
                    date: new Date(p.startDate),
                    type: 'project_start'
                });
            }
            // Tarefas da IA Timeline
            if (p.aiTimeline?.tasks) {
                p.aiTimeline.tasks.forEach(task => {
                    events.push({
                        id: task.id,
                        title: `${task.title} (${p.name.substring(0, 15)}...)`,
                        date: new Date(task.date),
                        type: 'task'
                    });
                });
            }
            // LOGÍSTICA
            if (p.logistics) {
                // Viagens
                p.logistics.travels.forEach(t => {
                    events.push({
                        id: `travel-${t.id}`,
                        title: `✈️ ${t.origin.split(' ')[0]} ➝ ${t.destination.split(' ')[0]}`,
                        date: new Date(t.date),
                        type: 'travel'
                    });
                });
                // Hotéis (Check-in e Check-out)
                p.logistics.accommodations.forEach(h => {
                    events.push({
                        id: `hotel-in-${h.id}`,
                        title: `🏨 Check-in: ${h.hotelName}`,
                        date: new Date(h.checkIn + 'T14:00:00'),
                        type: 'hotel'
                    });
                    events.push({
                        id: `hotel-out-${h.id}`,
                        title: `🏨 Check-out: ${h.hotelName}`,
                        date: new Date(h.checkOut + 'T12:00:00'),
                        type: 'hotel'
                    });
                });
            }
        });
        return events;
    }, [projects]);

    // Função para pegar eventos do dia
    const getEventsForDay = (day: Date) => {
        return allEvents.filter(e => isSameDay(e.date, day));
    };

    // Eventos do dia selecionado (para Sidebar)
    const selectedDayEvents = getEventsForDay(selectedDate);

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const today = () => {
        const now = new Date();
        setCurrentMonth(now);
        setSelectedDate(now);
    };

    // Helper de Cores por Tipo
    const getEventStyle = (type: string) => {
        switch (type) {
            case 'deadline': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
            case 'show': return 'bg-brand-secondary/20 text-brand-secondary border-brand-secondary/30';
            case 'project_start': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
            case 'meeting': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'travel': return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
            case 'hotel': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
            default: return 'bg-slate-700/50 text-slate-300 border-slate-600';
        }
    };


    return (
        <div className="flex flex-col lg:flex-row h-full gap-6 animate-in fade-in duration-500">

            {/* Coluna Principal: Grid Calendário */}
            <div className="flex-1 glass-panel p-6 border border-white/5 flex flex-col">

                {/* Header Navegação */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-bold text-white capitalize">
                            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                        </h2>
                        <div className="flex bg-slate-900 rounded-lg p-1 border border-white/10">
                            <button onClick={prevMonth} className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white"><ChevronLeft size={20} /></button>
                            <button onClick={today} className="px-3 text-xs font-bold text-slate-400 hover:text-white border-l border-r border-white/5 mx-1">Hoje</button>
                            <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white"><ChevronRight size={20} /></button>
                        </div>
                    </div>
                    <button className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg shadow-brand-primary/20 transition-all">
                        <Plus size={16} /> Novo Evento
                    </button>
                </div>

                {/* Grid de Dias da Semana */}
                <div className="grid grid-cols-7 mb-4">
                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                        <div key={day} className="text-center text-xs font-bold text-slate-500 uppercase tracking-widest py-2">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Grid de Datas */}
                <div className="grid grid-cols-7 flex-1 auto-rows-fr border-t border-l border-white/5 bg-slate-900/50">
                    {calendarDays.map((day, idx) => {
                        const dayEvents = getEventsForDay(day);
                        const isCurrentMonth = isSameMonth(day, currentMonth);
                        const isSelected = isSameDay(day, selectedDate);
                        const isTodayDate = isToday(day);

                        return (
                            <div
                                key={day.toISOString()}
                                onClick={() => setSelectedDate(day)}
                                className={`
                            min-h-[100px] border-b border-r border-white/5 p-2 transition-colors cursor-pointer group relative hover:bg-white/5
                            ${!isCurrentMonth ? 'bg-black/20 opacity-40' : ''}
                            ${isSelected ? 'bg-brand-primary/5 ring-1 ring-inset ring-brand-primary/50' : ''}
                        `}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span
                                        className={`
                                    text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                                    ${isTodayDate ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/40' : 'text-slate-400'}
                                    ${!isCurrentMonth ? 'text-slate-600' : ''}
                                `}
                                    >
                                        {format(day, 'd')}
                                    </span>
                                    {dayEvents.length > 0 && (
                                        <span className="text-[10px] text-slate-500 font-mono hidden md:block">{dayEvents.length} eventos</span>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    {dayEvents.slice(0, 3).map((event, i) => (
                                        <div
                                            key={i}
                                            className={`text-[10px] px-1.5 py-0.5 rounded border truncate font-medium ${getEventStyle(event.type)}`}
                                            title={event.title}
                                        >
                                            {event.title}
                                        </div>
                                    ))}
                                    {dayEvents.length > 3 && (
                                        <div className="text-[10px] text-slate-500 pl-1 hover:text-white transition-colors">
                                            + {dayEvents.length - 3} mais
                                        </div>
                                    )}
                                </div>

                                {/* Botão Add Hover */}
                                <button className="absolute bottom-2 right-2 p-1 bg-white/10 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-brand-primary hover:scale-110">
                                    <Plus size={12} />
                                </button>
                            </div>
                        );
                    })}
                </div>

            </div>

            {/* Sidebar: Detalhes do Dia */}
            <div className="w-full lg:w-80 space-y-6">

                <div className="glass-panel p-6 border-l-4 border-l-brand-primary h-full">
                    <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                        <CalendarIcon size={18} className="text-brand-primary" />
                        {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
                    </h3>
                    <p className="text-sm text-slate-400 mb-6">Agenda do Dia</p>

                    {selectedDayEvents.length === 0 ? (
                        <div className="text-center py-10 border-2 border-dashed border-white/5 rounded-xl">
                            <p className="text-slate-500 text-sm mb-2">Nada agendado para hoje.</p>
                            <button className="text-brand-primary text-xs hover:underline">Adicionar compromisso</button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {selectedDayEvents.map((event, i) => (
                                <div key={i} className="group flex gap-3 pb-4 border-b border-white/5 last:border-0 relative">
                                    <div className="mt-1 flex flex-col items-center gap-1">
                                        <div className={`w-3 h-3 rounded-full border-2 border-slate-900 ring-2 ${getEventStyle(event.type).replace('bg-', 'bg-').split(' ')[0].replace('/20', '')}`}></div>
                                        <div className="w-0.5 h-full bg-white/5 group-last:hidden"></div>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-bold text-white leading-tight mb-1">{event.title}</h4>
                                        <div className="flex items-center gap-3 text-xs text-slate-400">
                                            <span className="flex items-center gap-1"><Clock size={12} /> {format(event.date, 'HH:mm')}</span>
                                            {event.type === 'show' && <span className="flex items-center gap-1"><MapPin size={12} /> Palco Principal</span>}
                                        </div>
                                    </div>
                                    <button className="absolute right-0 top-0 p-1 text-slate-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                        <MoreHorizontal size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Próximos Prazos */}
                <div className="glass-panel p-5 bg-gradient-to-br from-rose-500/5 to-transparent border border-rose-500/10">
                    <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-rose-500" /> Próximos Deadlines
                    </h4>
                    <ul className="space-y-3">
                        <li className="flex justify-between text-xs text-slate-300">
                            <span>Envio Prestação de Contas</span>
                            <span className="text-rose-400 font-mono font-bold">5 dias</span>
                        </li>
                        <li className="flex justify-between text-xs text-slate-300">
                            <span>Pagamento Fornecedores</span>
                            <span className="text-white font-mono font-bold">10/Fev</span>
                        </li>
                    </ul>
                </div>

            </div>

        </div>
    );
}
