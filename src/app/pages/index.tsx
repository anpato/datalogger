import { File } from 'lucide-react';
import { useState, useEffect } from 'react';
import { CsvUploadHistory } from '~/types/csv-history';
import { useUpload } from '~/app/store/upload';
import { Button } from '~/app/ui/button';

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '~/app/ui/empty';

import { Progress } from '~/app/ui/progress';
import FileTable from '~/app/components/file-table';
import { cn } from '~/app/lib/utils';

export default function Index() {
  const [uploadHistory, setUploadHistory] = useState<CsvUploadHistory[]>([]);
  const [{ total, completed }, setCompleted] = useState({
    total: 0,
    completed: 0
  });
  const [uploadState, setUploadState] = useState<
    'inactive' | 'started' | 'complete'
  >('inactive');

  const { files, uploadFiles, removeUpload } = useUpload();

  // Set up event listeners for CSV processing
  useEffect(() => {
    const unsubscribeFileProcessed = window.electronAPI.onCsvFileProcessed(
      (historyEntry) => {
        console.log('File processed:', historyEntry.metadata.id);
        setCompleted((prev) => ({ ...prev, completed: (prev.completed += 1) }));
        removeUpload(historyEntry.metadata.path);
      }
    );

    const unsubFileDeleted = window.electronAPI.onCsvDeleted((id) => {
      setUploadHistory((prev) => prev.filter((p) => p.metadata.id !== id));
    });

    const unsubscribeUploadComplete = window.electronAPI.onCsvUploadComplete(
      (uploadedFiles) => {
        console.log('Upload complete:', uploadedFiles);
        // You can update state or show notifications here
        // For example, refresh the upload history
        setCompleted((prev) => ({ ...prev, completed: prev.total }));
        setUploadState('complete');
        loadUploadHistory();
      }
    );

    // Cleanup listeners on component unmount
    return () => {
      unsubscribeFileProcessed();
      unsubscribeUploadComplete();
      unsubFileDeleted();
    };
  }, []);

  // Load upload history from storage
  const loadUploadHistory = async () => {
    try {
      const history = await window.electronAPI.getCsvHistory();
      setUploadHistory(history.uploads);
    } catch (error) {
      console.error('Failed to load upload history:', error);
    }
  };

  const triggerUpload = (fileNames: string[]) => {
    setUploadState('started');
    setCompleted((prev) => ({ ...prev, total: fileNames.length }));
    window.electronAPI.uploadCsvFiles(fileNames);
  };

  // Load history on component mount
  useEffect(() => {
    loadUploadHistory();
  }, []);

  return (
    <>
      <div
        className={cn([
          'flex between gap-8 mb-4 w-full items-center',
          uploadState === 'inactive' ? 'invisible' : 'visible'
        ])}
      >
        <div className="gap-2 flex-1">
          <Progress
            value={(completed / total) * 100}
            className={cn([
              uploadState === 'complete' && 'bg-green-600 stroke-green-500 '
            ])}
          />
          <div className="flex gap-4 mt-2">
            <p>{(completed / total) * 100}%</p>
            <p className="flex items-center">{total} files saved</p>
          </div>
        </div>
      </div>
      <div>
        {!files.length && !uploadHistory.length && (
          <Empty className="border border-dashed w-full">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <File />
              </EmptyMedia>
              <EmptyTitle>No recent files</EmptyTitle>
              <EmptyDescription>
                Upload files to start analyzing.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={uploadFiles} variant="outline" size="sm">
                Upload Files
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>
      {!!files.length && (
        <FileTable
          uploadState={uploadState}
          type="upload"
          data={files}
          triggerUpload={triggerUpload}
        />
      )}
      {!!uploadHistory.length && (
        <FileTable data={uploadHistory} type="history" />
      )}

      <div className="grid grid-cols-2 gap-4"></div>
    </>
  );
}
