import { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { RotateCcw, Check } from 'lucide-react';
import Button from './Button';

export default function SignaturePad({ value, onChange, label = 'Learner Signature' }) {
  const sigRef = useRef(null);
  const [signed, setSigned] = useState(Boolean(value));

  const handleClear = () => {
    sigRef.current?.clear();
    setSigned(false);
    onChange?.('');
  };

  const handleEnd = () => {
    if (!sigRef.current || sigRef.current.isEmpty()) return;
    const dataUrl = sigRef.current.toDataURL('image/png');
    setSigned(true);
    onChange?.(dataUrl);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold">{label}</span>
        {signed && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-ink bg-accent border-2 border-ink px-2 py-0.5 rounded-full">
            <Check className="h-3 w-3" /> Captured
          </span>
        )}
      </div>
      <div className="rounded-md border-[3px] border-ink bg-white overflow-hidden shadow-[3px_3px_0_0_#000]">
        <SignatureCanvas
          ref={sigRef}
          penColor="#000000"
          onEnd={handleEnd}
          canvasProps={{
            className: 'w-full h-40 touch-none cursor-crosshair',
            'aria-label': label,
          }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-ink/60">
        <span>Sign inside the box using finger or mouse</span>
        <Button size="sm" variant="secondary" onClick={handleClear}>
          <RotateCcw className="h-3.5 w-3.5" />
          Clear
        </Button>
      </div>
    </div>
  );
}
