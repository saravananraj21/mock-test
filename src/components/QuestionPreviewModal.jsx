import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';

export default function QuestionPreviewModal({ questions, warnings, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Extracted Questions ({questions.length})
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Verify that questions, choices, and answers were parsed cleanly.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 10px' }}
            onClick={onClose}
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {warnings.length > 0 && (
            <div
              style={{
                marginBottom: 16,
                padding: '10px 14px',
                borderRadius: 8,
                background: 'var(--warning-soft)',
                border: '1px solid #fcd34d',
                fontSize: '0.85rem',
                color: '#92400e',
              }}
            >
              <strong>Skipped items ({warnings.length}):</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {warnings.slice(0, 10).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
                {warnings.length > 10 && (
                  <li>...and {warnings.length - 10} more</li>
                )}
              </ul>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {questions.map((q, idx) => (
              <div
                key={q.id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-alt)',
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  {idx + 1}. {q.question}{' '}
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                      fontWeight: 500,
                    }}
                  >
                    (PDF #{q.number})
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.9rem' }}>
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    return (
                      <div
                        key={optIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          color: isCorrect ? 'var(--success)' : 'var(--text)',
                          fontWeight: isCorrect ? 600 : 400,
                        }}
                      >
                        <span style={{ width: 20 }}>{opt.label}.</span>
                        <span style={{ flex: 1 }}>{opt.text}</span>
                        {isCorrect && <CheckCircle2 size={15} />}
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                      borderTop: '1px dashed var(--border-strong)',
                      paddingTop: 6,
                    }}
                  >
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
