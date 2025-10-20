import { createContext, ReactNode, useContext, useState } from 'react';
import { FileUpload } from '~/types/csv-history';

type UploadState = {
  files: FileUpload[];
  uploadFiles: () => Promise<void>;
  removeUpload: (key: string) => void;
};

const UploadProviderContext = createContext<UploadState>({
  files: [],
  uploadFiles: async () => {
    console.warn('File handler not set');
  },
  removeUpload: async (_: string) => {
    console.warn('File handler not set');
  }
});

export function UploadProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<FileUpload[]>([]);

  const handleFileUpload = async () => {
    const paths = await window.electronAPI.openCsvDialog();
    if (paths) {
      setFiles(paths);
    }
  };

  const removeUpload = (key: string) => {
    setFiles((current) => current.filter((c) => c.path !== key));
  };

  return (
    <UploadProviderContext.Provider
      value={{ files, uploadFiles: handleFileUpload, removeUpload }}
    >
      {children}
    </UploadProviderContext.Provider>
  );
}

export const useUpload = () => {
  const ctx = useContext(UploadProviderContext);
  if (ctx === undefined)
    throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
