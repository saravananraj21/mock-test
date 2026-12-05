import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function UploadScreen({
  onPdfSelected,
  onTextSubmitted,
  isParsing,
  parseProgress,
  error,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [pastedText, setPastedText] = useState('');

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')
    ) {
      onPdfSelected(file);
    } else {
      alert('Please select a valid .pdf file.');
    }
  };

  return (
    <div className="upload-hero">
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.65rem' }}>
            Upload Your Exam PDF
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Everything runs 100% offline in your browser. Your PDF never leaves
            your computer.
          </p>
        </div>

        <div
          className={`dropzone ${isDragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => !isParsing && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isParsing) {
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            style={{ display: 'none' }}
            onChange={(e) => handleFiles(e.target.files)}
          />

          <Upload
            size={40}
            style={{ color: 'var(--primary)', marginBottom: 12 }}
          />
          {isParsing ? (
            <div>
              <p style={{ fontWeight: 600, margin: '0 0 6px' }}>
                Extracting questions from PDF...
              </p>
              {parseProgress && (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Reading page {parseProgress.currentPage} of{' '}
                  {parseProgress.totalPages}
                </p>
              )}
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 600, fontSize: '1.05rem', margin: '0 0 6px' }}>
                Drag & drop your PDF here, or click to browse
              </p>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                Supports text-based PDFs with A/B/C/D options
              </p>
            </div>
          )}
        </div>

        {error && (
          <div
            style={{
              marginTop: 16,
              padding: '12px 14px',
              borderRadius: 8,
              background: 'var(--danger-soft)',
              border: '1px solid #fecaca',
              color: 'var(--danger)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontSize: '0.92rem',
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>{error}</div>
          </div>
        )}

        <div
          style={{
            marginTop: 24,
            paddingTop: 20,
            borderTop: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              fontSize: '0.88rem',
              fontWeight: 600,
              marginBottom: 10,
              color: 'var(--text)',
            }}
          >
            Supported Question & Answer Formats
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 10,
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Inline answers:</strong> <code>Answer: B</code>,{' '}
                <code>Ans: C</code>, or <code>Correct Answer: A</code> right
                after each question
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Answer key:</strong> Separate <code>Answer Key</code>{' '}
                section at the end of the PDF (e.g. <code>1. B  2. C</code>)
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Explanations:</strong> Optional{' '}
                <code>Explanation: ...</code> lines shown during end-of-test
                review
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ fontSize: '0.85rem', padding: '7px 14px' }}
            onClick={() => setShowPaste((v) => !v)}
          >
            <FileText size={15} />
            {showPaste ? 'Hide Raw Text Paste' : 'Or Paste Questions Text Directly'}
          </button>
        </div>

        {showPaste && (
          <div style={{ marginTop: 14 }}>
            <textarea
              rows={7}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={`1. What is 2 + 2?\nA. 3\nB. 4\nC. 5\nD. 6\nAnswer: B`}
              style={{
                width: '100%',
                padding: 12,
                borderRadius: 8,
                border: '1px solid var(--border-strong)',
                fontSize: '0.9rem',
                resize: 'vertical',
              }}
            />
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!pastedText.trim()}
                onClick={() => onTextSubmitted(pastedText, 'Pasted Text')}
              >
                Parse Pasted Text
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
