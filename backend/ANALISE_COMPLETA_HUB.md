# 📊 Análise Completa - Eklesia Hub (Backend Multi-tenancy)

## 🎯 Resumo Executivo

O **Eklesia Hub** é um sistema backend robusto para gestão de igrejas com arquitetura **multi-tenancy baseada em schemas PostgreSQL**. O projeto possui uma base sólida, mas está incompleto e apresenta problemas críticos de autenticação que impedem o login do frontend.

### Status Atual
- ✅ **Arquitetura Multi-tenancy**: Implementada com schemas dinâmicos
- ✅ **Modelo de Dados**: Completo e bem estruturado (40+ tabelas)
- ⚠️ **Autenticação**: Implementada mas com problemas de middleware
- ❌ **Frontend**: Nunca conseguiu logar (problema de middlewares)
- ⚠️ **Testes**: Existem, mas incompletos
- ✅ **Documentação**: Swagger implementado

---

## 🏗️ Arquitetura do Sistema

### Multi-tenancy com Schemas PostgreSQL

```
┌─────────────────────────────────────────┐
│         Schema: PUBLIC                  │
│  ┌───────────────────────────────────┐  │
│  │ Church (Igrejas)                  │  │
│  │ - id, nome, email, schema         │  │
│  │ - status, createdAt               │  │
│  ├───────────────────────────────────┤  │
│  │ DevUser (Super Admin Global)     │  │
│  │ - id, nome, email, senha, perfil │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│   Schema: igreja_nome_timestamp         │
│  ┌───────────────────────────────────┐  │
│  │ Congregacao, Member, Usuario      │  │
│  │ Celula, Discipulado, Ministerio   │  │
│  │ Offering, Despesa, Receita        │  │
│  │ EscolaLideres, Encontro           │  │
│  │ Pastor, Sermao, LiveStream        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Fluxo de Cadastro Inicial

1. **POST /api/cadastro-inicial** (sem autenticação)
   - Cria schema único: `igreja_{nome}_{timestamp}`
   - Executa `prisma db push` no novo schema
   - Salva Church no schema public
   - Cria estruturas iniciais no schema da igreja

2. **Problema Identificado**: O `execSync` pode falhar silenciosamente em produção

---

## ⚠️ Problemas Críticos Identificados

### 1. **Autenticação: Múltiplos Middlewares Conflitantes**

**Problema**: Existem 3 middlewares de autenticação diferentes:

```typescript
// 1. auth.ts (middleware principal)
export default function authMiddleware(perfisPermitidos: string[] = [])

// 2. autenticarJWT.ts (middleware alternativo)
export function autenticarJWT(req, res, next)

// 3. Rotas com lógica duplicada
app.post('/api/usuarios/login', asyncHandler(usuarioController.login));
```

**Consequências**:
- Rotas não sabem qual middleware usar
- Frontend envia token mas não é reconhecido
- Perfis de usuário não validados corretamente

**Solução**:
```typescript
// Unificar em um único middleware
// src/middleware/authenticate.ts
export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Token não fornecido' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Não autenticado' });
    if (roles.length && !roles.includes(req.user.perfil)) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    next();
  };
};
```

### 2. **Schema no Header é Obrigatório (Problema UX)**

**Problema**: Todas as rotas autenticadas exigem:
```typescript
const schema = req.headers['schema'] as string;
if (!schema) return res.status(400).json({ error: 'Schema não informado' });
```

**Consequências**:
- Frontend precisa gerenciar e enviar schema em cada request
- Usuário não sabe qual schema pertence
- Possibilidade de usuário acessar schema errado

**Solução**:
```typescript
// Incluir schema no JWT ao fazer login
const token = jwt.sign({
  id: usuario.id,
  perfil: usuario.perfil,
  congregacaoId: usuario.congregacaoId,
  schema: schemaDoUsuario // ← adicionar aqui
}, secret, { expiresIn: '7d' });

// Middleware extrai schema do token
export const extractSchema = (req, res, next) => {
  if (req.user?.schema) {
    req.schema = req.user.schema;
    next();
  } else {
    res.status(400).json({ error: 'Schema não encontrado no token' });
  }
};
```

### 3. **Cadastro Inicial: Criação de Schema via execSync**

**Problema**:
```typescript
const cmd = isWindows
  ? `set DATABASE_URL=${dbUrl} && npx prisma db push`
  : `DATABASE_URL="${dbUrl}" npx prisma db push`;
