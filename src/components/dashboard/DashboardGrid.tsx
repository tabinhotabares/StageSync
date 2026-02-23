"use client";

import { useState, useEffect } from 'react';
import {
    Settings2,
    Check,
    Trash2,
    Plus,
    Maximize2,
    Minimize2,
    GripVertical
} from 'lucide-react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
    DragStartEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    rectSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ProjectsWidget } from './ProjectsWidget';
import { TimelineWidget } from './TimelineWidget';
import { FiscalWidget } from './FiscalWidget';
import clsx from 'clsx';
import { v4 as uuidv4 } from 'uuid';

// Identificadores dos Tipos de Widgets
type WidgetType = 'projects' | 'timeline' | 'fiscal';

// Tamanhos Suportados
type WidgetSize = '1x1' | '1x2' | '2x1' | '2x2' | '3x1';

interface WidgetInstance {
    instanceId: string;
    type: WidgetType;
    size: WidgetSize;
}

interface WidgetConfig {
    component: React.ComponentType<{ size?: WidgetSize }>;
    availableSizes: WidgetSize[];
    label: string;
    defaultSize: WidgetSize;
}

// Registro de Configurações
const widgetRegistry: Record<WidgetType, WidgetConfig> = {
    projects: {
        component: ProjectsWidget,
        label: 'Projetos & Editais',
        availableSizes: ['1x1', '2x2', '2x1', '3x1'],
        defaultSize: '2x2'
    },
    timeline: {
        component: TimelineWidget,
        label: 'Cronograma IA',
        availableSizes: ['1x1', '1x2', '2x2'],
        defaultSize: '1x2'
    },
    fiscal: {
        component: FiscalWidget,
        label: 'Alertas Fiscais',
        availableSizes: ['1x1', '2x1', '2x2', '3x1'],
        defaultSize: '2x1'
    }
};

const sizeClasses: Record<WidgetSize, string> = {
    '1x1': 'col-span-1 row-span-1 min-h-[200px]',
    '1x2': 'col-span-1 row-span-2 min-h-[420px]',
    '2x1': 'col-span-1 md:col-span-2 row-span-1 min-h-[200px]',
    '2x2': 'col-span-1 md:col-span-2 row-span-2 min-h-[420px]',
    '3x1': 'col-span-1 md:col-span-3 row-span-1 min-h-[200px]',
};

// Componente Sortable Individual
function SortableWidget({ item, isEditing, onSizeChange, onRemove }: {
    item: WidgetInstance,
    isEditing: boolean,
    onSizeChange: (id: string, newSize: WidgetSize) => void,
    onRemove: (id: string) => void
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: item.instanceId, disabled: !isEditing });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1, // Eleva o item arrastado
        opacity: isDragging ? 0.5 : 1,
    };

    const config = widgetRegistry[item.type];

    // Safety guard: se o widget foi removido do código mas ainda está no estado
    if (!config) return null;

    const WidgetComponent = config.component;

    const cycleSize = () => {
        const currentIndex = config.availableSizes.indexOf(item.size);
        const nextIndex = (currentIndex + 1) % config.availableSizes.length;
        onSizeChange(item.instanceId, config.availableSizes[nextIndex]);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={clsx(
                sizeClasses[item.size],
                "relative group/widget transition-colors duration-200 rounded-xl",
                isEditing && "ring-2 ring-transparent hover:ring-brand-primary/50",
                isDragging && "ring-brand-primary shadow-2xl"
            )}
        >
            {/* Overlay de Edição */}
            {isEditing && (
                <div className="absolute inset-0 z-20 bg-slate-900/40 opacity-0 group-hover/widget:opacity-100 transition-opacity rounded-xl backdrop-blur-sm border-2 border-brand-primary/30 flex flex-col justify-between p-3">

                    {/* Header do Overlay: Drag Handle */}
                    <div className="flex justify-between items-start">
                        <div
                            {...attributes}
                            {...listeners}
                            className="cursor-move p-2 bg-slate-800 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors shadow-lg"
                            title="Arraste para mover"
                        >
                            <GripVertical size={20} />
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => onRemove(item.instanceId)}
                                className="p-2 bg-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white rounded transition-colors"
                                title="Remover Widget"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Footer do Overlay: Resize */}
                    <div className="flex justify-end">
                        <button
                            onClick={cycleSize}
                            className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary text-white rounded font-bold text-xs shadow-lg hover:bg-brand-primary/90 transition-transform active:scale-95"
                        >
                            {item.size === '1x1' ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                            {item.size}
                        </button>
                    </div>

                </div>
            )}

            {/* Conteúdo do Widget */}
            <div className={clsx("h-full w-full overflow-hidden rounded-xl bg-slate-900 border border-white/5 shadow-xl", isEditing && "pointer-events-none grayscale opacity-60")}>
                <WidgetComponent size={item.size} />
            </div>
        </div>
    );
}

