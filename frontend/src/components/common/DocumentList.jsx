import { useState } from 'react';
import { FileText, Plus, Download, CheckCircle2, XCircle } from 'lucide-react';
import { LEARNER_DOC_TYPES } from '../../services/constants';
import { formatDateTime, titleCase } from '../../services/format';
import Select from './Select';
import FileUpload from './FileUpload';
import Button from './Button';
import Badge from './Badge';
import Input from './Input';

export default function DocumentList({
  documents = [],
  canUpload = false,
  canReview = false,
  requireLearnerSelect = false,
  learners = [],
  onUpload,
  onReview,
  onDownload,
  uploading = false,
  downloadingId = null,
  reviewingId = null,
}) {
  const [docType, setDocType] = useState('id_proof');
  const [selectedLearnerId, setSelectedLearnerId] = useState(learners[0]?.id || '');
  const [fileObj, setFileObj] = useState(null);
  const [reviewingDoc, setReviewingDoc] = useState(null);
  const [remarks, setRemarks] = useState('');

  const handleAdd = async () => {
    if (!fileObj?.rawFile) return;
    await onUpload?.({
      document_type: docType,
      file: fileObj.rawFile,
      ...(requireLearnerSelect ? { learner_id: Number(selectedLearnerId || learners[0]?.id) } : {}),
    });
    setFileObj(null);
  };

  const submitReview = async (doc, status) => {
    await onReview?.(doc.id, { status, remarks: remarks.trim() || undefined });
    setReviewingDoc(null);
    setRemarks('');
  };

  return (
    <div className="space-y-5">
      {canUpload && (
        <div className="rounded-2xl border border-ink/10 bg-paper p-4 space-y-3">
          <h4 className="font-display text-sm font-extrabold uppercase">Upload Document</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            {requireLearnerSelect && (
              <Select
                label="Learner"
                value={selectedLearnerId || learners[0]?.id || ''}
                onChange={(e) => setSelectedLearnerId(e.target.value)}
                options={learners.map((l) => ({ value: l.id, label: `${l.name} (${l.phone})` }))}
              />
            )}
            <Select
              label="Document Type"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              options={LEARNER_DOC_TYPES.map((d) => ({ value: d.key, label: d.label }))}
            />
            <div className={requireLearnerSelect ? '' : 'sm:col-span-2'}>
              <FileUpload label="Document File" value={fileObj} onChange={setFileObj} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="primary"
              disabled={!fileObj?.rawFile || (requireLearnerSelect && !selectedLearnerId && learners.length === 0)}
              loading={uploading}
              onClick={handleAdd}
            >
              <Plus className="h-4 w-4" /> Upload Document
            </Button>
          </div>
        </div>
      )}

      {documents.length === 0 ? (
        <p className="text-sm text-ink/60 py-4">No documents uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => {
            const typeLabel = titleCase(doc.document_type || doc.doc_type || 'document');
            const fileName = doc.file_name || doc.file_url || `document-${doc.id}`;
            const status = doc.status || 'pending';
            const hasFile = Boolean(doc.file_url);
            const isReviewOpen = reviewingDoc === doc.id;

            return (
              <div
                key={doc.id}
                className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl border border-ink/15 bg-blush/50 text-primary overflow-hidden">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <Badge color="info">{typeLabel}</Badge>
                        <Badge status={status} />
                      </div>
                      {doc.learner_name && (
                        <p className="text-xs font-extrabold text-primary truncate">{doc.learner_name}</p>
                      )}
                      <p className="text-sm font-bold truncate" title={fileName}>
                        {fileName}
                      </p>
                      <p className="text-[11px] font-mono text-ink/60 mt-0.5">
                        {formatDateTime(doc.uploaded_at)}
                      </p>
                    </div>
                  </div>

                  {doc.remarks && (
                    <p className="rounded-xl bg-paper border border-ink/10 px-3 py-2 text-xs font-medium text-ink/75">
                      <span className="font-bold">Remarks:</span> {doc.remarks}
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-ink/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {hasFile ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={downloadingId === doc.id}
                        onClick={() => onDownload?.(doc)}
                      >
                        <Download className="h-3.5 w-3.5" /> Download
                      </Button>
                    ) : (
                      <span className="text-[11px] font-semibold text-ink/45">
                        Metadata only · No file
                      </span>
                    )}

                    {canReview && !isReviewOpen && (
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="accent"
                          loading={reviewingId === doc.id}
                          onClick={() => submitReview(doc, 'verified')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setReviewingDoc(doc.id);
                            setRemarks(doc.remarks || '');
                          }}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>

                  {canReview && isReviewOpen && (
                    <div className="rounded-xl border border-ink/12 bg-paper p-3 space-y-2">
                      <Input
                        label="Rejection / Review Remarks"
                        placeholder="Reason or verification note"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setReviewingDoc(null);
                            setRemarks('');
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          loading={reviewingId === doc.id}
                          onClick={() => submitReview(doc, 'rejected')}
                        >
                          Confirm Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
