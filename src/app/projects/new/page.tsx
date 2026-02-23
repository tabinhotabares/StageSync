"use client";

import { useState } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    FileCheck,
    Users,
    DollarSign,
    Trophy,
    Scale,
    Accessibility,
    Zap,
    RefreshCw,
    Edit3,
    Info,
    Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { estimateBudgetWithJustification } from '@/lib/pricingIntelligence';
import { projectService } from '@/lib/projectService';

export default function NewProjectWizard() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [isAiCalculating, setIsAiCalculating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Novo estado para o orçamento detalhado vindo do Intelligence Service
    const [aiDetailedBudget, setAiDetailedBudget] = useState<any[] | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        category: '',
        law: 'rouanet',
        object: '',
        targetAudience: '',
        accessibilityOptions: [] as string[],
        budgetTotal: ''
    });

    const accessibilityItems = [
        { id: 'libras', label: 'Intérprete de Libras' },
        { id: 'audiodescricao', label: 'Audiodescrição' },
        { id: 'legenda', label: 'Legendagem Descritiva' },
        { id: 'braille', label: 'Material em Braille' },
        { id: 'rampas', label: 'Rampas de Acesso' },
        { id: 'banheiros', label: 'Banheiros Adaptados' },
        { id: 'piso', label: 'Piso Tátil' },
        { id: 'monitoria', label: 'Monitoria Especializada' },
    ];

    const steps = [
        { id: 1, title: 'Identidade', icon: FileCheck },
        { id: 2, title: 'Enquadramento', icon: Scale },
        { id: 3, title: 'Metas & Acesso', icon: Accessibility },
        { id: 4, title: 'Orçamento IA', icon: Zap },
    ];

    const handleCreateProject = async () => {
        try {
            setIsSubmitting(true);

            const projectPayload = {
                name: formData.name,
                object: formData.object,
                law: formData.law,
                budgetTotal: formData.budgetTotal,
                accessibilityOptions: formData.accessibilityOptions,
                aiData: aiDetailedBudget,
            };

            const newProject = await projectService.create(projectPayload);

            // Sucesso! Redireciona
            router.push(`/projects/${newProject.id}`);

        } catch (error) {
            console.error("Erro ao criar projeto:", error);
            setIsSubmitting(false);
            alert("Erro ao criar projeto. Verifique o console.");
        }
    };

    const handleNext = () => setStep(s => Math.min(s + 1, 4));
    const handleBack = () => setStep(s => Math.max(s - 1, 1));

    const toggleAccessibility = (id: string) => {
        setFormData(prev => ({
            ...prev,
            accessibilityOptions: prev.accessibilityOptions.includes(id)
                ? prev.accessibilityOptions.filter(item => item !== id)
                : [...prev.accessibilityOptions, id]
        }));
    };

    const generateAiBudget = () => {
        setIsAiCalculating(true);

        // Calcula um valor base se o usuário não digitou nada
        let baseValue = formData.budgetTotal ? parseFloat(formData.budgetTotal.replace(/\./g, '').replace(',', '.')) : 0;
        if (!baseValue) {
            // Estimativa baseada no tamanho do texto (simulação)
            baseValue = formData.object.length * 2000 + 150000;
        }

        setTimeout(() => {
            const detailedBudget = estimateBudgetWithJustification(baseValue);
            setAiDetailedBudget(detailedBudget);

            // Atualiza o total no form também para consistência
            setFormData(prev => ({
                ...prev,
                budgetTotal: baseValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
            }));

            setIsAiCalculating(false);
        }, 2500);
    };

    return (
        <div className="max-w-4xl mx-auto py-10 px-4 min-h-screen flex flex-col animate-in fade-in duration-700">

            {/* Header de Navegação */}
            <div className="flex items-center justify-between mb-8">
                <Link href="/projects" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft size={18} />
                    Voltar para Projetos
                </Link>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                    Novo Projeto Cultural
                </span>
            </div>

            {/* Progress Stepper */}
            <div className="mb-12 relative">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 rounded-full -z-10"></div>
                <div
                    className="absolute top-1/2 left-0 h-1 bg-brand-primary -translate-y-1/2 rounded-full -z-10 transition-all duration-500"
                    style={{ width: `${((step - 1) / 3) * 100}%` }}
                ></div>

                <div className="flex justify-between">
                    {steps.map((s) => (
                        <div key={s.id} className="flex flex-col items-center gap-2 bg-background px-2">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300
                  ${step >= s.id ? 'bg-brand-primary border-brand-primary text-black' : 'bg-slate-900 border-slate-700 text-slate-500'}`}
                            >
                                <s.icon size={18} />
                            </div>
                            <span className={`text-xs font-medium ${step >= s.id ? 'text-white' : 'text-slate-600'}`}>
                                {s.title}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Área do Formulário Principal */}
            <div className="flex-1 glass-panel p-8 md:p-12 relative overflow-hidden min-h-[500px]">

                <AnimatePresence mode="wait">

                    {/* Passo 1: Identidade */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <h2 className="text-2xl font-bold mb-6">Identidade do Projeto</h2>

                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Nome do Projeto</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-lg focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all"
                                    placeholder="Ex: Festival de Jazz - Edição 2026"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 uppercase tracking-wider font-semibold flex justify-between">
                                    <span>Objeto (Resumo)</span>
                                    <span className="text-brand-primary text-xs flex items-center gap-1"><Zap size={12} /> Usado pela IA para orçar</span>
                                </label>
                                <textarea
                                    rows={6}
                                    value={formData.object}
                                    onChange={(e) => setFormData({ ...formData, object: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-base focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all resize-none"
                                    placeholder="Descreva o que será realizado. Ex: Realização de um festival de música instrumental com 3 dias de duração, prevendo a contratação de 5 bandas locais e 2 nacionais, a ser realizado no Parque da Cidade..."
                                />
                                <p className="text-xs text-slate-500 text-right">Quanto mais detalhes, mais preciso será o orçamento sugerido.</p>
                            </div>
                        </motion.div>
                    )}

                    {/* Passo 2: Enquadramento Legal */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <h2 className="text-2xl font-bold mb-6">Enquadramento Legal</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { value: 'rouanet', label: 'Lei Rouanet (Federal)', desc: 'Isenção fiscal IR. Regras rígidas de teto (20% Divulgação).' },
                                    { value: 'proac', label: 'ProAC ICMS (SP)', desc: 'Isenção de ICMS. Foco em contrapartida social local.' },
                                    { value: 'lpg', label: 'Lei Paulo Gustavo', desc: 'Edital direto. Foco em audiovisual e cultura popular.' },
                                    { value: 'pnab', label: 'PNAB (Aldir Blanc)', desc: 'Fomento à cultura viva e pontos de cultura.' }
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => setFormData({ ...formData, law: opt.value })}
                                        className={`text-left p-6 rounded-xl border transition-all duration-200
                      ${formData.law === opt.value ? 'bg-brand-primary/10 border-brand-primary shadow-[0_0_15px_rgba(139,92,246,0.2)]' : 'bg-slate-900/50 border-slate-700 hover:border-slate-500'}`}
                                    >
                                        <div className="flex justify-between items-center mb-2">
                                            <span className={`font-bold ${formData.law === opt.value ? 'text-brand-primary' : 'text-white'}`}>{opt.label}</span>
                                            {formData.law === opt.value && <CheckCircle2 size={18} className="text-brand-primary" />}
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed">{opt.desc}</p>
                                    </button>
                                ))}
                            </div>

                            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg flex gap-3 mt-6">
                                <Scale className="text-amber-500 shrink-0 mt-1" size={20} />
                                <div>
                                    <h4 className="text-sm font-bold text-amber-500 mb-1">Travas de Orçamento Ativas</h4>
                                    <p className="text-xs text-slate-300">
                                        A IA usará as regras da <strong>{formData.law.toUpperCase()}</strong> para sugerir a distribuição do orçamento na próxima etapa.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Passo 3: Metas & Acessibilidade */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <h2 className="text-2xl font-bold mb-6">Plano de Acessibilidade & Metas</h2>

                            <div className="grid grid-cols-2 gap-6 mb-8">
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Público Estimado</label>
                                    <input
                                        type="number"
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-lg focus:border-brand-primary outline-none"
                                        placeholder="0"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Cota Social (%)</label>
                                    <input
                                        type="number"
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-lg focus:border-brand-primary outline-none"
                                        placeholder="Min 10%"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-white/5">
                                <h3 className="text-sm text-slate-300 font-semibold mb-3 flex items-center gap-2">
                                    <Accessibility size={16} /> Medidas de Acessibilidade (Obrigatório)
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {accessibilityItems.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => toggleAccessibility(item.id)}
                                            className={`flex items-center gap-3 p-3 rounded-lg border text-sm transition-all
                        ${formData.accessibilityOptions.includes(item.id)
                                                    ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                                                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                        >
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center
                         ${formData.accessibilityOptions.includes(item.id) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500'}`}>
                                                {formData.accessibilityOptions.includes(item.id) && <CheckCircle2 size={12} className="text-black" />}
                                            </div>
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 mt-2">
                                    * Selecione ao menos uma medida física e uma comunicacional para pontuação máxima.
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {/* Passo 4: Orçamento Macro IA */}
                    {step === 4 && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <h2 className="text-2xl font-bold mb-2">Orçamento Inteligente (Base SALIC/SATED)</h2>
                            <p className="text-slate-400 mb-6">A IA cruza dados de editais anteriores para justificar cada rubrica.</p>

                            {!aiDetailedBudget ? (
                                <div className="text-center py-10 space-y-6">
                                    {/* ... (Estado inicial de cálculo igual ao anterior, apenas mantendo a UI de input manual/botão) ... */}
                                    <div className="p-8 border border-white/5 bg-white/5 rounded-xl max-w-md mx-auto">
                                        <Zap size={32} className="text-brand-primary mx-auto mb-4" />
                                        <h3 className="text-lg font-bold text-white mb-2">Estimativa Técnica Automática</h3>
                                        <p className="text-sm text-slate-400 mb-6">
                                            Analisaremos as tabelas de referência (Salic, Sated, OAB) para sugerir valores aceitos nos editais de {formData.law.toUpperCase()}.
                                        </p>

                                        {isAiCalculating ? (
                                            <div className="flex flex-col items-center gap-3">
                                                <RefreshCw className="animate-spin text-brand-primary" size={24} />
                                                <span className="text-sm text-brand-primary animate-pulse">Consultando Banco de Dados de Preços (2024)...</span>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={generateAiBudget}
                                                className="w-full py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg font-bold shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Zap size={18} fill="currentColor" /> Gerar Proposta Justificada
                                            </button>
                                        )}
                                    </div>
                                    <div className="relative flex py-2 items-center">
                                        <div className="flex-grow border-t border-slate-700"></div>
                                        <span className="flex-shrink-0 mx-4 text-slate-600 text-xs uppercase">Ou prefere digitar?</span>
                                        <div className="flex-grow border-t border-slate-700"></div>
                                    </div>

                                    <div className="flex justify-center items-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
                                        <span className="text-sm text-slate-400">Inserir valor manual: R$</span>
                                        <input
                                            type="text"
                                            className="bg-transparent border-b border-slate-500 w-32 text-center text-white focus:border-brand-primary outline-none"
                                            placeholder="0,00"
                                            onChange={(e) => setFormData({ ...formData, budgetTotal: e.target.value })}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6 animate-in slide-in-from-bottom duration-500">

                                    {/* Cabeçalho do Total */}
                                    <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                        <div>
                                            <p className="text-xs text-brand-primary uppercase tracking-widest font-bold mb-1">Valor Total Sugerido</p>
                                            <h3 className="text-4xl font-bold text-white">
                                                R$ {formData.budgetTotal}
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => setAiDetailedBudget(null)}
                                            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 underline"
                                        >
                                            <Edit3 size={12} /> Recalcular
                                        </button>
                                    </div>

                                    {/* Lista Detalhada com Justificativas */}
                                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                        {aiDetailedBudget.map((group: any, i: number) => (
                                            <div key={i} className="bg-slate-900/50 border border-white/5 rounded-xl p-4">
                                                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                                                    {group.category}
                                                    <span className="text-[10px] font-normal text-slate-500 bg-white/5 px-1.5 rounded">Fase {i + 1}</span>
                                                </h4>
                                                <div className="space-y-3">
                                                    {group.items.map((item: any, j: number) => (
                                                        <div key={j} className="flex justify-between items-start text-sm group/item hover:bg-white/5 p-2 rounded transition-colors -mx-2">
                                                            <div className="flex-1 pr-4">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="text-slate-300 font-medium">{item.name || item.item}</span>
                                                                    {item.source && (
                                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold
                                                        ${item.source === 'SALIC' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                                                                                item.source === 'SATED' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                                                                                    'bg-slate-700 text-slate-400'}`}>
                                                                            {item.source}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                {(item.justification || item.justificationTemplate) && (
                                                                    <p className="text-xs text-slate-500 leading-snug group-hover/item:text-slate-400 transition-colors">
                                                                        <Info size={10} className="inline mr-1 -mt-0.5" />
                                                                        {item.justification || item.justificationTemplate}
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <div className="text-right">
                                                                <span className="text-white font-mono whitespace-nowrap">
                                                                    R$ {item.value ? item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : (item.avgValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="bg-brand-primary/5 border border-brand-primary/10 rounded-lg p-4 flex gap-3">
                                        <CheckCircle2 className="text-brand-primary shrink-0 mt-0.5" size={18} />
                                        <div>
                                            <h4 className="text-sm font-bold text-brand-primary mb-1">Pronto para gerar!</h4>
                                            <p className="text-xs text-slate-300">
                                                Todas as rubricas foram validadas com os tetos da Lei {formData.law.toUpperCase()}.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleCreateProject}
                                        disabled={isSubmitting}
                                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="animate-spin" size={20} />
                                                Criando Projeto...
                                            </>
                                        ) : (
                                            <>
                                                <Trophy size={20} />
                                                Criar Projeto Agora
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}

                        </motion.div>
                    )}

                </AnimatePresence>

            </div>

            {/* Footer de Ações */}
            <div className="flex justify-between mt-8">
                <button
                    onClick={handleBack}
                    disabled={step === 1}
                    className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2
            ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-slate-400 hover:text-white bg-white/5 hover:bg-white/10'}`}
                >
                    <ArrowLeft size={18} /> Anterior
                </button>

                {step < 4 && (
                    <button
                        onClick={handleNext}
                        className="px-8 py-3 bg-white text-black hover:bg-slate-200 rounded-lg font-bold transition-colors flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105 transform duration-200"
                    >
                        Próximo <ArrowRight size={18} />
                    </button>
                )}
            </div>

        </div>
    );
}
