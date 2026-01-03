# 🔗 Integração Completa: Aletheia + Hub

## 🎯 Visão Geral

**Aletheia** = Plataforma de IA Teológica (Backend em Python + FastAPI)  
**Hub** = Sistema de Gestão de Igrejas Multi-tenancy (Backend em Node.js + TypeScript + Supabase)

### Objetivo da Integração
Criar um **ecossistema unificado** onde usuários do Aletheia possam acessar funcionalidades de gestão de igreja do Hub, e vice-versa, com **autenticação única (SSO)** e **sincronização de dados**.

---

## 📊 Arquitetura da Integração

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND UNIFICADO                       │
│              (React + TypeScript + Vite)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Aletheia   │  │     Hub      │  │    Shared    │      │
│  │   (IA, RAG)  │  │   (Igreja)   │  │    (Auth)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
┌───────────────────▼─────┐  ┌──────────▼──────────────────┐
│   ALETHEIA BACKEND      │  │    HUB BACKEND              │
│   (Python + FastAPI)    │  │ (Node.js + TypeScript)      │
│                         │  │                             │
│  • Chat IA Teológica    │  │  • Gestão de Membros        │
│  • RAG (50k docs)       │  │  • Células & Discipulado    │
│  • Geração Imagens      │  │  • Ofertas & Finanças       │
│  • Text-to-Speech       │  │  • Ministerios & Eventos    │
│  • WhatsApp/Instagram   │  │  • Escola de Líderes        │
│  • Sistema de Quotas    │  │  • Relatórios & Dashboard   │
│                         │  │                             │
│  🗄️ PostgreSQL          │  │  🗄️ Supabase (PostgreSQL)   │
│  🔍 ChromaDB (Vector)   │  │  🔐 RLS Multi-tenancy       │
│  🔑 Supabase Auth       │  │  🔑 Supabase Auth           │
└─────────────────────────┘  └─────────────────────────────┘
           │                            │
           └────────────┬───────────────┘
                        │
              ┌─────────▼──────────┐
              │  SUPABASE AUTH     │
              │   (SSO Unificado)  │
              │                    │
              │  • JWT Tokens      │
              │  • User Profiles   │
              │  • Church Metadata │
              └────────────────────┘
```

---

## 🔐 1. Autenticação Unificada (SSO)

### Estratégia: Supabase Auth como Provedor Único

Ambos backends **compartilham** o mesmo Supabase Auth project:

```typescript
// Fluxo de Login Unificado
1. Usuário faz login no Frontend → Supabase Auth
2. Supabase retorna JWT token
3. Frontend envia token em TODOS os requests:
   - Aletheia: Authorization: Bearer {token}
   - Hub: Authorization: Bearer {token}
4. Ambos backends validam o mesmo token
```

### Configuração Aletheia (Python)

```python
# backend/app/config.py
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")

# backend/middleware/auth.py
import jwt
from fastapi import HTTPException, Header

async def verify_supabase_token(authorization: str = Header(None)):
    """Valida JWT do Supabase"""
    if not authorization:
        raise HTTPException(401, "Token não fornecido")
    
    token = authorization.replace("Bearer ", "")
    
    try:
        payload = jwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated"
        )
        return payload  # Retorna user_id, email, church_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Token inválido")

# Uso nos routers
@router.post("/chat")
async def chat(
    request: ChatRequest,
    user = Depends(verify_supabase_token)
):
    user_id = user["sub"]
    church_id = user.get("church_id")  # metadata
    # ...
```

### Configuração Hub (TypeScript)

```typescript
// hub/src/middleware/authSupabase.ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({ error: 'Token inválido' });
    }

    // Adicionar dados do usuário ao request
    req.user = {
      id: user.id,
      email: user.email,
      church_id: user.user_metadata?.church_id,
      perfil: user.user_metadata?.perfil
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Erro ao validar token' });
  }
}
```

### Metadata Compartilhada

```typescript
// Ao criar usuário no Supabase, adicionar metadata:
const { data, error } = await supabase.auth.signUp({
  email: 'pastor@igreja.com',
  password: 'senha123',
  options: {
    data: {
      church_id: 'uuid-da-igreja',
      perfil: 'ADMIN',
      nome: 'Pastor João',
      // Outros dados compartilhados
    }
  }
});
```

---

## 🔄 2. API de Integração (Cross-Backend)

### Endpoints Aletheia para Hub

```python
# backend/routers/hub_integration.py
from fastapi import APIRouter, Depends
import httpx