export function DashboardGrid() {
    const [isEditing, setIsEditing] = useState(false);
    const [items, setItems] = useState<WidgetInstance[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null); // Item sendo arrastado

    // Carregar estado inicial (simulado)
    useEffect(() => {
        const savedLayout = localStorage.getItem('dashboard_layout');
        if (savedLayout) {
            try {
                const parsed = JSON.parse(savedLayout);
                // Filtra para garantir que só carregamos widgets que ainda existem no registro
                const validItems = parsed.filter((item: any) => widgetRegistry[item.type as WidgetType]);
                setItems(validItems.length > 0 ? validItems : []);

                // Se o filtro removeu algo, resetamos se ficou vazio ou apenas usamos os válidos
                if (validItems.length === 0) resetLayout();
            } catch (e) {
                console.error("Layout inválido, resetando.");
                resetLayout();
            }
        } else {
            resetLayout();
        }
    }, []);

    // Salvar no localStorage sempre que mudar
    useEffect(() => {
        if (items.length > 0) {
            localStorage.setItem('dashboard_layout', JSON.stringify(items));
        }
    }, [items]);

    const resetLayout = () => {
        setItems([
            { instanceId: uuidv4(), type: 'projects', size: '2x2' },
            { instanceId: uuidv4(), type: 'timeline', size: '1x2' },
            { instanceId: uuidv4(), type: 'fiscal', size: '2x1' }
        ]);
    };

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: any) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setItems((items) => {
                const oldIndex = items.findIndex((item) => item.instanceId === active.id);
                const newIndex = items.findIndex((item) => item.instanceId === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
        setActiveId(null);
    };

    const handleSizeChange = (id: string, newSize: WidgetSize) => {
        setItems(prev => prev.map(item =>
            item.instanceId === id ? { ...item, size: newSize } : item
        ));
    };

    const handleRemove = (id: string) => {
        setItems(prev => prev.filter(item => item.instanceId !== id));
    };

    const handleAddWidget = (type: WidgetType) => {
        const config = widgetRegistry[type];
        setItems(prev => [{
            instanceId: uuidv4(),
            type,
            size: config.defaultSize
        }, ...prev]);
    };

    // Encontra item ativo para o Overlay de Drag
    const activeItem = activeId ? items.find(i => i.instanceId === activeId) : null;

    return (
        <div className="relative pb-20">

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-white/5 gap-4 sticky top-0 bg-background/95 backdrop-blur z-30 py-4 -mx-4 px-4 shadow-sm">
                <div className="flex items-center gap-4">
                    {isEditing ? (
                        <div className="flex items-center gap-2 animate-in slide-in-from-left duration-300">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-2">Widgets Disponíveis:</span>
                            {(['projects', 'timeline', 'fiscal'] as WidgetType[]).map(type => (
                                <button
                                    key={type}
                                    onClick={() => handleAddWidget(type)}
                                    className="group relative px-3 py-2 bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary border border-brand-primary/20 rounded-lg text-xs transition-all active:scale-95 flex flex-col items-center gap-1"
                                >
                                    <Plus size={16} />
                                    <span className="font-bold">{widgetRegistry[type].label.split(' ')[0]}</span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="text-slate-400 text-sm">
                            Bem-vindo ao seu painel de controle.
                        </div>
                    )}
                </div>

                <div className="flex gap-2 w-full md:w-auto justify-end">
                    {isEditing ? (
                        <>
                            <button
                                onClick={resetLayout}
                                className="px-4 py-2 bg-white/5 text-slate-400 border border-white/10 rounded-lg text-xs hover:bg-white/10 hover:text-white transition-colors"
                            >
                                Resetar Padrão
                            </button>
                            <div className='w-px bg-white/10 mx-2 h-8 self-center'></div>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 active:scale-95"
                            >
                                <Check size={18} strokeWidth={3} /> Salvar Layout
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="text-white hover:bg-white/10 flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:border-white/20 shadow-lg"
                        >
                            <Settings2 size={16} /> Editar Dashboard
                        </button>
                    )}
                </div>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={items.map(i => i.instanceId)}
                    strategy={rectSortingStrategy}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-min min-h-[500px]">
                        {items.map((item) => (
                            <SortableWidget
                                key={item.instanceId}
                                item={item}
                                isEditing={isEditing}
                                onSizeChange={handleSizeChange}
                                onRemove={handleRemove}
                            />
                        ))}
                    </div>
                </SortableContext>

                {/* Overlay que segue o cursor enquanto arrasta */}
                <DragOverlay dropAnimation={{
                    sideEffects: defaultDropAnimationSideEffects({
                        styles: {
                            active: {
                                opacity: '0.4',
                            },
                        },
                    }),
                }}>
                    {activeItem ? (
                        <div className={clsx(
                            sizeClasses[activeItem.size],
                            "opacity-90 scale-105 shadow-2xl ring-2 ring-brand-primary rounded-xl overflow-hidden bg-slate-900 pointer-events-none grayscale"
                        )}>
                            {/* Renderiza uma versão estática do componente arrastado */}
                            {(() => {
                                const C = widgetRegistry[activeItem.type].component;
                                return <C size={activeItem.size} />;
                            })()}
                        </div>
                    ) : null}
                </DragOverlay>

            </DndContext>

            {items.length === 0 && (
                <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/50">
                    <h3 className="text-xl font-bold text-slate-500 mb-2">Seu Dashboard está vazio</h3>
                    <p className="text-slate-600 mb-6">Clique em "Editar Dashboard" para adicionar painéis.</p>
                    <button onClick={() => setIsEditing(true)} className="text-brand-primary hover:underline font-bold">Adicionar Widgets</button>
                </div>
            )}

        </div>
    );
}
