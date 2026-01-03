/// <reference path="./@types/express/index.d.ts" />
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';

console.log('✅ Imports básicos carregados');

// 🎛️ Sistema de Módulos
import { loadModules, getModulesCapabilities } from './modules';

// Swagger config
const swaggerSpec = require('./docs/swaggerConfig');
console.log('✅ Swagger config carregado');

const app = express();
console.log('✅ App Express criado');

// Rotas essenciais (sem módulos)
import authRoutes from './routes/auth.routes';
import passwordRoutes from './routes/password.routes';
import tokenRecuperacaoSenhaRoutes from './routes/tokenRecuperacaoSenha.routes';
import cadastroInicialRoutes from './routes/cadastroInicial.routes';
import devUserRoutes from './routes/devuser.routes';
import churchModulesRoutes from './routes/churchModules.routes';
import * as usuarioController from './controllers/usuario.controller';
import asyncHandler from 'express-async-handler';
console.log('✅ Rotas essenciais carregadas');

// 🔗 Integração Aletheia
import aletheiaIntegrationRoutes from './routes/aletheiaIntegration.routes';
import webhooksRoutes from './routes/webhooks.routes';
import limitsRoutes from './routes/limits';
console.log('✅ Rotas de integração carregadas');

// Middlewares globais
console.log('⚙️ Configurando middlewares...');
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(helmet());
app.use(cors());

// Adiciona CORS apenas para o frontend local
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
console.log('✅ Middlewares configurados');

// Documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rota de cadastro inicial (sem autenticação)
app.use('/api', cadastroInicialRoutes);

// 🎛️ CARREGAMENTO DE MÓDULOS (Core + Opcionais)
console.log('🎛️ Carregando sistema de módulos...');
const loadedModules = loadModules(app);
console.log(`✅ ${loadedModules.length} módulo(s) ativo(s):`, loadedModules.map(m => m.name).join(', '));

// 📋 Endpoint de Capacidades (para frontend detectar módulos)
app.get('/api/capabilities', async (req: Request, res: Response) => {
  try {
    const churchId = req.query.church_id as string | undefined;
    
    if (!churchId) {
      // Modo desenvolvimento: usa env vars
      return res.json({
        hub_version: '2.0.0',
        modules: await getModulesCapabilities(),
        timestamp: new Date().toISOString(),
        mode: 'development'
      });
    }

    // Produção: busca módulos da igreja
    const modules = await getModulesCapabilities(churchId);
    
    res.json({
      hub_version: '2.0.0',
      church_id: churchId,
      modules,
      timestamp: new Date().toISOString(),
      mode: 'production'
    });
  } catch (error) {
    console.error('❌ Erro ao buscar capabilities:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar módulos',
      hub_version: '2.0.0',
      modules: await getModulesCapabilities(), // Fallback para Core
      timestamp: new Date().toISOString()
    });
  }
});

// Rota alternativa de login de usuário
app.post('/api/usuarios/login', asyncHandler(usuarioController.login));

// Rotas de autenticação
app.use('/api/auth', authRoutes); // Inclui /api/auth/login, /api/auth/logout, etc
app.use('/api/password', passwordRoutes);
app.use('/api/tokens-recuperacao-senha', tokenRecuperacaoSenhaRoutes);

// Rotas de super admin/dev
app.use('/api', devUserRoutes);

// 🎛️ Rotas de gerenciamento de módulos
app.use('/api/churches', churchModulesRoutes);

// 🔗 Integração Aletheia
app.use('/api/aletheia', aletheiaIntegrationRoutes);
app.use('/webhooks', webhooksRoutes);

// 📊 Rotas de Limites e Quotas
app.use('/api/hub', limitsRoutes);

// Rotas para arquivos estáticos
app.use('/uploads', express.static('uploads'));

// Rota base de status
app.get('/', (req: Request, res: Response) => {
  res.send('API Eklesia Konecta rodando');
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Cron para backup agendado - Comentado temporariamente
// FIXME: Descomentar após configurar path correto do script de backup
/*
const cron = require('node-cron');
const { exec } = require('child_process');
const path = require('path');

try {
  cron.schedule('0 2 * * *', () => {
    const scriptPath = path.join(__dirname, '..', '..', 'scripts', 'backupDatabase.js');
    exec(`node "${scriptPath}"`, (error: import('child_process').ExecException | null, stdout: string, stderr: string) => {
      if (error) {
        console.error('Erro no backup agendado:', error);
      } else {
        console.log('Backup agendado executado:', stdout);
      }
    });
  });
  console.log('✅ Cron de backup agendado configurado');
} catch (error) {
  console.error('⚠️ Erro ao configurar cron de backup:', error);
}
*/

// Error handling middleware - DEVE SER O ÚLTIMO
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('❌ Erro capturado:', err);
  console.error('Stack:', err.stack);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

console.log('✅ Error handlers configurados');

export default app;