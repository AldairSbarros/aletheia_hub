# 🔧 Plano de Correção Prática - Eklesia Hub

## 🎯 Objetivo
Fazer o Hub funcionar corretamente com login funcional em **5 dias úteis**.

---

## 📅 Cronograma

### Dia 1: Autenticação Unificada
- **Manhã**: Criar middleware único
- **Tarde**: Atualizar rotas principais
- **Entrega**: Login funcionando

### Dia 2: Schema Automático
- **Manhã**: Corrigir cadastro inicial
- **Tarde**: Incluir schema no JWT
- **Entrega**: Cadastro + Login sem header schema

### Dia 3: Validações e Segurança
- **Manhã**: Implementar Zod validators
- **Tarde**: Error handling padronizado
- **Entrega**: API robusta

### Dia 4: Testes
- **Dia completo**: Criar testes de autenticação
- **Entrega**: Cobertura 80%+

### Dia 5: Frontend de Teste
- **Manhã**: Página de login simples
- **Tarde**: Dashboard básico
- **Entrega**: Fluxo completo funcionando

---

## 🛠️ Implementação

### Passo 1: Criar Middleware Único de Autenticação

**Arquivo**: `src/middleware/authenticate.ts` (novo)

```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'segredo';

export interface UserPayload {
  id: number;
  type: 'devuser' | 'church' | 'usuario';
  perfil: string;
  schema: string;
  congregacaoId?: number;
  email?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
      schema?: string;
    }
  }
}

/**
 * Middleware de autenticação
 * Extrai e valida JWT do header Authorization
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ 
      error: 'Token não fornecido',
      message: 'Envie o token no formato: Authorization: Bearer <token>' 
    });
    return;
  }

  const token = authHeader.substring(7); // Remove "Bearer "
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload;
    
    // Adiciona dados do usuário na requisição
    req.user = decoded;
    req.schema = decoded.schema;
    
    next();
  } catch (err: any) {
    if (err.name === 'TokenExpiredError') {
      res.status(401).json({ error: 'Token expirado', message: 'Faça login novamente' });
    } else {
      res.status(401).json({ error: 'Token inválido', message: err.message });
    }
    return;
  }
}

/**
 * Middleware de autorização por perfil
 * Uso: authorize('ADMIN', 'Dirigente')
 */
export function authorize(...allowedProfiles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Usuário não autenticado' });
      return;
    }
    
    if (allowedProfiles.length === 0) {
      // Sem restrição de perfil
      next();
      return;
    }
    
    // SuperUser tem acesso a tudo
    if (req.user.type === 'devuser') {
      next();
      return;
    }
    
    if (!allowedProfiles.includes(req.user.perfil)) {
      res.status(403).json({ 
        error: 'Acesso negado',
        message: `Esta ação requer um dos perfis: ${allowedProfiles.join(', ')}`,
        yourProfile: req.user.perfil
      });
      return;
    }
    
    next();
  };
}

/**
 * Middleware para extrair schema da requisição
 * Prioridade: JWT > Header > Query Param
 */
export function extractSchema(req: Request, res: Response, next: NextFunction): void {
  // 1. Tenta pegar do JWT (prioridade)
  if (req.user?.schema) {
    req.schema = req.user.schema;
    next();
    return;
  }
  
  // 2. Tenta pegar do header
  const headerSchema = req.headers['x-schema'] as string;
  if (headerSchema) {
    req.schema = headerSchema;
    next();
    return;
  }
  
  // 3. Tenta pegar do query param
  const querySchema = req.query.schema as string;
  if (querySchema) {
    req.schema = querySchema;
    next();
    return;
  }
  
  // 4. Nenhum schema encontrado
  res.status(400).json({ 
    error: 'Schema não informado',
    message: 'Faça login novamente ou envie o header X-Schema'
  });
}

/**
 * Middleware para validar que schema existe
 */
export function validateSchema(req: Request, res: Response, next: NextFunction): void {
  if (!req.schema || req.schema === 'public') {
    next();
    return;
  }
  
  // Valida formato do schema
  const schemaRegex = /^igreja_[a-z0-9_]+_\d+$/;
  if (!schemaRegex.test(req.schema)) {
    res.status(400).json({ 
      error: 'Schema inválido',
      message: `Schema "${req.schema}" não corresponde ao formato esperado`
    });
    return;
  }
  
  next();
}

/**
 * Middleware combinado: autenticar + extrair schema + validar
 */
export function authenticateWithSchema(req: Request, res: Response, next: NextFunction): void {
  authenticate(req, res, (err) => {
    if (err) return next(err);
    extractSchema(req, res, (err) => {
      if (err) return next(err);
      validateSchema(req, res, next);
    });
  });
}
```

