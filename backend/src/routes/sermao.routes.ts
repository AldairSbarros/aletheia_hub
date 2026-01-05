import { Router, Request, Response, NextFunction } from 'express';
import * as sermaoController from '../controllers/sermao.controller';
import * as uploadController from '../controllers/sermon-upload.controller';

const router = Router();

/**
 * @swagger
 * /sermao:
 *   post:
 *     summary: Cria um novo sermão
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Sermão criado com sucesso
 */
router.post('/', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.create(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao:
 *   get:
 *     summary: Lista todos os sermões
 *     responses:
 *       200:
 *         description: Lista de sermões retornada com sucesso
 */
router.get('/', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.list(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/search:
 *   get:
 *     summary: Busca avançada de sermões
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *       - in: query
 *         name: categoriaId
 *         schema:
 *           type: number
 *       - in: query
 *         name: pregador
 *         schema:
 *           type: string
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *       - in: query
 *         name: publicoOnly
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Resultados da busca
 */
router.get('/search', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.search(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/popular:
 *   get:
 *     summary: Sermões mais populares
 *     responses:
 *       200:
 *         description: Lista de sermões populares
 */
router.get('/popular', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.getMostPopular(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/stats:
 *   get:
 *     summary: Estatísticas de sermões
 *     responses:
 *       200:
 *         description: Estatísticas retornadas
 */
router.get('/stats', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.getStats(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/slug/{slug}:
 *   get:
 *     summary: Busca sermão por slug público
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sermão encontrado
 */
router.get('/slug/:slug', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.getBySlug(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{id}:
 *   get:
 *     summary: Busca um sermão por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sermão encontrado com sucesso
 */
router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.get(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{id}/related:
 *   get:
 *     summary: Sermões relacionados
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Sermões relacionados
 */
router.get('/:id/related', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.getRelated(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{id}:
 *   put:
 *     summary: Atualiza um sermão
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Sermão atualizado com sucesso
 */
router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.update(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{id}:
 *   delete:
 *     summary: Remove um sermão
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Sermão removido com sucesso
 */
router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(sermaoController.remove(req, res)).catch(next);
});

// ============================================================================
// ROTAS DE UPLOAD
// ============================================================================

/**
 * @swagger
 * /sermao/{sermonId}/upload/audio:
 *   post:
 *     summary: Upload de áudio para sermão
 *     parameters:
 *       - in: path
 *         name: sermonId
 *         required: true
 *         schema:
 *           type: number
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Áudio enviado com sucesso
 */
router.post('/:sermonId/upload/audio', uploadController.uploadMiddleware, (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(uploadController.uploadAudio(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{sermonId}/upload/video:
 *   post:
 *     summary: Upload de vídeo para sermão
 *     responses:
 *       200:
 *         description: Vídeo enviado com sucesso
 */
router.post('/:sermonId/upload/video', uploadController.uploadMiddleware, (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(uploadController.uploadVideo(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{sermonId}/upload/document:
 *   post:
 *     summary: Upload de documento para sermão
 *     responses:
 *       200:
 *         description: Documento enviado com sucesso
 */
router.post('/:sermonId/upload/document', uploadController.uploadMiddleware, (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(uploadController.uploadDocument(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/{sermonId}/file:
 *   delete:
 *     summary: Deleta arquivo de sermão
 *     responses:
 *       200:
 *         description: Arquivo deletado
 */
router.delete('/:sermonId/file', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(uploadController.deleteFile(req, res)).catch(next);
});

/**
 * @swagger
 * /sermao/storage/info:
 *   get:
 *     summary: Informações de storage
 *     responses:
 *       200:
 *         description: Informações retornadas
 */
router.get('/storage/info', (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(uploadController.getStorageInfo(req, res)).catch(next);
});

export default router;