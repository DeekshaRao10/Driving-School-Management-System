import { useState, useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import Button from './Button';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export default function FileUpload({
  label = 'Upload document',
  accept = 'image/*,.pdf',
  value,
  onChange,
  disabled = false,
  hint = 'PNG, JPG or PDF up to 5 MB',
}) {
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFile = (file) => {
    setError('');
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError('File exceeds 5 MB limit');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange?.({
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-2">
      {label && <span className="text-sm font-bold">{label}</span>}
      <div className="rounded-md border-[3px] border-dashed border-ink bg-muted/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded border-2 border-ink bg-white">
            {value?.type?.startsWith('image/') ? (
              <img
                src={value.dataUrl}
                alt={value.name}
                className="h-full w-full object-cover rounded-xs"
              />
            ) : (
              <FileText className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">
              {value?.name || 'No file selected'}
            </p>
            <p className="text-xs text-ink/60">{hint}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            disabled={disabled}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Choose file
          </Button>
          {value && !disabled && (
            <Button
              size="sm"
              variant="danger"
              aria-label="Remove file"
              onClick={() => onChange?.(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      {error && <p className="text-xs font-bold text-danger">{error}</p>}
    </div>
  );
}