---

### Passo 2: Corrigir Controller de Autenticação

**Arquivo**: `src/controllers/auth.controller.ts` (substituir)

```typescript
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { getPrisma } from '../utils/prismaDynamic';

const prismaPublic = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'segredo';

interface LoginRequest {
  email: string;
  senha: string;
}

interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
  perfil: string;
  congregacaoId?: number;
}

/**
 * Login unificado: DevUser, Church ou Usuario
 */
export async function login(req: Request, res: Response) {
  try {
    const { email, senha }: LoginRequest = req.body;
    
    if (!email || !senha) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios faltando',
        required: ['email', 'senha']
      });
    }

    // 1. Tentar como DevUser (superusuário global)
    const devUser = await prismaPublic.devUser.findUnique({ 
      where: { email } 
    });
    
    if (devUser && await bcrypt.compare(senha, devUser.senha)) {
      const token = jwt.sign({
        id: devUser.id,
        type: 'devuser',
        perfil: devUser.perfil,
        schema: 'public',
        email: devUser.email,
      }, JWT_SECRET, { expiresIn: '7d' });
      
      return res.json({
        token,
        user: {
          id: devUser.id,
          nome: devUser.nome,
          email: devUser.email,
          type: 'devuser',
          perfil: devUser.perfil,
        }
      });
    }

    // 2. Tentar como Church (admin da igreja)
    const church = await prismaPublic.church.findFirst({
      where: { email }
    });
    
    if (church && await bcrypt.compare(senha, church.password)) {
      const token = jwt.sign({
        id: church.id,
        type: 'church',
        perfil: 'ADMIN',
        schema: church.schema,
        email: church.email,
      }, JWT_SECRET, { expiresIn: '7d' });
      
      return res.json({
        token,
        user: {
          id: church.id,
          nome: church.nome,
          email: church.email,
          type: 'church',
          perfil: 'ADMIN',
          schema: church.schema,
        }
      });
    }

    // 3. Buscar em todos os schemas de igrejas (Usuario)
    const churches = await prismaPublic.church.findMany({
      where: { status: 'ativa' },
      select: { schema: true, id: true }
    });
    
    for (const church of churches) {
      try {
        const prismaChurch = getPrisma(church.schema);
        const usuario = await prismaChurch.usuario.findFirst({
          where: { email },
          include: { Congregacao: true }
        });
        
        if (usuario && await bcrypt.compare(senha, usuario.senha)) {
          const token = jwt.sign({
            id: usuario.id,
            type: 'usuario',
            perfil: usuario.perfil,
            schema: church.schema,
            congregacaoId: usuario.congregacaoId,
            email: usuario.email,
          }, JWT_SECRET, { expiresIn: '7d' });
          
          return res.json({
            token,
            user: {
              id: usuario.id,
              nome: usuario.nome,
              email: usuario.email,
              type: 'usuario',
              perfil: usuario.perfil,
              schema: church.schema,
              congregacao: usuario.Congregacao?.nome,
            }
          });
        }
      } catch (err) {
        console.error(`Erro ao buscar em schema ${church.schema}:`, err);
        continue;
      }
    }

    // 4. Nenhum usuário encontrado
    return res.status(401).json({ 
      error: 'Credenciais inválidas',
      message: 'Email ou senha incorretos'
    });

  } catch (error: any) {
    console.error('Erro no login:', error);
    return res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Registro de novo usuário (dentro de uma igreja)
 */
export async function register(req: Request, res: Response) {
  try {
    // Schema pode vir do JWT (após login como Church) ou do header
    const schema = req.schema || req.headers['x-schema'] as string;
    
    if (!schema || schema === 'public') {
      return res.status(400).json({ 
        error: 'Schema da igreja não informado',
        message: 'Faça login como administrador da igreja primeiro'
      });
    }

    const { nome, email, senha, perfil, congregacaoId }: RegisterRequest = req.body;
    
    if (!nome || !email || !senha || !perfil) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios faltando',
        required: ['nome', 'email', 'senha', 'perfil']
      });
    }

    const prismaChurch = getPrisma(schema);
    
    // Verifica se email já existe
    const emailExists = await prismaChurch.usuario.findUnique({
      where: { email }
    });
    
    if (emailExists) {
      return res.status(400).json({ 
        error: 'Email já cadastrado',
        message: 'Este email já está em uso'
      });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(senha, 10);

    // Cria usuário
    const usuario = await prismaChurch.usuario.create({
      data: {
        nome,
        email,
        senha: hashedPassword,
        perfil: perfil as any,
        congregacaoId,
      },
      include: {
        Congregacao: true
      }
    });

    res.status(201).json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
      congregacao: usuario.Congregacao?.nome,
    });

  } catch (error: any) {
    console.error('Erro no registro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Verificar se token é válido
 */
export async function verificarToken(req: Request, res: Response) {
  // Se chegou aqui, o middleware authenticate já validou o token
  res.json({
    valid: true,
    user: req.user
  });
}

/**
 * Logout (blacklist de token - opcional)
 */
export async function logout(req: Request, res: Response) {
  // Por enquanto, apenas retorna sucesso
  // Em produção, adicionar token a uma blacklist no Redis
  res.json({ message: 'Logout realizado com sucesso' });
}
```

