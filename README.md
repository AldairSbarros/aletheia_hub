# 🏢 Eklesia Hub - Sistema de Gestão Eclesiástica

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3.3-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

Sistema completo de gestão multi-tenant para igrejas, congregações e ministérios.

## 🚀 Funcionalidades

### 🕊️ Módulo de Células (Barnabé)
- **Trilhos de Discipulado** (5 níveis progressivos)
- **Controle de Presença** (attendance sheets digitais)
- **Gerador de Lições com IA** (integração AletheIA)
- **Gestão de Líderes e Membros**
- **Transferências entre células**
- **Relatórios de crescimento**

### 👥 Gestão de Membros
- Cadastro completo com campos personalizáveis
- Histórico de visitantes
- Aniversariantes do mês
- Perfis e permissões granulares
- Organização por células/ministérios

### 💰 Controle Financeiro
- **Ofertas e Dízimos** (registro e categorização)
- **Despesas** (controle por categoria)
- **Dashboard Financeiro Anual** (gráficos e métricas)
- **Upload de Comprovantes** (PDF, imagens)
- **Relatórios** (JSON e PDF exportáveis)
- **Fluxo de Caixa** (entradas/saídas)

### 📅 Eventos e Cultos
- **Agenda de Eventos** (cultos, reuniões, conferências)
- **Inscrições de Participantes** (check-in digital)
- **Próximos Cultos** (notificações automáticas)
- **Histórico de Eventos** (arquivo completo)

### 🎓 Escola de Líderes
- **Cadastro de Cursos** (currículo personalizado)
- **Matrículas de Alunos** (gestão de turmas)
- **Controle de Presença** (registro digital)
- **Certificados** (emissão automática)

### 🏛️ Multi-tenant (Congregações)
- **Hierarquia Organizacional** (igreja matriz → congregações)
- **Isolamento de Dados** (por tenant)
- **Ministérios e Departamentos** (estrutura flexível)
- **Permissões por Nível** (super admin, admin, líder, membro)

### 🔔 Notificações
- **E-mail** (SMTP configurável)
- **WhatsApp** (integração Twilio)
- **Webhooks** (eventos customizáveis)
- **Notificações In-App**

### 📊 Relatórios e BI
- **Dashboard Financeiro** (receitas, despesas, saldo)
- **Estatísticas de Células** (crescimento, presença)
- **Crescimento de Membros** (novos, transferências, visitantes)
- **Dashboards Gerenciais** (métricas consolidadas)

---

## 🛠️ Stack Tecnológico

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Language**: TypeScript 5.3
- **ORM**: Prisma 5.8
- **Database**: PostgreSQL (Supabase)
- **Auth**: JWT (Supabase Auth)
- **Tests**: Jest + Supertest
- **Docs**: Swagger/OpenAPI

### Frontend (Componentes)
- **Framework**: React 18.3
- **Language**: TypeScript
- **Styling**: Tailwind CSS 3.4
- **State**: React Context + Hooks
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React

### Infraestrutura
- **Deploy**: Docker + Docker Compose
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (arquivos/comprovantes)
- **Notifications**: Nodemailer + Twilio
- **Monitoring**: Logs estruturados

---

## 📦 Instalação

### Pré-requisitos
- Node.js 18+ instalado
- PostgreSQL 14+ (ou conta Supabase)
- Git

### Clonando o Repositório
```bash
git clone git@github.com:AldairSbarros/aletheia_hub.git
cd aletheia_hub/backend
```

### Instalando Dependências
```bash
npm install
```

### Configuração

1. **Copie o arquivo `.env.example` para `.env`**:
```bash
cp .env.example .env
```

2. **Configure as variáveis de ambiente** (veja seção abaixo)

3. **Rode as migrations do Prisma**:
```bash
npx prisma migrate dev
```

4. **Seed inicial** (opcional - dados de exemplo):
```bash
npx prisma db seed
```

---

## ⚙️ Configuração (.env)

```bash
# Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_JWT_SECRET=your-super-secret-jwt-token

# Server
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Notificações
SMTP_HOST=smtp.gmail.com
SMTP_USER=noreply@eklesia.com
SMTP_PASS=your-password

TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=your-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886

# Opcional - Integração AletheIA (IA)
ALETHEIA_API_URL=https://api.aletheia.ia.br
ALETHEIA_API_KEY=aletheia_sk_xxxxx
```

Veja [.env.example](.env.example) para lista completa de variáveis.

---

## 🚀 Rodando o Projeto

### Modo Desenvolvimento
```bash
npm run dev
```
Servidor rodando em: `http://localhost:3001`

### Modo Produção
```bash
npm run build
npm start
```

### Testes
```bash
# Todos os testes
npm test

# Modo watch
npm run test:watch

# Coverage
npm run test:coverage
```

### Prisma Studio (GUI do Banco)
```bash
npx prisma studio
```

---

## 🐳 Docker

### Build e Run com Docker Compose
```bash
# Build imagens
docker-compose build

# Subir serviços
docker-compose up -d

# Logs
docker-compose logs -f hub-backend

# Parar serviços
docker-compose down
```

### Docker Compose Configuration
```yaml
# docker-compose.yml
services:
  hub-backend:
    image: eklesia-hub:latest
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - SUPABASE_URL=${SUPABASE_URL}
      - NODE_ENV=production
    restart: unless-stopped
```

---

## 📁 Estrutura do Projeto

