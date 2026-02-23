-- Arquivo de Definição de Dados (DDL) para o StageSync Database
-- Plataforma: PostgreSQL / Supabase

-- 1. Tabela de Usuários (Profiles estendidos da auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  full_name TEXT,
  company_name TEXT,
  cnpj TEXT,
  subscription_tier TEXT DEFAULT 'free', -- 'free', 'pro', 'enterprise'
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE
);

-- 2. Tabela Mestra de Projetos
CREATE TABLE projects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  -- Identidade
  name TEXT NOT NULL,
  description TEXT, -- O objeto resumido
  status TEXT DEFAULT 'draft', -- 'draft', 'submitted', 'approved', 'execution', 'completed'
  
  -- Enquadramento Legal
  law TEXT NOT NULL, -- 'rouanet', 'lpg', 'proac', 'pnab', 'private'
  
  -- Prazos
  start_date DATE,
  end_date DATE,
  
  -- Dados Estruturados (JSONB para flexibilidade de equipe e requisitos IA)
  budget JSONB DEFAULT '{"total": 0, "raised": 0, "spent": 0, "marketingCap": 0, "adminCap": 0}'::jsonb,
  team JSONB DEFAULT '[]'::jsonb,
  logistics JSONB DEFAULT '{"travels": [], "accommodations": []}'::jsonb,
  ai_timeline JSONB DEFAULT '{"tasks": [], "lastCalculated": null}'::jsonb,
  checklist JSONB DEFAULT '[]'::jsonb,
  
  -- Metadados de IA & Sistema
  ai_confidence_score INTEGER, -- 0-100
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Itens de Orçamento (Detalhamento das Rubricas)
CREATE TABLE budget_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  
  category TEXT NOT NULL, -- 'Pre-Producao', 'Producao', 'Divulgacao', 'Admin', 'Impostos'
  item_name TEXT NOT NULL,
  
  -- Valores Financeiros
  unit_type TEXT, -- 'diaria', 'servico', 'cache', 'semana'
  quantity INTEGER DEFAULT 1,
  unit_value NUMERIC(10, 2),
  total_value NUMERIC(12, 2) GENERATED ALWAYS AS (quantity * unit_value) STORED,
  
  -- Inteligência de Preços (Fontes)
  price_source TEXT, -- 'SALIC', 'SATED', 'MERCADO'
  justification TEXT, -- Texto gerado pela IA ou editado pelo usuário
  
  status TEXT DEFAULT 'pending_review', -- 'pending_review', 'approved_ai', 'manually_edited'
  audit_trail JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Acessibilidade (Itens Checkbox)
CREATE TABLE project_accessibility (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  feature_key TEXT NOT NULL, -- 'libras', 'rampas', 'audiodescricao'
  is_active BOOLEAN DEFAULT TRUE
);

-- 5. Documentos e Arquivos
CREATE TABLE project_documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT, -- 'pdf', 'xlsx', 'image'
  category TEXT, -- 'edital', 'contrato', 'nf', 'relatorio'
  
  ai_analysis_status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  ai_extracted_data JSONB, -- Dados estruturados extraídos do PDF
  
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Cronograma (Timeline)
CREATE TABLE project_timeline (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  
  task_name TEXT NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'todo', -- 'todo', 'in_progress', 'done', 'blocked'
  priority TEXT DEFAULT 'medium' -- 'low', 'medium', 'high', 'critical'
);