---

### Passo 3: Atualizar Rotas

**Arquivo**: `src/routes/auth.routes.ts` (substituir)

```typescript
import { Router } from 'express';
import { login, register, verificarToken, logout } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login unificado (DevUser, Church ou Usuario)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: "admin@igreja.com"
 *               senha:
 *                 type: string
 *                 example: "senha123"
 *     responses:
 *       200:
 *         description: Login bem-sucedido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *       401:
 *         description: Credenciais inválidas
 */
router.post('/login', login);

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registrar novo usuário (requer autenticação)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               email:
 *                 type: string
 *               senha:
 *                 type: string
 *               perfil:
 *                 type: string
 *                 enum: [ADMIN, Dirigente, Tesoureiro, Secretario, Pastor]
 *               congregacaoId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 */
router.post('/register', authenticate, register);

/**
 * @swagger
 * /auth/verify:
 *   get:
 *     summary: Verificar se token é válido
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token válido
 *       401:
 *         description: Token inválido
 */
router.get('/verify', authenticate, verificarToken);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout (invalidar token)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout realizado
 */
router.post('/logout', authenticate, logout);

export default router;
```

---

### Passo 4: Atualizar Rotas Existentes

**Exemplo**: `src/routes/member.routes.ts`

```typescript
import { Router } from 'express';
import * as memberController from '../controllers/member.controller';
import { authenticateWithSchema, authorize } from '../middleware/authenticate';

const router = Router();

// Todas as rotas agora usam o middleware unificado
router.get('/', 
  authenticateWithSchema, 
  memberController.list
);

router.post('/', 
  authenticateWithSchema,
  authorize('ADMIN', 'Dirigente', 'Secretario'),
  memberController.create
);

router.put('/:id', 
  authenticateWithSchema,
  authorize('ADMIN', 'Dirigente', 'Secretario'),
  memberController.update
);

router.delete('/:id', 
  authenticateWithSchema,
  authorize('ADMIN', 'Dirigente'),
  memberController.remove
);

export default router;
```

---

### Passo 5: Atualizar Controllers

**Exemplo**: `src/controllers/member.controller.ts`

```typescript
import { Request, Response } from 'express';
import { getPrisma } from '../utils/prismaDynamic';

export async function list(req: Request, res: Response) {
  try {
    // Schema já vem de req.schema (extraído pelo middleware)
    const prisma = getPrisma(req.schema!);
    
    const members = await prisma.member.findMany({
      include: {
        Congregacao: true,
        celula: true
      }
    });
    
    res.json(members);
  } catch (error: any) {
    console.error('Erro ao listar membros:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

export async function create(req: Request, res: Response) {
  try {
    const prisma = getPrisma(req.schema!);
    
    const member = await prisma.member.create({
      data: req.body,
      include: {
        Congregacao: true
      }
    });
    
    res.status(201).json(member);
  } catch (error: any) {
    console.error('Erro ao criar membro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

// ... outros métodos
```

---

### Passo 6: Remover Middlewares Antigos

```bash
# Deletar arquivos antigos
rm src/middleware/autenticarJWT.ts
rm src/middleware/auth.ts
rm src/middleware/autorizarRoles.ts
```

---

### Passo 7: Atualizar app.ts

**Arquivo**: `src/app.ts`

