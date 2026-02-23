export type ContactCategory = 'artist' | 'supplier' | 'venue' | 'client' | 'producer' | 'theater_group';
export type ContactStatus = 'active' | 'negotiating' | 'priority' | 'inactive';

export interface Contact {
    id: string;
    name: string;
    category: ContactCategory;
    email: string;
    phone: string;
    location: string;
    status: ContactStatus;
    tags: string[];
    lastInteraction: string;
    rating: number; // 0-5
    notes?: string;
    socials?: {
        instagram?: string;
        linkedin?: string;
        website?: string;
    };
}

export const MOCK_CONTACTS: Contact[] = [
    {
        id: 'liniker',
        name: 'Liniker',
        category: 'artist',
        email: 'contato@liniker.com.br',
        phone: '(11) 97766-5544',
        location: 'Araraquara, SP',
        status: 'priority',
        tags: ['MPB', 'Soul', 'Grammy Winner', 'Headliner'],
        lastInteraction: '2026-02-19',
        rating: 5,
        notes: 'Artista de altíssima relevância. Rider técnico exige monitoração de ponta. Ótima para festivais de jazz e MPB.',
        socials: { instagram: '@linikeroficial' }
    },
    {
        id: 'baiana-system',
        name: 'BaianaSystem',
        category: 'artist',
        email: 'agencia@baianasystem.com',
        phone: '(71) 99988-7766',
        location: 'Salvador, BA',
        status: 'active',
        tags: ['Sound System', 'Carnaval', 'Cultura Brasileira'],
        lastInteraction: '2026-02-15',
        rating: 5,
        notes: 'Foco em logística de carga (muito equipamento). Show de alta energia.',
        socials: { instagram: '@baianasystem' }
    },
    {
        id: 'grupo-galpao',
        name: 'Grupo Galpão',
        category: 'theater_group',
        email: 'producao@grupogalpao.com.br',
        phone: '(31) 3481-5129',
        location: 'Belo Horizonte, MG',
        status: 'active',
        tags: ['Teatro de Rua', 'Clássico', 'Turnê Nacional'],
        lastInteraction: '2026-02-10',
        rating: 5,
        notes: 'Referência nacional em teatro. Logística complexa de ônibus e transporte de cenário (Caminhão 3/4).',
        socials: { website: 'www.grupogalpao.com.br' }
    },
    {
        id: 'c1',
        name: 'Som & Luz Solutions',
        category: 'supplier',
        email: 'contato@someluz.com.br',
        phone: '(11) 98888-7777',
        location: 'São Paulo, SP',
        status: 'priority',
        tags: ['Sonorização', 'Painel LED', 'Rider Técnico'],
        lastInteraction: '2026-02-15',
        rating: 5,
        notes: 'Fornecedor principal de som para festivais. Equipamento renovado em 2025.'
    }
];
