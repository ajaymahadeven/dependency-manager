import { Upload } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function UploadAreaComponent({
  isDragging,
  title,
  description,
  accept,
  hint,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleFileInput,
}: {
  isDragging: boolean;
  title: string;
  description: string;
  accept: string;
  hint: string;
  handleDragOver: (e: React.DragEvent) => void;
  handleDragLeave: (e: React.DragEvent) => void;
  handleDrop: (e: React.DragEvent) => void;
  handleFileInput: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className={`rounded-lg border-2 border-dashed p-8 text-center ${
            isDragging
              ? 'border-primary bg-primary/10'
              : 'border-muted-foreground/25'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center gap-2">
            <Upload className="text-muted-foreground h-8 w-8" />
            <p className="text-muted-foreground text-sm">
              Drop your file here or
              <label className="text-primary mx-1 cursor-pointer hover:underline">
                browse
                <input
                  type="file"
                  className="hidden"
                  accept={accept}
                  onChange={handleFileInput}
                />
              </label>
            </p>
            <p className="text-muted-foreground text-xs">{hint}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
