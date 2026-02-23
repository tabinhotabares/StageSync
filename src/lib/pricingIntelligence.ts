// Simulação de banco de dados de preços de referência (SALIC, SATED, SINDCINE)

export interface PricingReference {
    id: string;
    category: string;
    item: string;
    source: 'SALIC' | 'SATED' | 'SINDCINE' | 'MERCADO';
    year: number;
    region: 'Nacional' | 'SP' | 'RJ' | 'Nordeste';
    avgValue: number;
    unit: 'diária' | 'semana' | 'cachê' | 'serviço' | 'mês';
    justificationTemplate: string;
}

export const PRICING_DB: PricingReference[] = [
    {
        id: 'prod-exec',
        category: 'Pré-Produção',
        item: 'Direção de Produção',
        source: 'SALIC',
        year: 2024,
        region: 'Nacional',
        avgValue: 15000,
        unit: 'serviço',
        justificationTemplate: "Valor compatível com a média de projetos do mesmo porte no SalicWeb (2023-2024) para coordenação geral de 3 meses."
    },
    {
        id: 'cache-a',
        category: 'Atração Artística',
        item: 'Cachê Artista Nacional',
        source: 'MERCADO',
        year: 2025,
        region: 'Nacional',
        avgValue: 60000,
        unit: 'cachê',
        justificationTemplate: "Cachê de mercado para artista de médio porte (music), comprovado por 3 notas fiscais anteriores anexadas."
    },
    {
        id: 'tec-som',
        category: 'Equipe Técnica',
        item: 'Técnico de Som',
        source: 'SATED',
        year: 2024,
        region: 'SP',
        avgValue: 1200,
        unit: 'diária',
        justificationTemplate: "Piso salarial conforme tabela SATED/SP 2024 + 20% de encargos para 12h de trabalho."
    },
    {
        id: 'assessoria',
        category: 'Divulgação',
        item: 'Assessoria de Imprensa',
        source: 'SINDCINE',
        year: 2024,
        region: 'SP',
        avgValue: 8000,
        unit: 'mês',
        justificationTemplate: "Valor de referência para campanha de lançamento de 30 dias com clipping."
    }
];

export function estimateBudgetWithJustification(totalBudget: number) {
    // Lógica simples de distribuição percentual mas com justificativas ricas
    return [
        {
            category: 'Pré-Produção',
            items: [
                { ...PRICING_DB[0], value: totalBudget * 0.08 }, // Direção
                { name: 'Elaboração de Projeto', value: totalBudget * 0.05, source: 'MERCADO', justification: 'Padrão de mercado (5% a 10%) para captação e escrita.' }
            ]
        },
        {
            category: 'Produção / Execução',
            items: [
                { ...PRICING_DB[1], value: totalBudget * 0.30 }, // Cachês
                { ...PRICING_DB[2], value: totalBudget * 0.15 }, // Técnica
                { name: 'Logística (Aéreo/Hotel)', value: totalBudget * 0.10, source: 'DECOLAR', justification: 'Cotação média para 15 pax trecho SP-NE em alta temporada.' }
            ]
        },
        {
            category: 'Divulgação',
            items: [
                { ...PRICING_DB[3], value: totalBudget * 0.05 }, // Assessoria
                { name: 'Impulsionamento Digital', value: totalBudget * 0.10, source: 'META ADS', justification: 'Estimativa de alcance de 500k impressões com CPM médio de R$ 15,00.' }
            ]
        },
        {
            category: 'Custos Administrativos',
            items: [
                { name: 'Contabilidade', value: totalBudget * 0.03, source: 'CRC', justification: 'Honorários para prestação de contas de projeto incentivado.' },
                { name: 'Jurídico', value: totalBudget * 0.04, source: 'OAB', justification: 'Tabela OAB para análise contratual.' }
            ]
        }
    ];
}
