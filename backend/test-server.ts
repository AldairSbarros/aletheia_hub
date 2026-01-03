import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = 3002;

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'minimal server' });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor mínimo rodando na porta ${PORT}`);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Exceção:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Promise rejeitada:', reason);
});