router = APIRouter(prefix="/api/hub", tags=["Hub Integration"])

@router.get("/members")
async def get_church_members(user = Depends(verify_supabase_token)):
    """Busca membros da igreja no Hub"""
    church_id = user.get("church_id")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{HUB_API_URL}/api/members",
            headers={"Authorization": f"Bearer {user['token']}"}
        )
        return response.json()

@router.get("/cells")
async def get_church_cells(user = Depends(verify_supabase_token)):
    """Busca células da igreja no Hub"""
    church_id = user.get("church_id")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{HUB_API_URL}/api/celulas",
            headers={"Authorization": f"Bearer {user['token']}"}
        )
        return response.json()

@router.post("/offerings/summary")
async def get_financial_summary(user = Depends(verify_supabase_token)):
    """Busca resumo financeiro no Hub"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{HUB_API_URL}/api/offerings/summary",
            headers={"Authorization": f"Bearer {user['token']}"}
        )
        return response.json()
```

### Endpoints Hub para Aletheia

```typescript
// hub/src/controllers/aletheiaIntegration.controller.ts
import axios from 'axios';

const ALETHEIA_API_URL = process.env.ALETHEIA_API_URL || 'http://localhost:8000';

export async function getUserQuotas(req, res) {
  const token = req.headers.authorization;
  
  try {
    const response = await axios.get(
      `${ALETHEIA_API_URL}/api/user/quotas`,
      { headers: { Authorization: token } }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar quotas' });
  }
}

export async function generateSermon(req, res) {
  const token = req.headers.authorization;
  const { tema, texto_biblico, personalidade } = req.body;
  
  try {
    const response = await axios.post(
      `${ALETHEIA_API_URL}/api/content/generate`,
      { tema, texto_biblico, personalidade, formato: 'sermao' },
      { headers: { Authorization: token } }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar sermão' });
  }
}

export async function generateCellStudy(req, res) {
  const token = req.headers.authorization;
  const { celula_id, tema } = req.body;
  
  try {
    // 1. Buscar dados da célula
    const { data: celula } = await supabaseAdmin
      .from('celulas')
      .select('*, members(*)')
      .eq('id', celula_id)
      .single();
    
    // 2. Gerar estudo personalizado no Aletheia
    const response = await axios.post(
      `${ALETHEIA_API_URL}/api/content/generate`,
      {
        tema,
        formato: 'esboço_celula',
        personalidade: 'visao_celular',
        contexto: `Célula ${celula.nome} com ${celula.members.length} membros`
      },
      { headers: { Authorization: token } }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar estudo de célula' });
  }
}
```

---

## 📱 3. Frontend Integrado

### Painel Unificado

```typescript
// frontend/src/components/UnifiedDashboard.tsx
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import axios from 'axios';

const ALETHEIA_API = 'http://localhost:8000';
const HUB_API = 'http://localhost:3001';

export default function UnifiedDashboard() {
  const [user, setUser] = useState(null);
  const [churchData, setChurchData] = useState(null);
  const [quotas, setQuotas] = useState(null);
  
  useEffect(() => {
    loadUserData();
  }, []);
  
  async function loadUserData() {
    // 1. Obter sessão do Supabase
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user);
    
    const token = session?.access_token;
    
    // 2. Buscar dados da igreja (Hub)
    const churchResponse = await axios.get(
      `${HUB_API}/api/churches/me`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setChurchData(churchResponse.data);
    
    // 3. Buscar quotas (Aletheia)
    const quotasResponse = await axios.get(
      `${ALETHEIA_API}/api/user/quotas`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setQuotas(quotasResponse.data);
  }
  
  return (
    <div className="dashboard">
      {/* Dados do Usuário */}
      <div className="user-info">
        <h2>Bem-vindo, {user?.user_metadata?.nome}</h2>
        <p>Igreja: {churchData?.nome}</p>
      </div>
      
      {/* Dashboard Aletheia */}
      <section className="aletheia-section">
        <h3>🤖 Aletheia - IA Teológica</h3>
        <div className="quotas">
          <p>Chats restantes: {quotas?.chats_remaining}</p>
          <p>Imagens restantes: {quotas?.images_remaining}</p>
        </div>
        <button onClick={() => navigate('/aletheia/chat')}>
          Abrir Chat IA
        </button>
      </section>
      
      {/* Dashboard Hub */}
      <section className="hub-section">
        <h3>⛪ Hub - Gestão de Igreja</h3>
        <div className="stats">
          <p>Membros: {churchData?.total_members}</p>
          <p>Células: {churchData?.total_cells}</p>
          <p>Ofertas (mês): R$ {churchData?.monthly_offerings}</p>
        </div>
        <button onClick={() => navigate('/hub/members')}>
          Ver Membros
        </button>
      </section>
    </div>
  );
}
```

### Menu de Navegação Integrado

```typescript
// frontend/src/components/Navigation.tsx
const menuItems = [
  // Aletheia
  { section: 'aletheia', label: 'Chat IA', icon: MessageSquare, path: '/aletheia/chat' },
  { section: 'aletheia', label: 'Imagens', icon: Image, path: '/aletheia/images' },
  { section: 'aletheia', label: 'Áudio', icon: Volume2, path: '/aletheia/audio' },
  
  // Hub
  { section: 'hub', label: 'Membros', icon: Users, path: '/hub/members' },
  { section: 'hub', label: 'Células', icon: Home, path: '/hub/cells' },
  { section: 'hub', label: 'Finanças', icon: DollarSign, path: '/hub/finances' },
  { section: 'hub', label: 'Discipulado', icon: BookOpen, path: '/hub/discipleship' },
  
  // Integrado
  { section: 'integrated', label: 'Sermões IA', icon: Sparkles, path: '/integrated/sermons' },
  { section: 'integrated', label: 'Estudos Célula', icon: Lightbulb, path: '/integrated/cell-studies' },
];
```

---

## 🎯 4. Casos de Uso Integrados

### Caso 1: Gerar Sermão para Culto

```typescript
// frontend/src/features/SermonGenerator.tsx
async function generateSermonForService() {
  const token = await getAuthToken();
  
  // 1. Buscar próximo culto no Hub
  const { data: service } = await axios.get(
    `${HUB_API}/api/services/next`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  // 2. Gerar sermão no Aletheia
  const { data: sermon } = await axios.post(
    `${ALETHEIA_API}/api/content/generate`,
    {
      formato: 'sermao_expositivo',
      texto_biblico: service.bible_text,
      tema: service.theme,
      personalidade: 'pentecostal',
      publico: 'adulto'
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  // 3. Salvar sermão no Hub
  await axios.post(
    `${HUB_API}/api/sermons`,
    {
      titulo: sermon.titulo,
      conteudo: sermon.conteudo,
      texto_biblico: service.bible_text,
      data_culto: service.date
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  alert('Sermão gerado e salvo com sucesso!');
}
```

### Caso 2: Estudo de Célula Personalizado

```typescript
// frontend/src/features/CellStudyGenerator.tsx
async function generateCellStudy(cellId: string) {
  const token = await getAuthToken();
  
  // 1. Buscar dados da célula no Hub
  const { data: cell } = await axios.get(
    `${HUB_API}/api/celulas/${cellId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  // 2. Gerar estudo personalizado no Aletheia
  const { data: study } = await axios.post(
    `${ALETHEIA_API}/api/content/generate`,
    {
      formato: 'esboço_celula',
      tema: cell.tema_atual,
      personalidade: 'visao_celular',
      publico: 'jovem_adulto',
      contexto: `Célula ${cell.nome} com ${cell.membros.length} membros`
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  // 3. Salvar no Hub e enviar para membros via WhatsApp
  await axios.post(
    `${HUB_API}/api/celulas/${cellId}/estudos`,
    {
      titulo: study.titulo,
      conteudo: study.conteudo,
      enviar_whatsapp: true
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  alert('Estudo gerado e enviado para todos os membros!');
}
```

### Caso 3: Relatório Financeiro com IA

```typescript
// frontend/src/features/FinancialReport.tsx
async function generateFinancialReport(month: string) {
  const token = await getAuthToken();
  
  // 1. Buscar dados financeiros no Hub
  const { data: finances } = await axios.get(
    `${HUB_API}/api/offerings/summary?month=${month}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  // 2. Gerar análise com IA no Aletheia
  const { data: analysis } = await axios.post(
    `${ALETHEIA_API}/api/chat`,
    {
      message: `Analise este relatório financeiro e dê recomendações:
        - Ofertas: R$ ${finances.total_offerings}
        - Despesas: R$ ${finances.total_expenses}
        - Saldo: R$ ${finances.balance}
        - Principais despesas: ${finances.top_expenses.join(', ')}`
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  return {
    dados: finances,
    analise_ia: analysis.response
  };
}
```

---

## 🔔 5. Webhooks & Eventos

### Hub → Aletheia

```typescript
// hub/src/services/webhooks.ts
import axios from 'axios';

const ALETHEIA_WEBHOOK_URL = process.env.ALETHEIA_WEBHOOK_URL;

export async function notifyAletheia(event: string, data: any) {
  try {
    await axios.post(
      `${ALETHEIA_WEBHOOK_URL}/webhooks/hub`,
      {
        event,
        data,
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          'X-Webhook-Secret': process.env.WEBHOOK_SECRET
        }
      }
    );
  } catch (error) {
    console.error('Erro ao notificar Aletheia:', error);
  }
}

// Eventos disparados:
// - new_member: Novo membro cadastrado
// - new_offering: Nova oferta registrada
// - new_cell: Nova célula criada
// - member_birthday: Aniversariante do dia
```

### Aletheia → Hub

```python
# backend/services/webhooks.py
import httpx

HUB_WEBHOOK_URL = os.getenv("HUB_WEBHOOK_URL")

async def notify_hub(event: str, data: dict):
    async with httpx.AsyncClient() as client:
        try:
            await client.post(
                f"{HUB_WEBHOOK_URL}/webhooks/aletheia",
                json={
                    "event": event,
                    "data": data,
                    "timestamp": datetime.now().isoformat()
                },
                headers={"X-Webhook-Secret": os.getenv("WEBHOOK_SECRET")}
            )
        except Exception as e:
            logger.error(f"Erro ao notificar Hub: {e}")

# Eventos disparados:
# - quota_exceeded: Usuário atingiu limite
# - new_sermon_generated: Sermão gerado
# - plan_upgraded: Plano atualizado
```

---

## 📊 6. Sincronização de Dados

### Tabela de Mapeamento (Supabase)

```sql
-- Tabela para sincronizar IDs entre sistemas
CREATE TABLE IF NOT EXISTS integrations_mapping (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID NOT NULL,
  entity_type TEXT NOT NULL, -- 'member', 'cell', 'sermon', etc.
  hub_id UUID NOT NULL,
  aletheia_id UUID NOT NULL,
  synced_at TIMESTAMP DEFAULT NOW(),
  metadata JSONB,
  UNIQUE(church_id, entity_type, hub_id)
);

-- Exemplo de uso:
-- Ao criar sermão no Aletheia e salvar no Hub,
-- registrar na tabela para evitar duplicatas
INSERT INTO integrations_mapping (church_id, entity_type, hub_id, aletheia_id)
VALUES ('igreja-uuid', 'sermon', 'hub-sermon-uuid', 'aletheia-sermon-uuid');
```

---

## 🚀 7. Implementação Passo a Passo

### Fase 1: Autenticação Unificada (2 dias)

- [ ] Criar projeto Supabase compartilhado
- [ ] Configurar variáveis de ambiente em ambos backends
- [ ] Implementar `verify_supabase_token` no Aletheia (Python)
- [ ] Implementar `authenticate` no Hub (TypeScript)
- [ ] Atualizar metadata do usuário com `church_id`
- [ ] Testar login unificado

### Fase 2: Endpoints de Integração (3 dias)

- [ ] Criar `/api/hub/*` no Aletheia
- [ ] Criar `/api/aletheia/*` no Hub
- [ ] Implementar 3 casos de uso:
  - Gerar sermão para culto
  - Gerar estudo de célula
  - Relatório financeiro com IA
- [ ] Testes de integração

### Fase 3: Frontend Unificado (3 dias)

- [ ] Criar `UnifiedDashboard` component
- [ ] Atualizar menu de navegação
- [ ] Implementar casos de uso no frontend
- [ ] Design responsivo

### Fase 4: Webhooks (2 dias)

- [ ] Implementar webhooks Hub → Aletheia
- [ ] Implementar webhooks Aletheia → Hub
- [ ] Criar tabela `integrations_mapping`
- [ ] Testes de sincronização

### Fase 5: Testes e Deploy (2 dias)

- [ ] Testes end-to-end
- [ ] Documentação de API
- [ ] Deploy em staging
- [ ] Deploy em produção

**Tempo Total Estimado**: 12 dias (2-3 semanas)

---

## 🔧 8. Variáveis de Ambiente

### Aletheia Backend (.env)

```bash
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_JWT_SECRET=your-jwt-secret
SUPABASE_SERVICE_KEY=your-service-key

# Hub Integration
HUB_API_URL=http://localhost:3001
WEBHOOK_SECRET=shared-webhook-secret
```

### Hub Backend (.env)

```bash
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# Aletheia Integration
ALETHEIA_API_URL=http://localhost:8000
WEBHOOK_SECRET=shared-webhook-secret
```

---

## 📋 Checklist de Conclusão

### Autenticação
- [ ] SSO Supabase configurado em ambos backends
- [ ] Metadata compartilhada (church_id, perfil)
- [ ] Tokens validados corretamente
- [ ] Refresh token implementado

### APIs
- [ ] Aletheia pode buscar dados do Hub
- [ ] Hub pode chamar IA do Aletheia
- [ ] Rate limiting configurado
- [ ] CORS configurado para ambos

### Frontend
- [ ] Dashboard unificado funcional
- [ ] Navegação entre sistemas fluída
- [ ] Casos de uso implementados
- [ ] Loading states e error handling

### Webhooks
- [ ] Hub notifica Aletheia de eventos
- [ ] Aletheia notifica Hub de eventos
- [ ] Sincronização de dados funcionando
- [ ] Segurança de webhooks (assinaturas)

### Testes
- [ ] Testes unitários (ambos backends)
- [ ] Testes de integração
- [ ] Testes end-to-end
- [ ] Performance tests

### Documentação
- [ ] README atualizado
- [ ] API docs (Swagger/OpenAPI)
- [ ] Guia de integração
- [ ] Troubleshooting guide

---

## 🎯 Resultado Final

✅ **Usuário único** pode acessar ambos sistemas com uma conta  
✅ **Dashboard unificado** mostra dados de Aletheia + Hub  
✅ **IA do Aletheia** gera conteúdo usando dados do Hub  
✅ **Hub** pode disparar geração de conteúdo no Aletheia  
✅ **Webhooks** mantêm sistemas sincronizados  
✅ **Custo otimizado** (Supabase compartilhado)

**ROI**: Igreja ganha gestão completa + IA teológica em um só lugar  
**UX**: Experiência fluída sem múltiplos logins  
**Manutenção**: Código modular e independente  
**Escalabilidade**: Ambos sistemas podem crescer independentemente
