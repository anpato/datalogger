import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  openCsvDialog: () => ipcRenderer.invoke('csv:open-dialog'),
  parseCsvFile: (filePath: string) =>
    ipcRenderer.invoke('csv:parse-file', filePath),
  uploadCsvFiles: (filePaths: string[]) =>
    ipcRenderer.invoke('csv:upload-files', filePaths),

  // CSV History methods
  getCsvHistory: () => ipcRenderer.invoke('csv-history:get'),
  clearCsvHistory: () => ipcRenderer.invoke('csv-history:clear'),
  removeCsvFromHistory: (id: string) =>
    ipcRenderer.invoke('csv-history:remove', id),
  getCsvById: (id: string) => ipcRenderer.invoke('csv-history:get-by-id', id),

  // Event listeners
  onCsvFileProcessed: (callback: (historyEntry: any) => void) => {
    ipcRenderer.on('csv:file-processed', (_, historyEntry) =>
      callback(historyEntry)
    );
    return () => ipcRenderer.removeAllListeners('csv:file-processed');
  },
  onCsvUploadComplete: (callback: (uploadedFiles: any[]) => void) => {
    ipcRenderer.on('csv:upload-complete', (_, uploadedFiles) =>
      callback(uploadedFiles)
    );
    return () => ipcRenderer.removeAllListeners('csv:upload-complete');
  },
  onCsvDeleted: (callback: (id: string) => void) => {
    ipcRenderer.on('csv:file-deleted', (_, id: string) => callback(id));
    return () => ipcRenderer.removeAllListeners('csv:file-deleted');
  }
});