```typescript
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';

// Importar middlewares novos
import { authenticate } from './middleware/authenticate';

// Importar rotas
import authRoutes from './routes/auth.routes';
import churchRoutes from './routes/church.routes';
import memberRoutes from './routes/member.routes';
// ... outras rotas

const app = express();

// Middlewares globais
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(rateLimit({ 
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // limite de 100 requisições
}));

// Documentação
const swaggerSpec = require('./docs/swaggerConfig');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas públicas (sem autenticação)
app.use('/api/auth', authRoutes);
app.use('/api/cadastro-inicial', require('./routes/cadastroInicial.routes').default);

// Rotas protegidas (com autenticação)
app.use('/api/churches', authenticate, churchRoutes);
app.use('/api/members', memberRoutes); // Autenticação no próprio router
app.use('/api/congregacoes', authenticate, require('./routes/congregacao.routes').default);
// ... outras rotas

// Arquivos estáticos
app.use('/uploads', express.static('uploads'));

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '2.0.0'
  });
});

// Rota base
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Eklesia Konecta',
    docs: '/api-docs',
    health: '/health'
  });
});

// Error handler global
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Erro não tratado:', err);
  res.status(err.status || 500).json({
    error: 'Erro interno do servidor',
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

export default app;
```

---

### Passo 8: Criar Teste de Autenticação

**Arquivo**: `src/tests/auth.test.ts` (novo)

```typescript
import request from 'supertest';
import app from '../app';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

describe('Authentication Tests', () => {
  beforeAll(async () => {
    // Limpar e preparar dados de teste
    await prisma.devUser.deleteMany();
    await prisma.church.deleteMany();
    
    // Criar DevUser de teste
    await prisma.devUser.create({
      data: {
        nome: 'Admin Teste',
        email: 'admin@test.com',
        senha: await bcrypt.hash('admin123', 10),
        perfil: 'admin'
      }
    });
    
    // Criar Church de teste
    await prisma.church.create({
      data: {
        nome: 'Igreja Teste',
        email: 'igreja@test.com',
        password: await bcrypt.hash('igreja123', 10),
        schema: 'igreja_teste_123'
      }
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/auth/login', () => {
    it('deve fazer login como DevUser', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@test.com',
          senha: 'admin123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.type).toBe('devuser');
      expect(response.body.user.perfil).toBe('admin');
    });

    it('deve fazer login como Church', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'igreja@test.com',
          senha: 'igreja123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.type).toBe('church');
      expect(response.body.user.schema).toBe('igreja_teste_123');
    });

    it('deve rejeitar credenciais inválidas', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'naoexiste@test.com',
          senha: 'senhaerrada'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('deve rejeitar requisição sem campos obrigatórios', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@test.com'
          // faltando senha
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/auth/verify', () => {
    let token: string;

    beforeAll(async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@test.com',
          senha: 'admin123'
        });
      token = response.body.token;
    });

    it('deve verificar token válido', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.valid).toBe(true);
      expect(response.body.user).toHaveProperty('id');
    });

    it('deve rejeitar token inválido', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', 'Bearer tokeninvalido');

      expect(response.status).toBe(401);
    });

    it('deve rejeitar requisição sem token', async () => {
      const response = await request(app)
        .get('/api/auth/verify');

      expect(response.status).toBe(401);
    });
  });
});
```

---

## ✅ Checklist de Implementação

### Arquivos a Criar
- [ ] `src/middleware/authenticate.ts`
- [ ] `src/tests/auth.test.ts`

### Arquivos a Substituir
- [ ] `src/controllers/auth.controller.ts`
- [ ] `src/routes/auth.routes.ts`
- [ ] `src/app.ts`

### Arquivos a Atualizar (todos os routers)
- [ ] `src/routes/member.routes.ts`
- [ ] `src/routes/congregacao.routes.ts`
- [ ] `src/routes/offering.routes.ts`
- [ ] `src/routes/celula.routes.ts`
- [ ] ... (todos os outros)

### Arquivos a Deletar
- [ ] `src/middleware/autenticarJWT.ts`
- [ ] `src/middleware/auth.ts`
- [ ] `src/middleware/autorizarRoles.ts`

---

## 🧪 Testando

```bash
# 1. Instalar dependências
npm install

# 2. Rodar testes
npm test

# 3. Iniciar servidor
npm run dev

# 4. Testar login (com curl ou Postman)
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","senha":"admin123"}'

# 5. Testar endpoint protegido
curl -X GET http://localhost:3001/api/members \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 📝 Próximos Passos

Após implementar estas correções:

1. **Frontend de Teste**: Criar página simples de login
2. **Validações Zod**: Adicionar validação de dados
3. **Error Handling**: Padronizar respostas de erro
4. **Logs**: Implementar Winston/Pino
5. **Deploy**: Configurar para produção

---

## 💡 Dicas

- Use Postman para testar cada endpoint
- Verifique logs do servidor para debug
- Guarde o token JWT em localStorage no frontend
- Envie token no formato: `Authorization: Bearer <token>`

---

**Última atualização**: 1 de janeiro de 2026  
**Status**: Pronto para implementação