```
backend/
├── src/
│   ├── server.ts                 # Express server
│   ├── app.ts                    # App config
│   │
│   ├── controllers/              # 40+ controladores
│   │   ├── membersController.ts
│   │   ├── cellsController.ts
│   │   ├── offeringsController.ts
│   │   └── ...
│   │
│   ├── services/                 # 30+ serviços (lógica de negócio)
│   │   ├── membersService.ts
│   │   ├── cellsService.ts
│   │   ├── financialService.ts
│   │   └── ...
│   │
│   ├── routes/                   # 35+ rotas
│   │   ├── members.ts
│   │   ├── cells.ts
│   │   ├── offerings.ts
│   │   └── ...
│   │
│   ├── middleware/               # Middlewares
│   │   ├── auth.ts               # JWT validation
│   │   ├── errorHandler.ts
│   │   └── logger.ts
│   │
│   ├── modules/                  # Módulos especializados
│   │   ├── barnabe/              # Sistema Barnabé (células)
│   │   ├── financial/
│   │   └── events/
│   │
│   ├── utils/                    # Utilitários
│   ├── validators/               # Schemas de validação
│   └── @types/                   # Types TypeScript
│
├── prisma/
│   ├── schema.prisma             # 50+ models
│   └── migrations/               # Histórico de schemas
│
├── tests/                        # Jest tests
│   ├── members.test.ts
│   ├── cells.test.ts
│   └── ...
│
├── frontend/                     # Componentes React (Hub-specific)
│   └── src/
│       ├── components/
│       │   ├── cells/            # 20 componentes células
│       │   └── events/           # 6 componentes eventos
│       └── pages/
│           ├── CongregationForm.tsx
│           └── CongregationsList.tsx
│
├── docs/                         # Documentação
│   ├── API.md
│   ├── BARNABE_INTEGRATION.md
│   └── ...
│
├── package.json
├── tsconfig.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🔐 Autenticação e Autorização

### JWT (Supabase Auth)
```typescript
// Middleware de autenticação
import { verifyToken } from './middleware/auth';

router.get('/members', verifyToken, getMembersController);
```

### Níveis de Permissão
1. **Super Admin** - Acesso total (todas igrejas)
2. **Admin** - Gestão completa (sua igreja)
3. **Líder** - Gestão de células/ministérios
4. **Membro** - Acesso limitado (visualização)

### Multi-tenancy
Isolamento automático por `church_id` (RLS no Supabase).

---

## 🧪 Testes

### Estrutura de Testes
```bash
tests/
├── members.test.ts               # CRUD membros
├── cells.test.ts                 # Sistema células
├── offerings.test.ts             # Financeiro
└── integration/                  # Testes integração
    └── barnabe.test.ts
```

### Executando Testes
```bash
# Todos
npm test

# Específico
npm test -- members.test

# Coverage
npm run test:coverage
```

---

## 📚 Documentação

### API Docs (Swagger)
Após rodar o servidor, acesse:
```
http://localhost:3001/api-docs
```

### Documentos Importantes
- [API.md](docs/API.md) - Documentação completa de endpoints
- [BARNABE_INTEGRATION.md](docs/BARNABE_INTEGRATION.md) - Sistema de células
- [MULTI_TENANCY.md](docs/MULTI_TENANCY.md) - Arquitetura multi-tenant
- [FINANCIAL_MODULE.md](docs/FINANCIAL_MODULE.md) - Módulo financeiro

---

## 🔗 Integração com AletheIA (Opcional)

O Hub pode se integrar com o **AletheIA** (sistema de IA teológica) para:
- **Geração de Lições de Célula** (IA cria conteúdo)
- **Sugestões de Sermões** (baseado em passagens)
- **Contexto Bíblico** (exegese e comentários)

### Configuração
```bash
# .env
ENABLE_ALETHEIA_INTEGRATION=true
ALETHEIA_API_URL=https://api.aletheia.ia.br
ALETHEIA_API_KEY=aletheia_sk_xxxxx
```

### Uso
```typescript
import { generateCellLesson } from './services/aletheiaService';

const lesson = await generateCellLesson({
  topic: 'Fé',
  level: 1,
  duration: 60
});
```

---

## 🚀 Deploy em Produção

### Requisitos Mínimos
- **CPU**: 2 vCPUs
- **RAM**: 2GB
- **Storage**: 20GB
- **Database**: PostgreSQL 14+ (Supabase recomendado)

### Deploy com Docker
```bash
# Build
docker build -t eklesia-hub:latest .

# Run
docker run -d \
  --name hub-backend \
  -p 3001:3001 \
  --env-file .env \
  eklesia-hub:latest
```

### Variáveis de Produção
```bash
NODE_ENV=production
PORT=3001
PUBLIC_URL=https://hub.eklesia.com
SSL_ENABLED=true
```

### Health Check
```bash
curl https://hub.eklesia.com/health
```

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

### Padrões de Commit
- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `docs:` Documentação
- `refactor:` Refatoração
- `test:` Testes
- `chore:` Manutenção

---

## 📝 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.

---

## 👥 Time

**Desenvolvimento**: Aldair Sbarros  
**Arquitetura**: Sistema multi-tenant com Supabase + Prisma  
**Frontend**: Componentes React compartilhados  

---

## 🔗 Links Úteis

- [AletheIA](https://github.com/AldairSbarros/AletheIA) - Sistema de IA Teológica (projeto irmão)
- [Supabase Docs](https://supabase.com/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Express.js](https://expressjs.com/)

---

## 📧 Suporte

- **Issues**: [GitHub Issues](https://github.com/AldairSbarros/aletheia_hub/issues)
- **Email**: contato@eklesia.com
- **Documentação**: [docs/](docs/)

---

**Eklesia Hub** - Sistema de Gestão Eclesiástica Completo 🏢✨
