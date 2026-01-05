/**
 * Sermon Upload Controller
 * Gerencia upload de arquivos (áudio, vídeo, documentos) para sermões
 */

import { Request, Response } from 'express';
import multer from 'multer';
import { SermonStorageService } from '../services/sermon-storage.service';
import * as sermaoService from '../services/sermao.service';

// Configurar multer para upload em memória
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'audio/m4a',
      'video/mp4',
      'video/avi',
      'video/quicktime',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Tipo de arquivo não permitido: ${file.mimetype}`));
    }
  }
});

export const uploadMiddleware = upload.single('file');

/**
 * Upload de áudio para sermão
 */
export const uploadAudio = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const { sermonId } = req.params;
    const churchId = req.headers['church-id'] as string;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado.' });
    }
    
    if (!churchId) {
      return res.status(400).json({ error: 'Church ID não informado.' });
    }
    
    // Upload do arquivo
    const result = await SermonStorageService.uploadAudio({
      churchId,
      fileName: req.file.originalname,
      fileBuffer: req.file.buffer,
      contentType: req.file.mimetype,
      isPublic: true
    });
    
    // Atualizar sermão com URL do áudio
    const updatedSermao = await sermaoService.updateSermao(schema, Number(sermonId), {
      audioUrl: result.url
    });
    
    res.json({
      message: 'Áudio enviado com sucesso',
      url: result.url,
      size: result.size,
      contentType: result.contentType,
      sermao: updatedSermao
    });
    
  } catch (error: any) {
    console.error('Erro ao fazer upload de áudio:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Upload de vídeo para sermão
 */
export const uploadVideo = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const { sermonId } = req.params;
    const churchId = req.headers['church-id'] as string;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado.' });
    }
    
    if (!churchId) {
      return res.status(400).json({ error: 'Church ID não informado.' });
    }
    
    const result = await SermonStorageService.uploadVideo({
      churchId,
      fileName: req.file.originalname,
      fileBuffer: req.file.buffer,
      contentType: req.file.mimetype,
      isPublic: true
    });
    
    const updatedSermao = await sermaoService.updateSermao(schema, Number(sermonId), {
      videoUrl: result.url
    });
    
    res.json({
      message: 'Vídeo enviado com sucesso',
      url: result.url,
      size: result.size,
      contentType: result.contentType,
      sermao: updatedSermao
    });
    
  } catch (error: any) {
    console.error('Erro ao fazer upload de vídeo:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Upload de documento para sermão
 */
export const uploadDocument = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const { sermonId } = req.params;
    const churchId = req.headers['church-id'] as string;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado.' });
    }
    
    if (!churchId) {
      return res.status(400).json({ error: 'Church ID não informado.' });
    }
    
    const result = await SermonStorageService.uploadDocument({
      churchId,
      fileName: req.file.originalname,
      fileBuffer: req.file.buffer,
      contentType: req.file.mimetype,
      isPublic: true
    });
    
    const updatedSermao = await sermaoService.updateSermao(schema, Number(sermonId), {
      documentUrl: result.url
    });
    
    res.json({
      message: 'Documento enviado com sucesso',
      url: result.url,
      size: result.size,
      contentType: result.contentType,
      sermao: updatedSermao
    });
    
  } catch (error: any) {
    console.error('Erro ao fazer upload de documento:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Deletar arquivo de sermão
 */
export const deleteFile = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const { sermonId } = req.params;
    const { fileType } = req.body; // 'audio', 'video', 'document'
    
    // Buscar sermão atual
    const sermao = await sermaoService.getSermao(schema, Number(sermonId));
    if (!sermao) {
      return res.status(404).json({ error: 'Sermão não encontrado.' });
    }
    
    let filePath: string | null = null;
    let updateData: any = {};
    
    switch (fileType) {
      case 'audio':
        filePath = sermao.audioUrl;
        updateData.audioUrl = null;
        break;
      case 'video':
        filePath = sermao.videoUrl;
        updateData.videoUrl = null;
        break;
      case 'document':
        filePath = sermao.documentUrl;
        updateData.documentUrl = null;
        break;
      default:
        return res.status(400).json({ error: 'Tipo de arquivo inválido.' });
    }
    
    if (!filePath) {
      return res.status(404).json({ error: 'Arquivo não encontrado no sermão.' });
    }
    
    // Extrair path do storage da URL
    const url = new URL(filePath);
    const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/sermons\/(.+)/);
    if (!pathMatch) {
      return res.status(400).json({ error: 'URL de arquivo inválida.' });
    }
    
    const storagePath = pathMatch[1];
    
    // Deletar do storage
    await SermonStorageService.deleteFile(storagePath);
    
    // Atualizar sermão
    await sermaoService.updateSermao(schema, Number(sermonId), updateData);
    
    res.json({ message: 'Arquivo deletado com sucesso' });
    
  } catch (error: any) {
    console.error('Erro ao deletar arquivo:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obter informações de storage
 */
export const getStorageInfo = async (req: Request, res: Response) => {
  try {
    const churchId = req.headers['church-id'] as string;
    
    if (!churchId) {
      return res.status(400).json({ error: 'Church ID não informado.' });
    }
    
    const info = await SermonStorageService.getStorageInfo(churchId);
    
    res.json(info);
    
  } catch (error: any) {
    console.error('Erro ao obter informações de storage:', error);
    res.status(500).json({ error: error.message });
  }
};
