# 🎛️ Sistema de Módulos do Hub - Arquitetura Modular

## 📋 Visão Geral

O Hub agora possui **arquitetura modular** que permite ativar/desativar funcionalidades conforme o modelo da igreja. Isso torna o sistema mais flexível, escalável e comercialmente viável.

## 🏗️ Arquitetura

```
Hub (Macro)
├── Core (sempre ativo) ✅
│   ├── Gestão de Membros
│   ├── Gestão Financeira
│   ├── Eventos e Sermões
│   ├── Ministérios
│   └── Dashboard
│
├── Barnabé (opcional) 🧑‍🤝‍🧑
│   ├── Células e Reuniões
│   ├── Discipulado
│   ├── Escola de Líderes (5 Trilhos)
│   ├── Presença e Mensagens
│   └── Relatórios de Células
│
└── Futuros módulos
    ├── G12 (futuro)
    ├── M12 (futuro)
    └── Outros modelos
```

---

## 🚀 Como Usar

### 1. Ativar Módulo Barnabé

Edite `backend/hub/.env`:

```bash
# Opção 1: Ativar explicitamente
ENABLE_BARNABE=true

# Opção 2: Selecionar modelo de células
CELL_MODEL=barnabe
```

### 2. Desativar Módulo Barnabé

```bash
ENABLE_BARNABE=false
# ou
CELL_MODEL=none
```

### 3. Verificar Módulos Ativos

Acesse: `http://localhost:3001/api/capabilities`

Resposta:
```json
{
  "hub_version": "2.0.0",
  "modules": [
    {
      "name": "core",
      "description": "Gestão Universal de Igreja",
      "version": "1.0.0",
      "enabled": true,
      "features": [
        "member_management",
        "financial_management",
        "offerings",
        "expenses",
        "ministries",
        "events",
        "sermons",
        "notifications",
        "permissions"
      ]
    },
    {
      "name": "barnabe",
      "description": "Gestão de Células - Modelo Barnabé",
      "version": "1.0.0",
      "enabled": true,
      "features": [
        "cells_management",
        "cell_meetings",
        "discipleship",
        "leaders_school",
        "supervision",
        "multiplication"
      ],
      "metadata": {
        "trilhos": [
          { "id": 1, "name": "Fundamentos da Fé", "level": "novo_convertido" },
          { "id": 2, "name": "Vida de Discípulo", "level": "discipulo" },
          { "id": 3, "name": "Formação de Líder", "level": "lider_celula" },
          { "id": 4, "name": "Liderança de Geração", "level": "lider_geracao" },
          { "id": 5, "name": "Ministério Pastoral", "level": "pastor" }
        ]
      }
    }
  ],
  "timestamp": "2026-01-01T12:00:00.000Z"
}
```

---

## 📦 Estrutura de Arquivos

```
backend/hub/src/
├── modules/
│   ├── index.ts              # Sistema de detecção de módulos
│   ├── core/
│   │   └── index.ts          # Módulo Core (universal)
│   └── barnabe/
│       └── index.ts          # Módulo Barnabé (células)
│
├── routes/                   # Rotas existentes (reutilizadas)
│   ├── celula.routes.ts
│   ├── discipulado.routes.ts
│   ├── member.routes.ts
│   └── ...
│
└── app.ts                    # Carregamento condicional
```

---

## 🎨 Frontend Dinâmico

O frontend detecta automaticamente quais módulos estão ativos:

```typescript
// frontend/src/services/hubCapabilities.ts

// Buscar capacidades
const capabilities = await getHubCapabilities();

// Verificar se módulo está ativo
const hasCells = await isModuleEnabled('barnabe');

// Verificar se feature está disponível
const canManageCells = await hasFeature('cells_management');
```

### Menu Condicional

```tsx
// frontend/src/App.tsx
const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: Sparkles },
  
  // 🎛️ Só aparece se Barnabé estiver ativo
  ...(isModuleEnabled('barnabe') ? [
    { id: 'cells', label: 'Células', icon: MessageSquare },
    { id: 'school', label: 'Escola de Líderes', icon: Crown },
  ] : []),
  
  { id: 'biblia', label: 'Bíblia', icon: Book },
];
```

---

## ✅ Módulos Disponíveis

### 🌍 Core (Sempre Ativo)

**Funcionalidades:**
- ✅ Gestão de Membros
- ✅ Gestão de Usuários e Permissões
- ✅ Gestão de Igrejas e Congregações
- ✅ Sistema Financeiro (Ofertas, Despesas, Receitas, Investimentos)
- ✅ Eventos e Sermões
- ✅ Ministérios e Pastores
- ✅ Visitantes e Notificações
- ✅ Arquivos e Logs
- ✅ Dashboard Financeiro

**Endpoints:**
- `/api/membros`
- `/api/usuarios`
- `/api/igrejas`
- `/api/offerings`
- `/api/despesas`
- `/api/receitas`
- `/api/sermoes`
- etc.

