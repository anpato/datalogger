import { ChartLine, Trash } from 'lucide-react';
import { Link } from 'react-router';
import { useUpload } from '~/app/store/upload';
import { Button } from '~/app/ui/button';
import { Card, CardAction, CardContent, CardFooter } from '~/app/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '~/app/ui/table';
import { CsvUploadHistory, FileUpload } from '~/types/csv-history';

export default function FileTable({
  data,
  type,
  triggerUpload = () => {},
  uploadState
}: {
  type: 'upload' | 'history';
  uploadState?: 'complete' | 'inactive' | 'started';
  data: FileUpload[] | CsvUploadHistory[];
  triggerUpload?: (files: string[]) => void;
}) {
  const { removeUpload } = useUpload();
  const getFileName = (path: string) => {
    const parts = path.split('/');
    return parts[parts.length - 1];
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = [
      'Bytes',
      'KiB',
      'MiB',
      'GiB',
      'TiB',
      'PiB',
      'EiB',
      'ZiB',
      'YiB'
    ];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };
  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File name</TableHead>
              <TableHead>Size</TableHead>
              {type === 'history' && <TableHead>Uploaded on</TableHead>}
              <TableHead></TableHead>
              {type === 'history' && <TableHead></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((d, idx) => {
              const row = 'metadata' in d ? d.metadata : d;

              return (
                <TableRow key={`${row.path}-${idx}`}>
                  <TableCell>{getFileName(row.path)}</TableCell>
                  <TableCell>{formatBytes(row.size)}</TableCell>
                  {'metadata' in d && (
                    <TableCell>
                      {new Date(d.metadata.uploadedAt).toLocaleString()}
                    </TableCell>
                  )}
                  <TableCell className="flex items-center gap-2">
                    <Button
                      disabled={uploadState && uploadState !== 'inactive'}
                      onClick={() => {
                        type === 'upload'
                          ? removeUpload(row.path)
                          : window.electronAPI.removeCsvFromHistory(
                              (d as CsvUploadHistory).metadata.id
                            );
                      }}
                      variant="link"
                      className="text-destructive hover:text-foreground hover:bg-destructive"
                      size="icon"
                    >
                      <Trash />
                    </Button>
                    <span className="text-card-foreground">|</span>
                    {'metadata' in d && (
                      <Button variant="link" size="icon-lg">
                        <Link to={`/analyze/${d.metadata.id}`}>
                          <ChartLine size={30} />
                        </Link>
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
      {type === 'upload' && (
        <CardFooter>
          <CardAction>
            <Button
              onClick={() =>
                triggerUpload((data as FileUpload[]).map((d) => d.path))
              }
            >
              Save
            </Button>
          </CardAction>
        </CardFooter>
      )}
    </Card>
  );
}
