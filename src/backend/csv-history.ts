import { app } from 'electron';
import { BrowserWindow } from 'electron/main';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  CsvHistoryStorage,
  CsvUploadHistory,
  CsvFileMetadata
} from '~/types/csv-history';

const HISTORY_FILE_NAME = 'csv-upload-history.json';
const MAX_HISTORY_ENTRIES = 10;

/**
 * Get the path to the CSV history storage file
 */
function getHistoryFilePath(): string {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, HISTORY_FILE_NAME);
}

/**
 * Read the CSV upload history from disk
 */
export async function readCsvHistory(): Promise<CsvHistoryStorage> {
  const historyPath = getHistoryFilePath();

  try {
    if (!fs.existsSync(historyPath)) {
      return {
        uploads: [],
        lastUpdated: new Date().toISOString()
      };
    }

    const content = fs.readFileSync(historyPath, 'utf8');
    return JSON.parse(content) as CsvHistoryStorage;
  } catch (error) {
    console.error('Failed to read CSV history:', error);
    return {
      uploads: [],
      lastUpdated: new Date().toISOString()
    };
  }
}

/**
 * Write the CSV upload history to disk
 */
export async function writeCsvHistory(
  history: CsvHistoryStorage
): Promise<void> {
  const historyPath = getHistoryFilePath();

  try {
    const dir = path.dirname(historyPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    history.lastUpdated = new Date().toISOString();
    fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
  } catch (error) {
    console.error('Failed to write CSV history:', error);
    throw error;
  }
}

/**
 * Add a new CSV upload to the history
 */
export async function addCsvToHistory(
  filePath: string,
  size: number,
  csvData: Record<string, any>[]
): Promise<CsvUploadHistory> {
  const history = await readCsvHistory();

  // Check if file already exists in history
  const existingIndex = history.uploads.findIndex(
    (upload) => upload.metadata.path === filePath
  );

  // Create metadata for the new upload
  const fileName = path.basename(filePath);
  const metadata: CsvFileMetadata = {
    path: filePath,
    fileName,
    size,
    sizeMB: (size / (1024 * 1024)).toFixed(2) + ' MB',
    uploadedAt: new Date().toISOString(),
    id:
      existingIndex !== -1
        ? history.uploads[existingIndex].metadata.id
        : uuidv4()
  };

  // Extract columns from the first row
  const columns = csvData.length > 0 ? Object.keys(csvData[0]) : [];

  const newEntry: CsvUploadHistory = {
    metadata,
    data: csvData,
    rowCount: csvData.length,
    columns
  };

  if (existingIndex !== -1) {
    // Replace existing entry and move to front
    history.uploads.splice(existingIndex, 1);
    history.uploads.unshift(newEntry);
    console.log(`Overwriting existing file: ${filePath}`);
  } else {
    // Add new entry to the beginning of the array (most recent first)
    history.uploads.unshift(newEntry);

    // Keep only the most recent entries
    if (history.uploads.length > MAX_HISTORY_ENTRIES) {
      history.uploads = history.uploads.slice(0, MAX_HISTORY_ENTRIES);
    }
  }

  // Save the updated history
  await writeCsvHistory(history);

  return newEntry;
}

/**
 * Get the CSV upload history
 */
export async function getCsvHistory(): Promise<CsvHistoryStorage> {
  return await readCsvHistory();
}

/**
 * Clear all CSV upload history
 */
export async function clearCsvHistory(): Promise<void> {
  const emptyHistory: CsvHistoryStorage = {
    uploads: [],
    lastUpdated: new Date().toISOString()
  };

  await writeCsvHistory(emptyHistory);
}

/**
 * Remove a specific CSV upload from history by ID
 */
export async function removeCsvFromHistory(id: string): Promise<void> {
  const history = await readCsvHistory();
  history.uploads = history.uploads.filter(
    (upload) => upload.metadata.id !== id
  );

  await writeCsvHistory(history).then(() => {
    const mainWindow = BrowserWindow.getAllWindows()[0];
    if (mainWindow) {
      mainWindow.webContents.send('csv:file-deleted', id);
    }
  });
}

/**
 * Get a specific CSV upload by ID
 */
export async function getCsvById(id: string): Promise<CsvUploadHistory | null> {
  const history = await readCsvHistory();
  return history.uploads.find((upload) => upload.metadata.id === id) || null;
}
