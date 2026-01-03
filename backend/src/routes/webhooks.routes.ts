/**
 * Webhooks Routes para Hub
 */
import express from 'express';
import * as webhooksController from '../controllers/webhooks.controller';

const router = express.Router();

// Receber webhooks do Aletheia
router.post('/aletheia', webhooksController.receiveAletheiaWebhook);

export default router;
