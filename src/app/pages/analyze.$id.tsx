import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Line, LineChart, XAxis, YAxis } from 'recharts';
import { cn } from '~/app/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '~/app/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '~/app/ui/chart';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet
} from '~/app/ui/field';
import MultipleSelector, { Option } from '~/app/ui/multi-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger
} from '~/app/ui/select';
import { Separator } from '~/app/ui/separator';
import { Spinner } from '~/app/ui/spinner';
import { CsvUploadHistory } from '~/types/csv-history';

export default function Analyze$Id() {
  const navigate = useNavigate();
  const [currentFile, setFile] = useState<CsvUploadHistory | null>(null);
  const { id } = useParams<{ id: string }>();

  const [chartConfig, updateChartConfig] = useState<ChartConfig>({});
  const [activeItems, setActiveItems] = useState<any[]>([]);

  const [axis, setAxis] = useState<{ x: string; y: Option[] }>({
    x: '',
    y: []
  });
  // Memoize file loading function
  const getFile = useCallback(async () => {
    if (id) {
      const file = await window.electronAPI.getCsvById(id);

      if (!file) {
        console.error('File not found with id:', id);
        navigate('/');
      }
      setFile(file);
    } else {
    }
  }, [id]);

  useEffect(() => {
    getFile();
  }, [id]);

  // Memoize chart configuration
  const memoizedChartConfig = useMemo(() => {
    return axis.y.reduce((ac, next, index) => {
      return {
        ...ac,
        [next.value as keyof ChartConfig]: {
          label: next.label,
          color: `var(--chart-${index + 1})`
        }
      };
    }, {} as ChartConfig);
  }, [axis.y]);

  useEffect(() => {
    updateChartConfig(memoizedChartConfig);
  }, [memoizedChartConfig]);

  // Memoize data conversion - only recalculate when file data changes
  const chartData = useMemo(() => {
    if (!currentFile?.data) return [];

    return currentFile.data.map((row) => {
      const convertedRow: Record<string, any> = {};
      Object.keys(row).forEach((key) => {
        const value = row[key];
        const numValue = parseFloat(value);
        convertedRow[key] = isNaN(numValue) ? value : numValue;
      });
      return convertedRow;
    });
  }, [currentFile?.data]);

  // Memoize column options to prevent recreation on every render
  const columnOptions = useMemo(() => {
    if (!currentFile?.columns) return [];
    return currentFile.columns
      .map((col) => ({
        label: col,
        value: col
      }))
      .sort();
  }, [currentFile?.columns]);

  // Sample large datasets for better performance (sample every nth point)
  const sampledChartData = useMemo(() => {
    if (chartData.length <= 1000) return chartData;

    const sampleRate = Math.ceil(chartData.length / 1000);
    return chartData.filter((_, index) => index % sampleRate === 0);
  }, [chartData]);

  // Memoize min/max calculations for stats cards
  const statsData = useMemo(() => {
    if (!chartData.length) return {};

    const stats: Record<string, { min: number; max: number }> = {};

    Object.keys(chartData[0] || {}).forEach((key) => {
      if (key === axis.x) return; // Skip x-axis

      const values = chartData
        .map((d) => d[key])
        .filter((v) => typeof v === 'number');
      if (values.length > 0) {
        stats[key] = {
          min: Math.min(...values),
          max: Math.max(...values)
        };
      }
    });

    return stats;
  }, [chartData, axis.x]);

  // Optimize event handlers with useCallback
  const handleAxisXChange = useCallback((val: string) => {
    setAxis((p) => ({ ...p, x: val }));
  }, []);

  const handleAxisYChange = useCallback((opt: Option[]) => {
    setAxis((p) => ({ ...p, y: opt }));
  }, []);

  const handleMouseMove = useCallback((e: any) => {
    if (e.activePayload) {
      setActiveItems(e.activePayload);
    }
  }, []);

  return (
    <>
      {id && !currentFile && (
        <div className="h-full w-full flex justify-center items-center">
          <div className="flex flex-col items-center justify-center gap-2">
            <Spinner className="size-10 text-primary" />
            <p>Loading file</p>
          </div>
        </div>
      )}
      {currentFile && (
        <>
          <section className="py-4">
            <div className="flex justify-between">
              <h3 className="text-xl">{currentFile.metadata.fileName}</h3>
              <p>
                {new Date(currentFile.metadata.uploadedAt).toLocaleString()}
              </p>
            </div>
          </section>
          <Separator className="my-2" />
          <section className="grid grid-cols-2 gap-4">
            <FieldGroup>
              <FieldSet>
                <Field>
                  <FieldDescription>Select your x-axis</FieldDescription>
                  <FieldLabel>X Axis</FieldLabel>
                  <Select onValueChange={handleAxisXChange}>
                    <SelectTrigger>{axis.x ?? 'Select a column'}</SelectTrigger>
                    <SelectContent>
                      {currentFile.columns.map((column) => (
                        <SelectItem key={column} value={column}>
                          {column}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </FieldSet>
            </FieldGroup>
            <FieldGroup>
              <FieldSet>
                <Field>
                  <FieldDescription>Select your y-axis</FieldDescription>
                  <FieldLabel>Y Axis</FieldLabel>
                  <MultipleSelector
                    maxSelected={4}
                    onChange={handleAxisYChange}
                    defaultOptions={columnOptions.filter(
                      (opt) => opt.value !== axis.x
                    )}
                  />
                </Field>
              </FieldSet>
            </FieldGroup>
          </section>
          <section className="my-6">
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[400px] w-full"
            >
              <LineChart
                data={sampledChartData}
                accessibilityLayer
                onMouseMove={handleMouseMove}
              >
                <XAxis dataKey={axis.x} type="number" />
                <YAxis type="number" allowDataOverflow={false} />

                {axis.y.map((col) => (
                  <Line
                    type="monotone"
                    stroke={chartConfig[col.value as keyof ChartConfig]?.color}
                    strokeWidth={2}
                    key={col.value}
                    dataKey={col.value}
                    radius={2}
                    dot={false}
                  />
                ))}
                <ChartTooltip content={<ChartTooltipContent />} />
              </LineChart>
            </ChartContainer>
          </section>
          <section className="grid grid-cols-4 gap-4">
            {activeItems[0]?.payload &&
              Object.keys(activeItems[0]?.payload)
                .filter((k) => k !== axis.x)
                .map((key) => {
                  const payload = activeItems[0]?.payload[key];
                  const stats = statsData[key];

                  return (
                    <Card key={key}>
                      <CardHeader className="text-center">
                        <CardTitle>{key}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <code
                          className={cn([
                            payload < 0
                              ? 'text-destructive'
                              : 'text-accent-foreground',
                            'text-lg text-center'
                          ])}
                        >
                          <p>{payload}</p>
                        </code>
                        {stats && (
                          <div className="flex gap-4 justify-center mt-4">
                            <div className="text-center">
                              <h4>Min</h4>
                              {stats.min}
                            </div>
                            <div className="text-center">
                              <h4>Max</h4>
                              {stats.max}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
          </section>
        </>
      )}
    </>
  );
}
