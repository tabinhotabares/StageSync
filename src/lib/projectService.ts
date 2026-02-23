import { supabase } from './supabase';
import { Project, ProjectStatus, IncentiveLaw, MOCK_PROJECTS } from '@/types/project';

export const projectService = {
    // Lista todos os projetos do Supabase
    getAll: async (): Promise<Project[]> => {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Erro ao carregar projetos:", error);
            return [];
        }

        // Converte o formato do Supabase para o formato da nossa interface
        return (data || []).map(p => ({
            id: p.id,
            name: p.name,
            description: p.description,
            law: p.law as IncentiveLaw,
            status: p.status as ProjectStatus,
            startDate: p.start_date,
            endDate: p.end_date,
            budget: p.budget,
            team: p.team,
            logistics: p.logistics,
            aiTimeline: p.ai_timeline,
            checklist: p.checklist || [],
            files: [] // Por enquanto arquivos ficam vazios até integrarmos Storage
        }));
    },

    // Busca projeto por ID
    getById: async (id: string): Promise<Project | undefined> => {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            console.error("Projeto não encontrado:", error);
            return undefined;
        }

        return {
            id: data.id,
            name: data.name,
            description: data.description,
            law: data.law as IncentiveLaw,
            status: data.status as ProjectStatus,
            startDate: data.start_date,
            endDate: data.end_date,
            budget: data.budget,
            team: data.team,
            logistics: data.logistics,
            aiTimeline: data.ai_timeline,
            checklist: data.checklist || [],
            files: []
        };
    },

    // Cria novo projeto no Supabase
    create: async (data: any): Promise<Project> => {
        let totalBudget = 0;
        if (data.budgetTotal) {
            const cleanValue = String(data.budgetTotal).replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
            totalBudget = parseFloat(cleanValue) || 0;
        }

        const projectPayload = {
            name: data.name || 'Projeto sem Nome',
            description: data.object || '',
            law: data.law,
            status: 'planning',
            start_date: new Date().toISOString(),
            budget: {
                total: totalBudget,
                raised: 0,
                spent: 0,
                marketingCap: totalBudget * 0.2,
                adminCap: totalBudget * 0.15
            },
            team: [],
            logistics: {
                travels: [],
                accommodations: []
            },
            checklist: [
                { id: '1', text: 'Validar Projeto Básico', completed: false },
                { id: '2', text: 'Definir Orçamento Macro', completed: false },
                { id: '3', text: `Assinar Termo de Adesão (${data.law.toUpperCase()})`, completed: false },
                { id: '4', text: 'Abrir Conta Bancária Específica', completed: false }
            ]
        };

        const { data: newProject, error } = await supabase
            .from('projects')
            .insert([projectPayload])
            .select()
            .single();

        if (error) {
            throw new Error(`Erro ao criar projeto: ${error.message}`);
        }

        // INTEGRACAO: Salva as rubricas geradas pela IA se existirem
        if (data.aiData && Array.isArray(data.aiData)) {
            const budgetItemsToInsert = data.aiData.flatMap((group: any) =>
                group.items.map((item: any) => ({
                    project_id: newProject.id,
                    category: group.category,
                    item_name: item.name || item.item,
                    unit_type: item.unit || 'serviço',
                    quantity: 1,
                    unit_value: item.value || item.avgValue || 0,
                    price_source: item.source || 'IA',
                    justification: item.justification || item.justificationTemplate,
                    status: 'approved_ai',
                    audit_trail: [{ user: 'System (AI)', action: 'Geração Automática', date: new Date().toISOString() }]
                }))
            );

            if (budgetItemsToInsert.length > 0) {
                const { error: budgetError } = await supabase
                    .from('budget_items')
                    .insert(budgetItemsToInsert);

                if (budgetError) console.error("Erro ao salvar rubricas iniciais:", budgetError);
            }
        }

        return {
            id: newProject.id,
            name: newProject.name,
            description: newProject.description,
            law: newProject.law as IncentiveLaw,
            status: newProject.status as ProjectStatus,
            startDate: newProject.start_date,
            budget: newProject.budget,
            team: newProject.team,
            logistics: newProject.logistics,
            files: []
        };
    },

    // Atualiza projeto (útil para adicionar membros da equipe)
    update: async (id: string, updates: Partial<Project> & { budgetTotal?: string }): Promise<void> => {
        const { error } = await supabase
            .from('projects')
            .update({
                name: updates.name,
                description: updates.description,
                status: updates.status,
                start_date: updates.startDate,
                end_date: updates.endDate,
                team: updates.team,
                logistics: updates.logistics,
                ai_timeline: updates.aiTimeline,
                checklist: updates.checklist,
                budget: updates.budgetTotal ? {
                    ...updates.budget,
                    total: typeof updates.budgetTotal === 'string'
                        ? parseFloat(updates.budgetTotal.replace(/\./g, '').replace(',', '.')) || 0
                        : updates.budgetTotal
                } : updates.budget
            })
            .eq('id', id);

        if (error) {
            throw new Error(`Erro ao atualizar projeto: ${error.message}`);
        }
    },

    // Exclui um projeto
    delete: async (id: string): Promise<void> => {
        const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', id);

        if (error) {
            throw new Error(`Erro ao excluir projeto: ${error.message}`);
        }
    }
};
