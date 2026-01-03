/**
 * 🎛️ Church Modules Routes
 */

import express from 'express';
import * as churchModulesController from '../controllers/churchModules.controller';
import asyncHandler from 'express-async-handler';

const router = express.Router();

// GET /api/churches/:churchId/modules - Buscar configuração
router.get(
  '/:churchId/modules',
  asyncHandler(churchModulesController.getChurchModules)
);

// PUT /api/churches/:churchId/modules - Atualizar configuração
router.put(
  '/:churchId/modules',
  asyncHandler(churchModulesController.updateChurchModules)
);

export default router;
