export type ProjectStatus = 'planning' | 'budgeting' | 'fundraising' | 'execution' | 'reporting' | 'completed';

export type IncentiveLaw = 'rouanet' | 'lpg' | 'proac' | 'pnab' | 'private';

export interface ChecklistItem {
    id: string;
    text: string;
    completed: boolean;
}

export interface ProjectBudget {
    total: number;
    raised: number;
    spent: number;
    // Fiscal limits (calculated automatically based on law)
    marketingCap: number; // e.g. 20% for Rouanet
    adminCap: number;     // e.g. 15% for Rouanet
}

export interface ProjectFile {
    id: string;
    name: string;
    type:
    | 'edital'
    | 'contract'
    | 'invoice'
    | 'rider'
    | 'clipping'
    | 'identificacao_proponente' // CNPJ/ID
    | 'portfolio'               // Comprovação de atuação
    | 'carta_anuencia'          // Anuência de espaços/artistas
    | 'projeto_detalhado'       // Proposta escrita
    | 'projeto_pedagogico'      // Contrapartida social (Obrigatório IN 29/26)
    | 'orcamento_detalhado';    // Planilha SALIC
    url: string;
    uploadDate: string;
    status: 'pending' | 'verified' | 'rejected';
}

export interface LogisticsItem {
    id: string;
    type: 'flight' | 'bus' | 'van' | 'cargo';
    origin: string;
    destination: string;
    date: string; // ISO date
    time: string;
    status: 'pending' | 'booked' | 'issued';
    paxCount: number;
}

export interface AccommodationItem {
    id: string;
    city: string;
    hotelName: string;
    checkIn: string;
    checkOut: string;
    status: 'pending' | 'booked';
}

export interface TeamMember {
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    remuneration: number;
    quantity?: number;
    unitType?: string;
    paymentStatus: 'pending' | 'partially_paid' | 'paid';
    pendingTasks: number;
    avatar?: string;
}

export interface BudgetItem {
    id: string;
    category: 'Pre-Produção' | 'Produção' | 'Divulgação' | 'Admin' | 'Impostos';
    itemName: string;
    unitType: string;
    quantity: number;
    unitValue: number;
    totalValue: number;
    priceSource?: 'SALIC' | 'SATED' | 'MERCADO' | 'IA';
    justification?: string;
    status: 'pending_review' | 'approved_ai' | 'manually_edited' | 'paid';
    auditTrail?: { user: string, action: string, date: string }[];
}

export interface TimelineTask {
    id: string;
    title: string;
    description?: string;
    date: string; // ISO date
    type: 'logistics' | 'financial' | 'legal' | 'artistic' | 'marketing';
    status: 'todo' | 'in_progress' | 'done' | 'blocked';
    priority: 'low' | 'medium' | 'high';
    assignedTo?: string; // TeamMember ID
    metadata?: {
        relatedId?: string; // e.g. LogisticsItem ID or TeamMember ID
        auditTrail?: { user: string, action: string, date: string }[];
    };
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    law: IncentiveLaw;
    status: ProjectStatus;
    startDate: string;
    endDate?: string;
    budget: ProjectBudget;
    files: ProjectFile[];

    // Dados de Logística
    logistics?: {
        travels: LogisticsItem[];
        accommodations: AccommodationItem[];
    };

    // Equipe
    team?: TeamMember[];

    // Orçamento Detalhado
    budgetItems?: BudgetItem[];

    // Checklist do Projeto
    checklist?: ChecklistItem[];

    // IA Generated fields
    aiTimeline?: {
        tasks: TimelineTask[];
        lastCalculated: string;
    };
}

// Mock Database Initial State
export const MOCK_PROJECTS: Project[] = [
    {
        id: 'festival-jazz',
        name: 'Festival de Jazz 2026',
        law: 'rouanet',
        status: 'execution',
        startDate: '2026-01-10',
        budget: {
            total: 1250000,
            raised: 890000,
            spent: 325400,
            marketingCap: 250000,
            adminCap: 187500
        },
        files: [],
        team: [
            {
                id: 'm1',
                name: 'Marcos Oliveira',
                role: 'Produtor Executivo',
                email: 'marcos@stagesync.com.br',
                phone: '(11) 98877-6655',
                remuneration: 15000,
                paymentStatus: 'partially_paid',
                pendingTasks: 3
            },
            {
                id: 'm2',
                name: 'Ana Silva',
                role: 'Diretora Artística',
                email: 'ana@silva.art',
                phone: '(11) 97766-5544',
                remuneration: 12000,
                paymentStatus: 'pending',
                pendingTasks: 5
            },
            {
                id: 'm3',
                name: 'Roberto Costa',
                role: 'Técnico de Som',
                email: 'roberto@audio.com',
                phone: '(11) 96655-4433',
                remuneration: 8500,
                paymentStatus: 'paid',
                pendingTasks: 0
            }
        ],
        logistics: {
            travels: [
                { id: 't1', type: 'flight', origin: 'São Paulo (GRU)', destination: 'Recife (REC)', date: '2026-05-10T08:45:00', time: '08:45', paxCount: 12, status: 'issued' },
                { id: 't3', type: 'flight', origin: 'Recife (REC)', destination: 'Salvador (SSA)', date: '2026-05-15T14:20:00', time: '14:20', paxCount: 12, status: 'booked' }
            ],
            accommodations: [
                { id: 'h1', city: 'Recife', hotelName: 'Hotel Atlante Plaza', checkIn: '2026-05-10', checkOut: '2026-05-15', status: 'booked' }
            ]
        }
    }
];
