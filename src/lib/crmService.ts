import { supabase } from './supabase';
import { Contact, MOCK_CONTACTS } from '@/types/crm';

export const crmService = {
    // Lista todos os contatos do Supabase
    getAll: async (): Promise<Contact[]> => {
        const { data, error } = await supabase
            .from('crm_contacts')
            .select('*')
            .order('name', { ascending: true });

        if (error) {
            console.error("Erro ao carregar contatos:", error);
            return [];
        }

        return (data || []).map(c => ({
            id: c.id,
            name: c.name,
            category: c.category,
            email: c.email,
            phone: c.phone,
            location: c.location,
            status: c.status,
            tags: c.tags || [],
            lastInteraction: c.last_interaction || c.created_at,
            rating: c.rating,
            notes: c.notes,
            socials: c.socials
        }));
    },

    // Busca contato por ID
    getById: async (id: string): Promise<Contact | undefined> => {
        const { data, error } = await supabase
            .from('crm_contacts')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            console.error("Contato não encontrado:", error);
            return undefined;
        }

        return {
            id: data.id,
            name: data.name,
            category: data.category,
            email: data.email,
            phone: data.phone,
            location: data.location,
            status: data.status,
            tags: data.tags || [],
            lastInteraction: data.last_interaction || data.created_at,
            rating: data.rating,
            notes: data.notes,
            socials: data.socials
        };
    },

    // Cria novo contato no Supabase
    create: async (contact: any): Promise<Contact> => {
        const contactPayload = {
            name: contact.name,
            category: contact.category,
            email: contact.email,
            phone: contact.phone,
            location: contact.location,
            status: contact.status || 'active',
            tags: contact.tags || [],
            rating: contact.rating || 5,
            notes: contact.notes,
            socials: contact.socials
            // Removido last_interaction temporariamente para evitar erro de schema
        };

        const { data, error } = await supabase
            .from('crm_contacts')
            .insert([contactPayload])
            .select()
            .single();

        if (error) {
            throw new Error(`Erro ao criar contato: ${error.message}`);
        }

        return {
            id: data.id,
            name: data.name,
            category: data.category,
            email: data.email,
            phone: data.phone,
            location: data.location,
            status: data.status,
            tags: data.tags || [],
            lastInteraction: data.last_interaction || data.created_at,
            rating: data.rating,
            notes: data.notes,
            socials: data.socials
        };
    }
};
