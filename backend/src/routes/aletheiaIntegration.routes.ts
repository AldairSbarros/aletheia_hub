/**
 * Aletheia Integration Routes
 * Rotas para integração Hub <-> Aletheia
 */
import express from 'express';
import * as aletheiaController from '../controllers/aletheiaIntegration.controller';
import { authenticate } from '../middleware/authSupabase';

const router = express.Router();

// Health check do Aletheia
router.get('/health', aletheiaController.checkAletheiaHealth);

// Quotas e planos
router.get('/quotas', authenticate, aletheiaController.getUserQuotas);

// Geração de conteúdo
router.post('/generate/sermon', authenticate, aletheiaController.generateSermon);
router.post('/generate/cell-study', authenticate, aletheiaController.generateCellStudy);
router.post('/generate/message', authenticate, aletheiaController.generatePersonalizedMessage);

// Análise financeira com IA
router.get('/analyze/finances', authenticate, aletheiaController.analyzeFinances);

export default router;
