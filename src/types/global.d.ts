import { CsvHistoryStorage, CsvUploadHistory } from './csv-history';

export {};

declare global {
  interface Window {
    electronAPI: {
      openCsvDialog: () => Promise<Array<{
        path: string;
        size: number;
        sizeMB: string;
      }> | null>;
      parseCsvFile: (filePath: string) => Promise<any[]>;
      uploadCsvFiles: (filePaths: string[]) => Promise<CsvUploadHistory[]>;

      // CSV History methods
      getCsvHistory: () => Promise<CsvHistoryStorage>;
      clearCsvHistory: () => Promise<void>;
      removeCsvFromHistory: (id: string) => Promise<void>;
      getCsvById: (id: string) => Promise<CsvUploadHistory | null>;

      // Event listeners
      onCsvFileProcessed: (
        callback: (historyEntry: CsvUploadHistory) => void
      ) => () => void;
      onCsvUploadComplete: (
        callback: (uploadedFiles: CsvUploadHistory[]) => void
      ) => () => void;
      onCsvDeleted: (callback: (id: string) => void) => () => void;
    };
  }
}
