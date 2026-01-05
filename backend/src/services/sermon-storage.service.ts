/**
 * Sermon Storage Service
 * Gerencia upload e armazenamento de arquivos (áudio, vídeo, documentos) no Supabase Storage
 */

import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

// Bucket padrão para sermões
const SERMON_BUCKET = 'sermons';

interface UploadOptions {
  churchId: string;
  fileName: string;
  fileBuffer: Buffer;
  contentType: string;
  isPublic?: boolean;
}

interface UploadResult {
  url: string;
  path: string;
  size: number;
  contentType: string;
}

export class SermonStorageService {
  
  /**
   * Inicializa o bucket de sermões (criar se não existir)
   */
  static async initializeBucket(): Promise<void> {
    try {
      const { data: buckets } = await supabase.storage.listBuckets();
      
      const bucketExists = buckets?.some(b => b.name === SERMON_BUCKET);
      
      if (!bucketExists) {
        await supabase.storage.createBucket(SERMON_BUCKET, {
          public: true,
          fileSizeLimit: 104857600, // 100MB
          allowedMimeTypes: [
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
          ]
        });
        
        console.log('✅ Bucket "sermons" criado com sucesso');
      }
    } catch (error) {
      console.error('❌ Erro ao inicializar bucket:', error);
      throw error;
    }
  }
  
  /**
   * Upload de arquivo de áudio
   */
  static async uploadAudio(options: UploadOptions): Promise<UploadResult> {
    const { churchId, fileName, fileBuffer, contentType, isPublic = true } = options;
    
    // Validar tipo de arquivo
    const allowedAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a'];
    if (!allowedAudioTypes.includes(contentType)) {
      throw new Error(`Tipo de arquivo não suportado: ${contentType}. Apenas áudio é permitido.`);
    }
    
    // Validar tamanho (100MB)
    if (fileBuffer.length > 100 * 1024 * 1024) {
      throw new Error('Arquivo de áudio muito grande. Máximo: 100MB');
    }
    
    return this.uploadFile({
      churchId,
      fileName,
      fileBuffer,
      contentType,
      isPublic,
      folder: 'audio'
    });
  }
  
  /**
   * Upload de arquivo de vídeo
   */
  static async uploadVideo(options: UploadOptions): Promise<UploadResult> {
    const { churchId, fileName, fileBuffer, contentType, isPublic = true } = options;
    
    const allowedVideoTypes = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-msvideo'];
    if (!allowedVideoTypes.includes(contentType)) {
      throw new Error(`Tipo de arquivo não suportado: ${contentType}. Apenas vídeo é permitido.`);
    }
    
    // Validar tamanho (500MB para vídeo)
    if (fileBuffer.length > 500 * 1024 * 1024) {
      throw new Error('Arquivo de vídeo muito grande. Máximo: 500MB');
    }
    
    return this.uploadFile({
      churchId,
      fileName,
      fileBuffer,
      contentType,
      isPublic,
      folder: 'video'
    });
  }
  
  /**
   * Upload de documento (PDF, DOCX)
   */
  static async uploadDocument(options: UploadOptions): Promise<UploadResult> {
    const { churchId, fileName, fileBuffer, contentType, isPublic = true } = options;
    
    const allowedDocTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (!allowedDocTypes.includes(contentType)) {
      throw new Error(`Tipo de documento não suportado: ${contentType}`);
    }
    
    // Validar tamanho (50MB)
    if (fileBuffer.length > 50 * 1024 * 1024) {
      throw new Error('Documento muito grande. Máximo: 50MB');
    }
    
    return this.uploadFile({
      churchId,
      fileName,
      fileBuffer,
      contentType,
      isPublic,
      folder: 'documents'
    });
  }
  