execSync(cmd, { stdio: "inherit", shell: true });
```

**Consequências**:
- Bloqueia a thread principal (não é async)
- Pode falhar em produção sem logs adequados
- Dependência de `npx prisma` instalado

**Solução**:
```typescript
// Usar Prisma Migrate programaticamente
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Ou melhor: criar tabelas via Prisma Client
const prismaIgreja = getPrisma(schemaName);
await prismaIgreja.$executeRawUnsafe(`
  CREATE TABLE IF NOT EXISTS "Congregacao" (...);
  CREATE TABLE IF NOT EXISTS "Member" (...);
  ...
`);
```

### 4. **DevUser e Usuario: Dois Sistemas de Autenticação**

**Problema**: Lógica de login tem duas verificações:
```typescript
// 1. Tenta como DevUser (schema public)
const devUserResult = await tryDevUserAuth(email, senha, res);
if (devUserResult) return;

// 2. Tenta como Usuario (schema específico)
const usuario = await authService.findUsuarioByEmail(schema, email);
```

**Consequências**:
- DevUser não precisa de schema, Usuario precisa
- Frontend não sabe qual tipo de usuário está logando
- Perfis diferentes (DevUser: 'admin'/'suporte' vs Usuario: enum)

**Solução**:
```typescript
// Login unificado
export const login = async (req, res) => {
  const { email, senha } = req.body;
  
  // 1. Buscar usuário globalmente
  const user = await findUserGlobally(email); // Church, DevUser ou Usuario
  
  if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });
  
  const valid = await bcrypt.compare(senha, user.senha);
  if (!valid) return res.status(401).json({ error: 'Credenciais inválidas' });
  
  // 2. Gerar token com tipo de usuário
  const token = jwt.sign({
    id: user.id,
    type: user.type, // 'devuser' | 'church' | 'usuario'
    perfil: user.perfil,
    schema: user.schema || 'public',
  }, secret, { expiresIn: '7d' });
  
  res.json({ token, user });
};
```

### 5. **Prisma Schema: Sem Multi-tenancy Nativo**

**Problema**: Prisma não suporta schemas dinâmicos nativamente, solução usa `getPrisma(schema)` com cache.

**Riscos**:
- Cache pode crescer indefinidamente
- Conexões não são fechadas adequadamente
- Race conditions em operações concorrentes

**Solução**:
```typescript
// Implementar pool de conexões com TTL
import { LRUCache } from 'lru-cache';

const prismaPool = new LRUCache<string, PrismaClient>({
  max: 100, // máximo de conexões
  ttl: 1000 * 60 * 10, // 10 minutos
  dispose: (client) => client.$disconnect(), // cleanup
});

export function getPrisma(schema: string) {
  let client = prismaPool.get(schema);
  
  if (!client) {
    const dbUrl = process.env.DATABASE_URL!.replace(
      /schema=([a-zA-Z0-9_]+)/,
      `schema=${schema}`
    );
    
    client = new PrismaClient({
      datasources: { db: { url: dbUrl } }
    });
    
    prismaPool.set(schema, client);
  }
  
  return client;
}
```

---

## 🔧 Inconsistências no Código

### 1. **Tipos de Perfil Inconsistentes**

```typescript
// DevUser: string livre
model DevUser {
  perfil String // 'admin', 'suporte'
}

// Usuario: enum
enum PerfilUsuario {
  ADMIN
  Dirigente
  Tesoureiro
  Secretario
  Pastor
}
```

**Solução**: Unificar com enum global

### 2. **Campos Lat/Long Adicionados Recentemente**

Vários modelos têm comentários `// <-- novo campo`:
- Church, Congregacao, Member, Celula, ReuniaoCelula, EnderecoMembro, EnderecoIgreja

**Problema**: Schema pode não ter esses campos se foi criado antes dessa atualização

**Solução**: Criar migration para adicionar campos retroativamente

### 3. **Validações Ausentes**

- Não há validação de email format
- Senhas não têm requisitos mínimos
- CPF/CNPJ não são validados
- Telefones sem máscara

**Solução**: Implementar com Zod (já está instalado!)

---

## 🚀 Funcionalidades Implementadas

### ✅ Módulos Completos

1. **Igrejas e Congregações**
   - CRUD completo
   - Relacionamento hierárquico
   - Geolocalização (lat/long)

2. **Membros**
   - Cadastro com endereço
   - Vinculação a célula
   - Discipulado (auto-relação)
   - Ministérios

3. **Células**
   - Gestão de líderes e anfitriões
   - Reuniões com presença
   - Visitantes
   - Mensagens

4. **Financeiro**
   - Ofertas (com foto de recibo)
   - Despesas (com nota fiscal)
   - Receitas
   - Investimentos
   - Dashboard anual

5. **Escola de Líderes**
   - Turmas
   - Módulos
   - Lições

