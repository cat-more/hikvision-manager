declare module 'cli-table3' {
  interface TableOptions {
    head?: string[];
    colWidths?: number[];
    style?: {
      head?: string[];
      border?: string[];
      'padding-left'?: number[];
      'padding-right'?: number[];
    };
  }

  class Table {
    constructor(options?: TableOptions);
    push(row: any[]): void;
    toString(): string;
  }

  export = Table;
}