  /**
   * Upload genérico de arquivo
   */
  private static async uploadFile(options: UploadOptions & { folder: string }): Promise<UploadResult> {
    const { churchId, fileName, fileBuffer, contentType, isPublic, folder } = options;
    
    try {
      // Gerar nome único para o arquivo
      const fileId = uuidv4();
      const fileExtension = path.extname(fileName);
      const cleanFileName = path.basename(fileName, fileExtension)
        .replace(/[^a-zA-Z0-9-_]/g, '_')
        .substring(0, 50);
      
      const uniqueFileName = `${cleanFileName}_${fileId}${fileExtension}`;
      
      // Caminho no storage: church_id/folder/file
      const filePath = `${churchId}/${folder}/${uniqueFileName}`;
      
      // Upload para Supabase Storage
      const { data, error } = await supabase.storage
        .from(SERMON_BUCKET)
        .upload(filePath, fileBuffer, {
          contentType,
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) {
        console.error('Erro no upload:', error);
        throw new Error(`Falha no upload: ${error.message}`);
      }
      
      // Obter URL pública
      let publicUrl: string;
      if (isPublic) {
        const { data: urlData } = supabase.storage
          .from(SERMON_BUCKET)
          .getPublicUrl(filePath);
        
        publicUrl = urlData.publicUrl;
      } else {
        // URL assinada (24 horas)
        const { data: signedUrlData, error: signedError } = await supabase.storage
          .from(SERMON_BUCKET)
          .createSignedUrl(filePath, 86400); // 24h
        
        if (signedError) {
          throw new Error(`Erro ao gerar URL assinada: ${signedError.message}`);
        }
        
        publicUrl = signedUrlData.signedUrl;
      }
      
      return {
        url: publicUrl,
        path: filePath,
        size: fileBuffer.length,
        contentType
      };
      
    } catch (error: any) {
      console.error('❌ Erro no upload:', error);
      throw new Error(`Falha no upload do arquivo: ${error.message}`);
    }
  }
  
  /**
   * Deletar arquivo do storage
   */
  static async deleteFile(filePath: string): Promise<void> {
    try {
      const { error } = await supabase.storage
        .from(SERMON_BUCKET)
        .remove([filePath]);
      
      if (error) {
        console.error('Erro ao deletar arquivo:', error);
        throw new Error(`Falha ao deletar: ${error.message}`);
      }
      
      console.log(`✅ Arquivo deletado: ${filePath}`);
    } catch (error: any) {
      console.error('❌ Erro ao deletar arquivo:', error);
      throw error;
    }
  }
  
  /**
   * Listar arquivos de um sermão específico
   */
  static async listSermonFiles(churchId: string, sermonId: number): Promise<any[]> {
    try {
      const { data, error } = await supabase.storage
        .from(SERMON_BUCKET)
        .list(`${churchId}/`, {
          limit: 100,
          search: `sermon_${sermonId}`
        });
      
      if (error) {
        throw error;
      }
      
      return data || [];
    } catch (error: any) {
      console.error('Erro ao listar arquivos:', error);
      return [];
    }
  }
  
  /**
   * Obter URL pública de um arquivo
   */
  static getPublicUrl(filePath: string): string {
    const { data } = supabase.storage
      .from(SERMON_BUCKET)
      .getPublicUrl(filePath);
    
    return data.publicUrl;
  }
  
  /**
   * Criar URL assinada temporária (para arquivos privados)
   */
  static async createSignedUrl(filePath: string, expiresIn: number = 3600): Promise<string> {
    const { data, error } = await supabase.storage
      .from(SERMON_BUCKET)
      .createSignedUrl(filePath, expiresIn);
    
    if (error) {
      throw new Error(`Erro ao criar URL assinada: ${error.message}`);
    }
    
    return data.signedUrl;
  }
  
  /**
   * Obter informações sobre storage
   */
  static async getStorageInfo(churchId: string): Promise<any> {
    try {
      const { data: files, error } = await supabase.storage
        .from(SERMON_BUCKET)
        .list(churchId, {
          limit: 1000
        });
      
      if (error) throw error;
      
      const totalSize = files?.reduce((sum, file) => sum + (file.metadata?.size || 0), 0) || 0;
      const totalFiles = files?.length || 0;
      
      // Contar por tipo
      const audioFiles = files?.filter(f => f.metadata?.mimetype?.startsWith('audio/')).length || 0;
      const videoFiles = files?.filter(f => f.metadata?.mimetype?.startsWith('video/')).length || 0;
      const docFiles = files?.filter(f => f.metadata?.mimetype?.startsWith('application/')).length || 0;
      
      return {
        churchId,
        totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
        totalFiles,
        breakdown: {
          audio: audioFiles,
          video: videoFiles,
          documents: docFiles
        }
      };
    } catch (error: any) {
      console.error('Erro ao obter info de storage:', error);
      throw error;
    }
  }
}

// Inicializar bucket ao importar o módulo
SermonStorageService.initializeBucket().catch(console.error);