6. **Discipulado**
   - Encontros (discipulador + discipulando)
   - Histórico de reuniões

7. **Livestreams**
   - Cadastro de transmissões
   - Agendamento

8. **Sistema de Vendas/Faturas**
   - Planos (mensal, anual, vitalício)
   - Gateways de pagamento
   - Renovação automática

---

## 🔌 Possibilidades de Integração com Aletheia + Supabase

### Cenário 1: Hub Independente com Autenticação Supabase

```typescript
// Substituir JWT por Supabase Auth
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

// Middleware
export const authenticateSupabase = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) {
    return res.status(401).json({ error: 'Token inválido' });
  }
  
  req.user = user;
  next();
};
```

**Vantagens**:
- Remove complexidade de JWT próprio
- Autenticação social (Google, Apple, etc.)
- Reset de senha automatico
- 2FA nativo

**Desafios**:
- Migrar usuários existentes
- Sincronizar perfis (Supabase User + Usuario do Hub)

### Cenário 2: Migração Completa para Supabase

**Substituir PostgreSQL Multi-schema por Row Level Security (RLS)**:

```sql
-- Supabase: uma única tabela com RLS
CREATE TABLE members (
  id UUID PRIMARY KEY,
  church_id UUID REFERENCES churches(id),
  nome TEXT,
  email TEXT,
  ...
);

-- Política RLS: usuário só vê membros da sua igreja
CREATE POLICY "Users see own church members"
ON members
FOR SELECT
USING (church_id = (SELECT church_id FROM users WHERE id = auth.uid()));
```

**Vantagens**:
- Infraestrutura gerenciada (Supabase)
- Realtime subscriptions
- Storage integrado (fotos de recibos)
- Edge Functions para lógica complexa

**Desafios**:
- Migração de dados complexa (40+ tabelas)
- Reescrita de toda lógica multi-tenancy
- Performance pode ser menor que schemas separados

### Cenário 3: Híbrido - Aletheia Frontend + Hub Backend

**Manter Hub como API separada, consumida pelo Aletheia**:

```typescript
// frontend/src/services/aletheiaHub.ts
export const hubApi = {
  login: (email: string, password: string) => 
    fetch('https://hub.aletheia.com/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }),
  
  getCongregacoes: (token: string) =>
    fetch('https://hub.aletheia.com/api/congregacoes', {
      headers: { 'Authorization': `Bearer ${token}` }
    }),
  
  // ... outros endpoints
};
```

**Vantagens**:
- Separação de responsabilidades
- Hub pode ser usado por outros frontends
- Menos refatoração

**Desafios**:
- CORS
- Duplicação de autenticação (Supabase + Hub JWT)
- Complexidade de deploy (dois backends)

---

## 📋 Plano de Correção e Integração

### Fase 1: Correções Críticas (1-2 semanas)

**Objetivo**: Fazer o Hub funcionar standalone

1. **Unificar Autenticação**
   - [ ] Criar `src/middleware/authenticate.ts` único
   - [ ] Remover `autenticarJWT.ts` e `auth.ts` antigos
   - [ ] Atualizar todas as rotas
   - [ ] Incluir schema no JWT

2. **Corrigir Cadastro Inicial**
   - [ ] Implementar criação de schema async
   - [ ] Adicionar logs e error handling
   - [ ] Validar schema criado antes de continuar

3. **Validações com Zod**
   - [ ] Criar schemas de validação para User, Church, Member
   - [ ] Aplicar em todos os controllers
   - [ ] Retornar erros padronizados

4. **Testes de Autenticação**
   - [ ] Criar `auth.test.ts` completo
   - [ ] Testar login DevUser e Usuario
   - [ ] Testar token expirado
   - [ ] Testar permissões

### Fase 2: Migração de Dados (2-3 semanas)

**Objetivo**: Migrar dados existentes para Supabase

1. **Criar Schema no Supabase**
   - [ ] Replicar 40+ tabelas
   - [ ] Configurar RLS policies
   - [ ] Configurar indexes

2. **Script de Migração**
   ```typescript
   // scripts/migrateToSupabase.ts
   import { getPrisma } from '../src/utils/prismaDynamic';
   import { createClient } from '@supabase/supabase-js';
   
   const supabase = createClient(...);
   
   async function migrate() {
     const prismaPublic = getPrisma('public');
     const churches = await prismaPublic.church.findMany();
     
     for (const church of churches) {
       // Migrar Church
       await supabase.from('churches').insert({
         id: church.id,
         nome: church.nome,
         email: church.email,
         // ...
       });
       
       // Migrar dados do schema específico
       const prismaChurch = getPrisma(church.schema);
       const members = await prismaChurch.member.findMany();
       
       await supabase.from('members').insert(
         members.map(m => ({ ...m, church_id: church.id }))
       );
     }
   }
   ```