### 🧑‍🤝‍🧑 Barnabé (Opcional)

**Funcionalidades:**
- ✅ Gestão de Células
- ✅ Reuniões e Presença
- ✅ Discipulado e Encontros
- ✅ Escola de Líderes (5 Trilhos)
- ✅ Mensagens de Célula
- ✅ Relatórios e Estatísticas
- ✅ Supervisão e Multiplicação

**Endpoints:**
- `/api/celulas`
- `/api/reunioes-celula`
- `/api/discipulado`
- `/api/escola-lideres-turmas`
- `/api/presencas-celula`
- `/api/mensagens-celula`
- `/api/relatorios-celula`

**5 Trilhos:**
1. **Fundamentos da Fé** (6-8 semanas) - Novo Convertido
2. **Vida de Discípulo** (8-10 semanas) - Discípulo
3. **Formação de Líder de Célula** (10-12 semanas) - Líder
4. **Liderança de Geração** (contínuo) - Supervisor
5. **Ministério Pastoral** (contínuo) - Pastor

---

## 🔮 Módulos Futuros

### G12 (Planejado)
```bash
ENABLE_G12=true
CELL_MODEL=g12
```

Funcionalidades:
- Estrutura de 12 discípulos
- Multiplicação por geração
- Rede de células G12

### M12 (Planejado)
```bash
ENABLE_M12=true
CELL_MODEL=m12
```

Funcionalidades:
- Modelo M12 de células
- Encontro com Deus
- Pré-Encontro e Pós-Encontro

---

## 💰 Modelo de Negócios

| Plano | Módulos Incluídos | Preço/Mês |
|-------|------------------|-----------|
| **Básico** | Core | R$ 99 |
| **Células** | Core + Barnabé | R$ 199 |
| **IA** | Core + Aletheia | R$ 299 |
| **Completo** | Core + Aletheia + Barnabé | R$ 399 |
| **Enterprise** | Todos + G12/M12 | R$ 599 |

---

## 🧪 Testes

### Testar com Barnabé Ativo
```bash
# backend/hub/.env
ENABLE_BARNABE=true

# Acessar
curl http://localhost:3001/api/capabilities
curl http://localhost:3001/api/celulas
```

### Testar sem Barnabé
```bash
# backend/hub/.env
ENABLE_BARNABE=false

# Acessar
curl http://localhost:3001/api/capabilities
curl http://localhost:3001/api/celulas  # Deve retornar 404
```

### Frontend
```bash
# Com Barnabé: Menus "Células" e "Escola de Líderes" visíveis
# Sem Barnabé: Menus ocultos automaticamente
```

---

## 🔧 Adicionar Novo Módulo

### 1. Criar estrutura
```bash
mkdir backend/hub/src/modules/g12
```

### 2. Criar index.ts
```typescript
// backend/hub/src/modules/g12/index.ts
export const MODULE_NAME = 'g12';
export const MODULE_DESCRIPTION = 'Células - Modelo G12';
export const MODULE_VERSION = '1.0.0';

export function registerG12(app: Application): void {
  console.log('🔷 Carregando Módulo G12...');
  app.use('/api/g12-celulas', g12Routes);
  console.log('✅ Módulo G12 carregado');
}

export function getCapabilities() {
  return {
    name: MODULE_NAME,
    description: MODULE_DESCRIPTION,
    version: MODULE_VERSION,
    features: ['g12_cells', 'g12_disciples', 'g12_network']
  };
}
```

### 3. Registrar em modules/index.ts
```typescript
import * as g12 from './g12';

export function detectModules() {
  return {
    core: true,
    barnabe: process.env.ENABLE_BARNABE === 'true',
    g12: process.env.ENABLE_G12 === 'true',
  };
}

export function loadModules(app: Application) {
  // ...
  if (modules.g12) {
    g12.registerG12(app);
    loadedModules.push(g12.getCapabilities());
  }
}
```

---

## 📊 Vantagens

✅ **Modularidade**: Liga/desliga funcionalidades facilmente
✅ **Escalabilidade**: Cada módulo escala independente
✅ **Manutenção**: Código organizado por domínio
✅ **Comercial**: Cobra só pelo que cliente usa
✅ **Flexibilidade**: Atende diferentes modelos de igreja
✅ **Deploy**: Atualiza módulos sem afetar o core

---

## 🎯 Status Atual

- ✅ Estrutura de módulos criada
- ✅ Módulo Core implementado
- ✅ Módulo Barnabé implementado
- ✅ Sistema de flags (ENABLE_BARNABE)
- ✅ Endpoint /api/capabilities
- ✅ Frontend detecta módulos
- ✅ Menus condicionais
- ⏳ G12 (planejado)
- ⏳ M12 (planejado)

---

## 🚀 Próximos Passos

1. ✅ Testar módulo Barnabé em produção
2. ⏳ Criar testes automatizados
3. ⏳ Documentar APIs de cada módulo
4. ⏳ Implementar G12
5. ⏳ Criar sistema de billing por módulo
