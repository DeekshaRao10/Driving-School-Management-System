import { useState, useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import Button from './Button';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MiB
const ALLOWED_MIME = ['application/pdf', 'image/png', 'image/jpeg'];
const ALLOWED_EXT_RE = /\.(pdf|png|jpe?g)$/i;

export default function FileUpload({
  label = 'Upload document',
  accept = '.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg',
  value,
  onChange,
  disabled = false,
  hint = 'PDF, PNG or JPEG up to 10 MiB',
}) {
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFile = (file) => {
    setError('');
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type) && !ALLOWED_EXT_RE.test(file.name || '')) {
      setError('Only PDF, PNG or JPEG files are supported');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('File exceeds 10 MiB limit');
      return;
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        onChange?.({
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: reader.result,
          rawFile: file,
        });
      };
      reader.readAsDataURL(file);
    } else {
      onChange?.({
        name: file.name,
        type: file.type || 'application/pdf',
        size: file.size,
        dataUrl: '',
        rawFile: file,
      });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {label && <span className="text-sm font-bold">{label}</span>}
      <div className="rounded-2xl border border-dashed border-ink/25 bg-paper p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl border border-ink/15 bg-white overflow-hidden">
            {value?.dataUrl && value?.type?.startsWith('image/') ? (
              <img
                src={value.dataUrl}
                alt={value.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <FileText className="h-5 w-5 text-primary" />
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
