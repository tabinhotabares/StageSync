import { supabase } from './supabase';
import { BudgetItem } from '@/types/project';

export const budgetService = {
    // Busca todas as rubricas de um projeto
    getByProject: async (projectId: string): Promise<BudgetItem[]> => {
        const { data, error } = await supabase
            .from('budget_items')
            .select('*')
            .eq('project_id', projectId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error("Erro ao carregar rubricas:", error);
            return [];
        }

        return (data || []).map(item => ({
            id: item.id,
            category: item.category as BudgetItem['category'],
            itemName: item.item_name,
            unitType: item.unit_type,
            quantity: item.quantity,
            unitValue: item.unit_value,
            totalValue: item.total_value,
            priceSource: item.price_source,
            justification: item.justification,
            status: item.status as BudgetItem['status'],
            auditTrail: item.audit_trail || []
        }));
    },

    // Atualiza uma rubrica
    updateItem: async (id: string, updates: Partial<BudgetItem>): Promise<void> => {
        const payload: any = {
            category: updates.category,
            item_name: updates.itemName,
            unit_type: updates.unitType,
            quantity: updates.quantity,
            unit_value: updates.unitValue,
            price_source: updates.priceSource,
            justification: updates.justification,
            status: updates.status,
            audit_trail: updates.auditTrail
        };

        const { error } = await supabase
            .from('budget_items')
            .update(payload)
            .eq('id', id);

        if (error) {
            throw new Error(`Erro ao atualizar rubrica: ${error.message}`);
        }
    },

    // Cria uma nova rubrica
    createItem: async (projectId: string, item: Partial<BudgetItem>): Promise<BudgetItem> => {
        const payload = {
            project_id: projectId,
            category: item.category,
            item_name: item.itemName,
            unit_type: item.unitType,
            quantity: item.quantity,
            unit_value: item.unitValue,
            price_source: item.priceSource,
            justification: item.justification,
            status: item.status || 'pending_review',
            audit_trail: item.auditTrail || []
        };

        const { data, error } = await supabase
            .from('budget_items')
            .insert([payload])
            .select()
            .single();

        if (error) {
            throw new Error(`Erro ao criar rubrica: ${error.message}`);
        }

        return {
            id: data.id,
            category: data.category as BudgetItem['category'],
            itemName: data.item_name,
            unitType: data.unit_type,
            quantity: data.quantity,
            unitValue: data.unit_value,
            totalValue: data.total_value,
            priceSource: data.price_source,
            justification: data.justification,
            status: data.status as BudgetItem['status'],
            auditTrail: data.audit_trail || []
        };
    },

    // Exclui uma rubrica
    deleteItem: async (id: string): Promise<void> => {
        const { error } = await supabase
            .from('budget_items')
            .delete()
            .eq('id', id);

        if (error) {
            throw new Error(`Erro ao excluir rubrica: ${error.message}`);
        }
    }
};
