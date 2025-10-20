// renderer.js
import { dialog, BrowserWindow } from 'electron';
import fs from 'fs';
import csv from 'csv-parser';
import { addCsvToHistory } from '~/backend/csv-history';
import { CsvUploadHistory } from '~/types/csv-history';
import { FileUpload } from '~/types/csv-history';

export async function openCsv(): Promise<FileUpload[]> {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    filters: [{ name: 'CSV Files', extensions: ['csv'] }],

    properties: ['openFile', 'multiSelections']
  });
  console.log(filePaths);

  if (canceled || !filePaths.length) return [];
  const paths: Record<string, { path: string; size: number; sizeMB: string }> =
    {};
  filePaths.forEach((p) => {
    const stats = fs.statSync(p);

    paths[p] = {
      path: p,
      size: stats.size, // bytes
      sizeMB: (stats.size / (1024 * 1024)).toFixed(2) + ' MB'
    };
  });
  return Object.values(paths);
}

/**
 * Parse a CSV file and return the data as an array of objects
 */
function parseCsvFile(filePath: string): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    const results: any[] = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}

/**
 * Upload/save CSV files to local storage and track in history
 */
export async function uploadCsvFiles(filePaths: string[]): Promise<CsvUploadHistory[]> {
  const uploadedFiles: CsvUploadHistory[] = [];

  for (const filePath of filePaths) {
    try {
      const stats = fs.statSync(filePath);
      const csvData = await parseCsvFile(filePath);
      const historyEntry = await addCsvToHistory(filePath, stats.size, csvData);
      
      uploadedFiles.push(historyEntry);
      console.log(`Uploaded ${filePath} to history with ${csvData.length} rows`);
      
      // Emit event for this individual file completion
      const mainWindow = BrowserWindow.getAllWindows()[0];
      if (mainWindow) {
        mainWindow.webContents.send('csv:file-processed', historyEntry);
      }
    } catch (error) {
      console.error(`Failed to upload ${filePath}:`, error);
    }
  }

  // Emit event when all files are processed
  const mainWindow = BrowserWindow.getAllWindows()[0];
  if (mainWindow) {
    mainWindow.webContents.send('csv:upload-complete', uploadedFiles);
  }

  return uploadedFiles;
}
