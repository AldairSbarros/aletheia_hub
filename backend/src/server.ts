import dotenv from 'dotenv';
dotenv.config();

import app from './app';

const PORT = process.env.PORT || 3001;

// Captura de erros não tratados ANTES de iniciar o servidor
process.on('uncaughtException', (err) => {
  console.error('❌ EXCEÇÃO NÃO CAPTURADA:', err);
  console.error('Stack:', err.stack);
  // NÃO exit - deixa continuar para debug
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ PROMISE REJEITADA:', reason);
  console.error('Promise:', promise);
  // NÃO exit - deixa continuar para debug
});

const server = app.listen(PORT, () => {
  console.log(`Servidor do AletheIA Hub rodando na porta ${PORT}`);
  console.log(`Documentação AletheIA Hub Swagger disponível em http://localhost:${PORT}/api-docs`);
  console.log(`✅ Servidor pronto para receber requisições`);
}).on('error', (err: Error) => {
  console.error('❌ Erro ao iniciar servidor AletheIA Hub:', err);
  process.exit(1);
});