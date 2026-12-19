import { useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import { LEARNER_DOC_TYPES } from '../../services/constants';
import { formatDateTime, titleCase } from '../../services/format';
import Select from './Select';
import FileUpload from './FileUpload';
import Button from './Button';
import Badge from './Badge';

export default function DocumentList({ documents = [], canUpload = false, onUpload, uploading = false }) {
  const [docType, setDocType] = useState('id_proof');
  const [fileObj, setFileObj] = useState(null);

  const handleAdd = async () => {
    if (!fileObj) return;
    await onUpload?.({
      doc_type: docType,
      file_url: fileObj.name,
      data_url: fileObj.dataUrl,
    });
    setFileObj(null);
  };

  return (
    <div className="space-y-5">
      {canUpload && (
        <div className="rounded-md border-[3px] border-ink bg-muted/60 p-4 space-y-3">
          <h4 className="font-display text-sm font-extrabold uppercase">Upload Document</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <Select
              label="Document Type"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              options={LEARNER_DOC_TYPES.map((d) => ({ value: d.key, label: d.label }))}
            />
            <div className="sm:col-span-2">
              <FileUpload label="Document File" value={fileObj} onChange={setFileObj} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button size="sm" variant="primary" disabled={!fileObj} loading={uploading} onClick={handleAdd}>
              <Plus className="h-4 w-4" /> Attach Document
            </Button>
          </div>
        </div>
      )}

      {documents.length === 0 ? (
        <p className="text-sm text-ink/60 py-4">No documents uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="rounded-md border-[3px] border-ink bg-white p-4 shadow-[3px_3px_0_0_#000] flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="h-11 w-11 shrink-0 flex items-center justify-center rounded border-2 border-ink bg-primary/40 overflow-hidden">
                  {doc.data_url && doc.data_url.startsWith('data:image') ? (
                    <img src={doc.data_url} alt={doc.file_url} className="h-full w-full object-cover" />
                  ) : (
                    <FileText className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <Badge color="info" className="mb-1">
                    {titleCase(doc.doc_type)}
                  </Badge>
                  <p className="text-sm font-bold truncate">{doc.file_url}</p>
                  <p className="text-[11px] font-mono text-ink/60 mt-0.5">
                    {formatDateTime(doc.uploaded_at)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
