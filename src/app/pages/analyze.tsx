import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Dialog, DialogContent, DialogTitle } from '~/app/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger
} from '~/app/ui/select';
import { CsvUploadHistory } from '~/types/csv-history';

export default function AnalyzeIndex() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<CsvUploadHistory[]>([]);

  const getFiles = async () => {
    const data = await window.electronAPI.getCsvHistory();
    setFiles(data.uploads);
  };

  useEffect(() => {
    getFiles();
  }, []);

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && navigate('/')}>
        <DialogContent>
          <DialogTitle>Select a file</DialogTitle>
          {/* <DialogDescription> */}
          <Select onValueChange={(v) => navigate(`/analyze/${v}`)}>
            <SelectTrigger className="mx-auto">
              Choose a file to analyze
            </SelectTrigger>
            <SelectContent>
              {files.map((file, idx) => (
                <SelectItem key={`${file}-${idx}`} value={file.metadata.id}>
                  {file.metadata.fileName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* </DialogDescription> */}
        </DialogContent>
      </Dialog>
    </>
  );
}
