import { Project, TimelineTask, TeamMember } from '@/types/project';

export interface TeamSuggestion {
    role: string;
    reason: string;
    estimatedRemuneration: number;
}

// Regras Oficiais - Instrução Normativa MinC Nº 29/2026 (Vigente em 15/02/2026)
const SALIC_RULES_2026 = {
    CAPS: {
        ARTISTA_SOLO: 25000,
        ARTISTA_GRUPO: 50000,
        PALESTRANTE: 5000,
        MAESTRO: 25000,
        MUSICISTA: 5000,
        CAPTACAO_PERCENT: 0.10,
        CAPTACAO_MAX: 150000,
        ADMIN_PERCENT: 0.15,
        DIVULGACAO_PERCENT: 0.20,
        PROPONENTE_PERCENT: 0.20,
    },
    AVG_MARKET: {
        COORDENADOR_PROD: 25000, // Valor mensal referência
        DIRETOR_ARTISTICO: 30000,
        TECNICO: 8000
    },
    MANDATORY_DOCS: [
        'identificacao_proponente',
        'portfolio',
        'projeto_detalhado',
        'projeto_pedagogico', // Nova exigência IN 29/2026 para contrapartida
        'orcamento_detalhado'
    ]
};

export const aiService = {
    // ... (suggestTimeline and suggestTeam remain same)
    /**
     * Sugere tarefas para a linha do tempo executiva com base no projeto.
     */
    suggestTimeline: (project: Project): TimelineTask[] => {
        const tasks: TimelineTask[] = [];
        const startDate = new Date(project.startDate);
        const endDate = project.endDate ? new Date(project.endDate) : new Date(startDate.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 dias padrão

        // Fases do Projeto
        const totalDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);

        // 1. Legal / Administrativo (Início)
        tasks.push({
            id: 'task-1',
            title: 'Assinatura do Termo de Adesão',
            description: `Formalização da parceria via ${project.law.toUpperCase()}.`,
            date: startDate.toISOString(),
            type: 'legal',
            status: 'todo',
            priority: 'high'
        });

        tasks.push({
            id: 'task-2',
            title: 'Abertura de Conta Bancária Específica',
            description: 'Conta exclusiva para movimentação dos recursos incentivados.',
            date: new Date(startDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            type: 'financial',
            status: 'todo',
            priority: 'high'
        });

        // 2. Produção / Curadoria (Meio)
        tasks.push({
            id: 'task-3',
            title: 'Contratação da Equipe Principal',
            description: 'Finalização dos contratos com produtores e diretores.',
            date: new Date(startDate.getTime() + totalDays * 0.2 * 24 * 60 * 60 * 1000).toISOString(),
            type: 'artistic',
            status: 'todo',
            priority: 'medium'
        });

        // 3. Logística (Depende da descrição)
        if (project.description?.toLowerCase().includes('viagem') || project.description?.toLowerCase().includes('turnê')) {
            tasks.push({
                id: 'task-log-1',
                title: 'Reserva de Passagens e Hotéis',
                description: 'Bloqueio de datas para a logística de deslocamento.',
                date: new Date(startDate.getTime() + totalDays * 0.4 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'logistics',
                status: 'todo',
                priority: 'high'
            });
        }

        // 4. Pagamentos e Notas (Fluxo contínuo)
        tasks.push({
            id: 'task-fin-2',
            title: 'Emissão de Notas Fiscais (1ª Parcela)',
            description: 'Coleta de notas para o primeiro repasse da equipe.',
            date: new Date(startDate.getTime() + totalDays * 0.3 * 24 * 60 * 60 * 1000).toISOString(),
            type: 'financial',
            status: 'todo',
            priority: 'medium'
        });

        return tasks;
    },

    /**
     * Sugere membros da equipe (vagas) baseada no perfil do projeto.
     */
    suggestTeam: (description: string, law: string): TeamSuggestion[] => {
        const suggestions: TeamSuggestion[] = [];
        const desc = description.toLowerCase();

        // Essencial
        suggestions.push({
            role: 'Produtor Executivo',
            reason: 'Obrigatório para gestão administrativa e prestação de contas.',
            estimatedRemuneration: 12000
        });

        // Regras baseadas em palavras-chave
        if (desc.includes('musical') || desc.includes('jazz') || desc.includes('festival') || desc.includes('show')) {
            suggestions.push({
                role: 'Técnico de Som / Mixagem',
                reason: 'Essencial para a qualidade acústica e riders técnicos.',
                estimatedRemuneration: 8500
            });
            suggestions.push({
                role: 'Roadie',
                reason: 'Suporte logístico imediato aos artistas no palco.',
                estimatedRemuneration: 3500
            });
        }

        if (desc.includes('teatro') || desc.includes('peça') || desc.includes('cenário')) {
            suggestions.push({
                role: 'Cenógrafo',
                reason: 'Responsável pela concepção visual e montagem do palco.',
                estimatedRemuneration: 7000
            });
        }

        if (law === 'rouanet') {
            suggestions.push({
                role: 'Captador de Recursos',
                reason: 'Acelera a entrada do orçamento via renúncia fiscal.',
                estimatedRemuneration: 0 // Geralmente comissão
            });
        }

        return suggestions;
    },

    /**
     * Analisa a conformidade financeira com base nas leis de incentivo.
     */
    analyzeBudget: (project: Project, items: any[]) => {
        const analysis = {
            categoryTotals: {
                'Pre-Produção': 0,
                'Produção': 0,
                'Divulgação': 0,
                'Admin': 0,
                'Impostos': 0
            },
            violations: [] as string[],
            warnings: [] as string[],
            itemFindings: {} as Record<string, { type: 'error' | 'warning', message: string }>,
            isCompliant: true
        };

        // 1. Verificação de Documentação Obrigatória (IN 29/2026)
        const projectFileTypes = project.files.map(f => f.type);
        SALIC_RULES_2026.MANDATORY_DOCS.forEach(docType => {
            if (!projectFileTypes.includes(docType as any)) {
                const docNames: Record<string, string> = {
                    identificacao_proponente: 'Identificação do Proponente (CNPJ/ID)',
                    portfolio: 'Portfólio/Comprovação de Atuação',
                    projeto_detalhado: 'Projeto Detalhado (Proposta Escrita)',
                    projeto_pedagogico: 'Projeto Pedagógico/Contrapartida Social (Obrigatório IN 29/26)',
                    orcamento_detalhado: 'Planilha Orçamentária SALIC'
                };
                analysis.violations.push(`Documento faltante: ${docNames[docType] || docType}`);
                analysis.isCompliant = false;
            }
        });

        // 2. Verificação de Orçamento Vazio
        if (items.length === 0) {
            analysis.violations.push("Orçamento não preenchido. É obrigatório cadastrar as rubricas no SALIC.");
            analysis.isCompliant = false;
        }

        // Calcula totais e analisa rubricas individuais
        items.forEach(item => {
            const cat = item.category as keyof typeof analysis.categoryTotals;
            const itemTotal = (item.quantity * item.unitValue);
            const itemName = item.itemName.toLowerCase();

            if (analysis.categoryTotals[cat] !== undefined) {
                analysis.categoryTotals[cat] += itemTotal;
            }

            const totalProjectBudget = project.budget.total || 1;

            // --- REGRAS SALIC 2026 (IN 29/2026) ---
            if (item.priceSource === 'SALIC') {
                // 1. Teto de Cachês (Solo vs Grupo)
                if (itemName.includes('artista') || itemName.includes('show')) {
                    const limit = itemName.includes('grupo') || itemName.includes('banda')
                        ? SALIC_RULES_2026.CAPS.ARTISTA_GRUPO
                        : SALIC_RULES_2026.CAPS.ARTISTA_SOLO;

                    if (item.unitValue > limit) {
                        analysis.itemFindings[item.id] = {
                            type: 'error',
                            message: `Cachê acima do teto da IN 29/2026 (Máx R$ ${limit.toLocaleString()}).`
                        };
                    }
                }

                // 2. Teto de Palestrante
                if (itemName.includes('palestra') || itemName.includes('conferencista')) {
                    if (item.unitValue > SALIC_RULES_2026.CAPS.PALESTRANTE) {
                        analysis.itemFindings[item.id] = {
                            type: 'error',
                            message: `Limite para palestrantes é de R$ 5.000 por apresentação.`
                        };
                    }
                }

                // 3. Funções de Gestão (Produtor/Coordenador) - Comparação Mensal Referencial
                if (itemName.includes('produ') || itemName.includes('coordenador')) {
                    if (item.unitValue > SALIC_RULES_2026.AVG_MARKET.COORDENADOR_PROD) {
                        analysis.itemFindings[item.id] = {
                            type: 'warning',
                            message: `Valor unitário superior à média de mercado praticada no SALIC (Ref: R$ 25k/mês).`
                        };
                    }
                }

                // 4. Captação de Recursos (Teto 10% ou R$ 150k)
                if (itemName.includes('capta')) {
                    const capLimit = Math.min(totalProjectBudget * SALIC_RULES_2026.CAPS.CAPTACAO_PERCENT, SALIC_RULES_2026.CAPS.CAPTACAO_MAX);
                    if (itemTotal > capLimit) {
                        analysis.itemFindings[item.id] = {
                            type: 'error',
                            message: `Captação excede o limite legal (10% do projeto ou R$ 150k).`
                        };
                    }
                }
            }

            // Análise Genérica de Concentração (Independentemente da fonte)
            if (itemTotal > (totalProjectBudget * 0.15) && !itemName.includes('imposto')) {
                analysis.itemFindings[item.id] = {
                    type: 'warning',
                    message: 'Rubrica representa mais de 15% do projeto. Requer justificativa robusta.'
                };
            }
        });

        const totalBudget = project.budget.total;

        // Regras Rouanet (Simuladas/Simplificadas)
        if (project.law === 'rouanet') {
            // Teto de Administração (Geralmente 15%)
            if (analysis.categoryTotals['Admin'] > (totalBudget * SALIC_RULES_2026.CAPS.ADMIN_PERCENT)) {
                analysis.violations.push(`Custos Administrativos excedem 15% do total (Lei Rouanet).`);
                analysis.isCompliant = false;
            }

            // Teto de Divulgação (Geralmente 20%)
            if (analysis.categoryTotals['Divulgação'] > (totalBudget * SALIC_RULES_2026.CAPS.DIVULGACAO_PERCENT)) {
                analysis.violations.push(`Custos de Divulgação excedem 20% do total (Lei Rouanet).`);
                analysis.isCompliant = false;
            }
            // Alerta de Pre-Produção
            if (analysis.categoryTotals['Pre-Produção'] < (totalBudget * 0.05)) {
                analysis.warnings.push(`Sugerimos detalhar melhor a Pré-Produção. Projetos Rouanet costumam ter ~10% nesta fase.`);
            }
        }

        // Regras Gerais
        if (analysis.categoryTotals['Produção'] === 0 && items.length > 0) {
            analysis.warnings.push(`Nenhum item na fase de Produção detectado.`);
        }

        return analysis;
    }
};
