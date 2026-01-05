import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export class ReportExportService {
  /**
   * Exportar relatório para PDF
   */
  static async exportToPDF(
    data: any[],
    columns: string[],
    title: string,
    churchId: string
  ): Promise<{ url: string; filename: string; size: number }> {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        const buffers: Buffer[] = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', async () => {
          const pdfBuffer = Buffer.concat(buffers);
          
          // Upload para Supabase Storage
          const filename = `report_${Date.now()}.pdf`;
          const filePath = `reports/${churchId}/${filename}`;
          
          const { data: uploadData, error } = await supabase.storage
            .from('documents')
            .upload(filePath, pdfBuffer, {
              contentType: 'application/pdf',
              upsert: false
            });

          if (error) throw error;

          const { data: { publicUrl } } = supabase.storage
            .from('documents')
            .getPublicUrl(filePath);

          resolve({
            url: publicUrl,
            filename,
            size: pdfBuffer.length
          });
        });

        // Cabeçalho
        doc.fontSize(20).text(title, { align: 'center' });
        doc.moveDown();
        doc.fontSize(10).text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, { align: 'center' });
        doc.moveDown(2);

        // Tabela de dados
        const pageWidth = doc.page.width - 100;
        const colWidth = pageWidth / columns.length;
        let y = doc.y;

        // Cabeçalho da tabela
        doc.fontSize(10).fillColor('#3B82F6');
        columns.forEach((col, i) => {
          doc.text(col.toUpperCase(), 50 + (i * colWidth), y, {
            width: colWidth,
            align: 'left'
          });
        });

        y += 20;
        doc.strokeColor('#E5E7EB').lineWidth(1);
        doc.moveTo(50, y).lineTo(doc.page.width - 50, y).stroke();
        y += 10;

        // Linhas de dados
        doc.fillColor('#000000');
        data.forEach((row, rowIndex) => {
          if (y > doc.page.height - 100) {
            doc.addPage();
            y = 50;
          }

          columns.forEach((col, colIndex) => {
            const value = row[col] !== undefined && row[col] !== null 
              ? String(row[col]) 
              : '-';
            
            doc.fontSize(9).text(
              value.substring(0, 30), // Limita tamanho
              50 + (colIndex * colWidth),
              y,
              { width: colWidth - 10, align: 'left' }
            );
          });

          y += 25;
        });

        // Rodapé
        const totalPages = doc.bufferedPageRange().count;
        for (let i = 0; i < totalPages; i++) {
          doc.switchToPage(i);
          doc.fontSize(8).fillColor('#6B7280').text(
            `Página ${i + 1} de ${totalPages}`,
            50,
            doc.page.height - 50,
            { align: 'center' }
          );
        }

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Exportar relatório para Excel
   */
  static async exportToExcel(
    data: any[],
    columns: string[],
    title: string,
    churchId: string
  ): Promise<{ url: string; filename: string; size: number }> {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet(title);

      // Configurar colunas
      worksheet.columns = columns.map(col => ({
        header: col.toUpperCase(),
        key: col,
        width: 20
      }));

      // Estilo do cabeçalho
      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF3B82F6' }
      };
      worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

      // Adicionar dados
      data.forEach(row => {
        worksheet.addRow(row);
      });

      // Aplicar bordas
      worksheet.eachRow((row, rowNumber) => {
        row.eachCell(cell => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        });
      });

      // Auto-fit colunas
      worksheet.columns.forEach(column => {
        let maxLength = 0;
        column.eachCell!({ includeEmpty: true }, cell => {
          const columnLength = cell.value ? String(cell.value).length : 10;
          if (columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        column.width = Math.min(maxLength + 2, 50);
      });

      // Gerar buffer
      const buffer = await workbook.xlsx.writeBuffer();

      // Upload para Supabase
      const filename = `report_${Date.now()}.xlsx`;
      const filePath = `reports/${churchId}/${filename}`;

      const { data: uploadData, error } = await supabase.storage
        .from('documents')
        .upload(filePath, buffer, {
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          upsert: false
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      return {
        url: publicUrl,
        filename,
        size: buffer.byteLength
      };
    } catch (error) {
      throw new Error(`Erro ao exportar para Excel: ${error}`);
    }
  }

  /**
   * Exportar relatório para CSV
   */
  static exportToCSV(data: any[], columns: string[]): string {
    // Cabeçalho
    let csv = columns.join(',') + '\n';

    // Linhas
    data.forEach(row => {
      const values = columns.map(col => {
        const value = row[col];
        if (value === null || value === undefined) return '';
        
        // Escape aspas e adiciona aspas se contém vírgula
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      });
      csv += values.join(',') + '\n';
    });

    return csv;
  }

  /**
   * Gerar URL assinada com expiração
   */
  static async generateSignedUrl(
    filePath: string,
    expiresIn: number = 604800 // 7 dias em segundos
  ): Promise<string> {
    const { data, error } = await supabase.storage
      .from('documents')
      .createSignedUrl(filePath, expiresIn);

    if (error) throw error;
    return data.signedUrl;
  }

  /**
   * Deletar arquivo exportado
   */
  static async deleteExportFile(filePath: string): Promise<void> {
    const { error } = await supabase.storage
      .from('documents')
      .remove([filePath]);

    if (error) throw error;
  }
}
