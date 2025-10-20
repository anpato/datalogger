export interface CsvFileMetadata {
  /** Original file path */
  path: string;
  /** File name extracted from path */
  fileName: string;
  /** File size in bytes */
  size: number;
  /** Human readable file size */
  sizeMB: string;
  /** Upload timestamp */
  uploadedAt: string;
  /** Unique identifier for this upload */
  id: string;
}

export interface CsvUploadHistory {
  /** File metadata */
  metadata: CsvFileMetadata;
  /** Parsed CSV data as array of objects */
  data: Record<string, any>[];
  /** Number of rows in the CSV */
  rowCount: number;
  /** Column names from the CSV */
  columns: string[];
}

export interface CsvHistoryStorage {
  /** Array of CSV upload history entries, most recent first */
  uploads: CsvUploadHistory[];
  /** Last updated timestamp */
  lastUpdated: string;
}

export type FileUpload = { path: string; size: number; sizeMB: string };
