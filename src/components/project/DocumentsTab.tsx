import { FileText, Download, CheckCircle2, Clock, RotateCw, AlertCircle, FilePlus, Sparkles } from 'lucide-react';
import { Project } from '@/types/project';
import { FileUploader } from '@/components/FileUploader';

interface DocumentsTabProps {
    project: Project;
}

export function DocumentsTab({ project }: DocumentsTabProps) {

    // Definição de documentos baseados na Lei (Simulado)
    const lawDocuments = {
        rouanet: [
            { label: 'Identificação do Proponente (CNPJ/ID)', type: 'identificacao_proponente' },
            { label: 'Portfólio / Comprovação de Atuação', type: 'portfolio' },
            { label: 'Projeto Detalhado (Proposta Escrita)', type: 'projeto_detalhado' },
            { label: 'Projeto Pedagógico / Contrapartida (IN 29/26)', type: 'projeto_pedagogico' },
            { label: 'Planilha Orçamentária SALIC', type: 'orcamento_detalhado' },
            { label: 'Cartas de Anuência', type: 'carta_anuencia' }
        ],
        proac: [
            { label: 'Ficha de Inscrição', type: 'projeto_detalhado' },
            { label: 'Currículos da Equipe', type: 'portfolio' },
            { label: 'Rider Técnico', type: 'rider' }
        ],
        pnab: [
            { label: 'Plano de Trabalho', type: 'projeto_detalhado' },
            { label: 'Portfólio Artístico', type: 'portfolio' }
        ],
        lpg: [
            { label: 'Plano de Acessibilidade', type: 'projeto_detalhado' },
            { label: 'Identificação RG/CPF', type: 'identificacao_proponente' }
        ],
        private: [
            { label: 'Contrato Social', type: 'identificacao_proponente' },
            { label: 'Proposta Comercial', type: 'projeto_detalhado' }
        ]
    };

    const requiredDocs = (lawDocuments as any)[project.law] || lawDocuments['rouanet'];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <FileText className="text-brand-primary" size={24} />
                        Central de Documentos & Inteligência
                    </h3>
                    <p className="text-slate-400">Gerencie todos os arquivos legais exigidos pela Lei {project.law.toUpperCase()}.</p>
                </div>
                <button className="px-4 py-2 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary rounded-lg text-sm hover:bg-brand-primary hover:text-white transition-colors flex items-center gap-2">
                    <FilePlus size={16} /> Novo Documento Extra
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Área de Uploads Obrigatórios */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-panel p-6 border border-white/5">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                            <div>
                                <h4 className="font-semibold text-white">Uploads Obrigatórios ({project.law.toUpperCase()})</h4>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                        <div className="bg-emerald-500 w-[40%] h-full rounded-full"></div>
                                    </div>
                                    <span className="text-xs text-emerald-400 font-bold">2/5 Concluídos</span>
                                </div>
                            </div>
                            <button className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
                                <Download size={14} /> Baixar Templates
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(requiredDocs as any[]).map((doc, index) => (
                                <FileUploader key={index} label={doc.label} acceptedTypes="PDF" />
                            ))}
                        </div>
                    </div>

                    {/* Área de Inteligência da IA */}
                    <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-xl p-6 flex gap-4">
                        <div className="p-3 bg-brand-primary/20 rounded-full h-fit shrink-0">
                            <Sparkles className="text-brand-primary animate-pulse" size={24} />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-brand-primary mb-1 uppercase tracking-tight">StageSync Audit Guard (IN 29/2026)</h4>
                            <p className="text-sm text-slate-300 mb-3 leading-relaxed">
                                Executando varredura por <strong>Critérios Eliminatórios</strong>. <br />
                                <span className="text-xs text-slate-500">• Verificando Projeto Pedagógico (Art. 18 - Obrigatório para todos).</span><br />
                                <span className="text-xs text-slate-500">• Analisando Portfólio vs CNAE do Proponente.</span>
                            </p>
                            <div className="flex gap-2">
                                <button className="text-xs bg-brand-primary hover:bg-brand-primary/90 text-white px-3 py-1.5 rounded transition-colors">
                                    Simular Admissibilidade SALIC
                                </button>
                                <button className="text-xs bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded border border-white/10 transition-colors">
                                    Checklist de Documentos
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Arquivos Recentes e Status */}
                <div className="space-y-6">
                    <div className="glass-panel p-5">
                        <h3 className="text-sm font-semibold text-white mb-4">Arquivos Recentes</h3>
                        <div className="space-y-4">
                            {[
                                { name: 'Minuta_Contrato_Jazz.pdf', date: 'Hoje, 14:30', user: 'Ana P.', size: '2.4 MB' },
                                { name: 'Rider_Tecnico_V3.pdf', date: 'Ontem', user: 'João T.', size: '1.1 MB' },
                                { name: 'Orcamento_Aprovado.xlsx', date: '18 Fev', user: 'Sistema', size: '45 KB' }
                            ].map((file, i) => (
                                <div key={i} className="flex items-start gap-3 p-2 hover:bg-white/5 rounded transition-colors cursor-pointer group border border-transparent hover:border-white/5">
                                    <div className="mt-1 p-2 bg-slate-800 rounded text-slate-400 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                                        <FileText size={16} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-slate-300 font-medium truncate group-hover:text-brand-primary transition-colors">{file.name}</p>
                                        <p className="text-[10px] text-slate-500 flex justify-between mt-1">
                                            <span>{file.date}</span>
                                            <span>{file.size}</span>
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 text-xs text-slate-400 hover:text-white border-t border-white/10 pt-3 flex justify-center gap-1">
                            Explorar Arquivo Morto
                        </button>
                    </div>

                    <div className="glass-panel p-5 border-l-4 border-l-rose-500">
                        <h3 className="text-sm font-bold text-rose-500 flex items-center gap-2 mb-2">
                            <AlertCircle size={16} /> Pendências Críticas
                        </h3>
                        <p className="text-xs text-slate-300 mb-3">
                            Falta a <strong>CND Federal</strong> atualizada. O prazo de vencimento é em 5 dias.
                        </p>
                        <button className="text-xs w-full bg-rose-500/10 text-rose-500 border border-rose-500/20 px-3 py-1.5 rounded hover:bg-rose-500 hover:text-white transition-colors">
                            Resolver Agora
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