3. **Validação de Dados**
   - [ ] Comparar contagens (churches, members, offerings)
   - [ ] Verificar integridade referencial
   - [ ] Testar queries complexas

### Fase 3: Integração com Aletheia (3-4 semanas)

**Objetivo**: Integrar Hub no Aletheia como módulo

1. **Autenticação Unificada**
   - [ ] Usar Supabase Auth para tudo
   - [ ] Criar tabela `user_profiles` no Supabase
   - [ ] Migrar DevUser e Usuario

2. **Frontend Aletheia**
   - [ ] Criar rota `/hub` no React Router
   - [ ] Implementar dashboard de igrejas
   - [ ] Implementar gestão de congregações
   - [ ] Implementar módulo de células
   - [ ] Implementar financeiro

3. **APIs Necessárias**
   ```typescript
   // Aletheia Hub API
   /api/hub/churches          GET, POST
   /api/hub/congregations     GET, POST, PUT, DELETE
   /api/hub/members           GET, POST, PUT, DELETE
   /api/hub/cells             GET, POST
   /api/hub/financial/summary GET
   ```

4. **Permissões**
   - [ ] RBAC com Supabase RLS
   - [ ] Roles: SuperAdmin, ChurchAdmin, Tesoureiro, Lider
   - [ ] Políticas por tabela

### Fase 4: Features Novas (4+ semanas)

1. **Relatórios Avançados**
   - Dashboard com gráficos (Chart.js)
   - Exportação Excel/PDF
   - Análise de crescimento

2. **Notificações**
   - Email (Resend ou similar)
   - WhatsApp (Twilio já está configurado)
   - Push notifications

3. **Mobile App**
   - React Native com Supabase
   - Acesso offline (SQLite local)

---

## 🎯 Recomendação Final

### Opção Recomendada: **Cenário 2 - Migração Completa para Supabase**

**Justificativa**:
1. **Simplicidade**: Um único backend (Supabase)
2. **Escalabilidade**: Infraestrutura gerenciada
3. **Features Grátis**: Auth, Storage, Realtime
4. **DX**: Frontend pode usar Supabase diretamente (menos código)
5. **Manutenção**: Menos código para manter

**Custos**:
- Supabase Free Tier: Até 500MB DB, 50K usuários
- Pro ($25/mês): 8GB DB, 100K usuários
- Comparado a manter servidor PostgreSQL + Node.js

**Prazo Realista**: 8-10 semanas para migração completa

---

## 📦 Entregáveis Sugeridos

### Curto Prazo (2 semanas)
- [ ] Hub funcionando standalone (login funcional)
- [ ] Documentação de API atualizada
- [ ] Testes de autenticação passando

### Médio Prazo (6 semanas)
- [ ] Dados migrados para Supabase
- [ ] Frontend Aletheia com módulo Hub
- [ ] Deploy em produção

### Longo Prazo (3 meses)
- [ ] App Mobile
- [ ] Relatórios avançados
- [ ] Integrações (WhatsApp, Email)

---

## 🔍 Checklist de Qualidade

### Antes de Integrar
- [ ] 100% dos testes passando
- [ ] 0 vulnerabilidades críticas (npm audit)
- [ ] Logs estruturados (Winston ou Pino)
- [ ] Variáveis de ambiente documentadas
- [ ] Error handling padronizado
- [ ] Rate limiting configurado
- [ ] CORS configurado corretamente
- [ ] HTTPS obrigatório
- [ ] Backup automático configurado

### Documentação
- [ ] README atualizado
- [ ] Swagger completo
- [ ] Guia de deploy
- [ ] Arquitetura documentada (este arquivo)

---

## 💡 Conclusão

O **Eklesia Hub** tem uma base sólida, mas precisa de correções críticas antes de ser integrável ao Aletheia. Os principais problemas são:

1. **Autenticação fragmentada** (3 middlewares)
2. **Schema no header** (ruim para UX)
3. **Cadastro inicial frágil** (execSync)

Com as correções propostas e migração para Supabase, o Hub pode se tornar um módulo poderoso do Aletheia, oferecendo gestão completa de igrejas com multi-tenancy robusto.

**Próximos Passos Recomendados**:
1. Corrigir autenticação (Fase 1)
2. Decidir arquitetura (Standalone vs Supabase)
3. Executar plano de migração
4. Integrar frontend Aletheia

---

**Autor**: Análise realizada em 1 de janeiro de 2026  
**Projeto**: Eklesia Konecta / Aletheia Hub  
**Status**: Projeto incompleto - Necessita refatoração
