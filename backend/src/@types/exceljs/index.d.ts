declare module 'exceljs' {
  export = ExcelJS;
  namespace ExcelJS {
    class Workbook {
      creator: string;
      created: Date;
      modified: Date;
      addWorksheet(name: string): Worksheet;
      xlsx: {
        writeBuffer(): Promise<Buffer>;
      };
    }
    
    class Worksheet {
      columns: any[];
      addRow(row: any[]): any;
      getRow(rowNumber: number): any;
    }
  }
}
