declare module 'pdfkit' {
  import { Writable } from 'stream';
  
  class PDFDocument extends Writable {
    constructor(options?: any);
    fontSize(size: number): this;
    text(text: string, options?: any): this;
    text(text: string, x: number, y: number, options?: any): this;
    moveDown(lines?: number): this;
    addPage(options?: any): this;
    fillColor(color: string): this;
    strokeColor(color: string): this;
    lineWidth(width: number): this;
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    stroke(): this;
    end(): void;
    pipe(destination: Writable): Writable;
    on(event: string, callback: Function): this;
    page: { width: number; height: number };
    y: number;
  }
  
  export = PDFDocument;
}
