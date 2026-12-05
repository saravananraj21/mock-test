import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  RotateCcw,
  Upload,
  Flag,
} from 'lucide-react';
import { calculateResults, formatTime } from '../utils/examLogic';

export default function ResultsScreen({
  examQuestions,
  submission,
  totalTimeMinutes,
  onRetakeSamePdf,
  onUploadNewPdf,
}) {
  const [filter, setFilter] = useState('all');

  const results = useMemo(
    () => calculateResults(examQuestions, submission.answers),
    [examQuestions, submission.answers]
  );

  const filteredItems = useMemo(() => {
    return results.breakdown.filter((item) => {
      if (filter === 'incorrect') return item.status === 'incorrect';
      if (filter === 'unanswered') return item.status === 'unanswered';
      if (filter === 'flagged') return !!submission.flagged[item.question.id];
      return true;
    });
  }, [results.breakdown, filter, submission.flagged]);

  const scoreColor =
    results.percentage >= 70
      ? 'var(--success)'
      : results.percentage >= 40
      ? 'var(--warning)'
      : 'var(--danger)';

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Score Summary Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'var(--surface-alt)',
                border: `3px solid ${scoreColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: scoreColor,
              }}
            >
              <Award size={34} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: '1.6rem' }}>
                  Score: {results.correct} / {results.total} ({results.percentage}%)
                </h1>
                {submission.autoSubmitted && (
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: 'var(--warning-soft)',
                      color: 'var(--warning)',
                      border: '1px solid #fcd34d',
                    }}
                  >
                    Auto-submitted (Time Expired)
                  </span>
                )}
              </div>
              <p
                style={{
                  margin: '6px 0 0',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.92rem',
                }}
              >
                <Clock size={15} />
                Time taken: {formatTime(submission.timeTakenSeconds)} of{' '}
                {totalTimeMinutes}:00
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onRetakeSamePdf}
            >
              <RotateCcw size={16} />
              New Random Test
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onUploadNewPdf}
            >
              <Upload size={16} />
              Upload Another PDF
            </button>
          </div>
        </div>

        <div
          style={{
            marginTop: 20,
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
          }}
        >
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'var(--success-soft)',
              border: '1px solid #bbf7d0',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>
              Correct
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#15803d' }}>
              {results.correct}
            </div>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'var(--danger-soft)',
              border: '1px solid #fecaca',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: '#991b1b', fontWeight: 600 }}>
              Incorrect
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#b91c1c' }}>
              {results.incorrect}
            </div>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Unanswered
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              {results.unanswered}
            </div>
          </div>
        </div>
      </div>

      {/* Answer Review Section */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Answer Review</h2>

          <div className="preset-row" style={{ marginTop: 0 }}>
            {[
              { id: 'all', label: `All (${results.total})` },
              { id: 'incorrect', label: `Incorrect (${results.incorrect})` },
              { id: 'unanswered', label: `Unanswered (${results.unanswered})` },
              {
                id: 'flagged',
                label: `Flagged (${
                  Object.values(submission.flagged).filter(Boolean).length
                })`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`preset-chip ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 24 }}>
            No questions match this filter.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filteredItems.map((item) => {
              const { question, selectedIndex, correctIndex, status } = item;
              const isFlagged = !!submission.flagged[question.id];
              return (
                <div
                  key={question.id}
                  style={{
                    padding: 18,
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-alt)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '1rem' }}>
                      {question.examIndex + 1}. {question.question}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      {isFlagged && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: '0.78rem',
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: 'var(--warning-soft)',
                            color: 'var(--warning)',
                            fontWeight: 600,
                          }}
                        >
                          <Flag size={12} />
                          Flagged
                        </span>
                      )}
                      {status === 'correct' && (
                        <CheckCircle2 size={20} color="var(--success)" />
                      )}
                      {status === 'incorrect' && (
                        <XCircle size={20} color="var(--danger)" />
                      )}
                      {status === 'unanswered' && (
                        <MinusCircle size={20} color="var(--text-muted)" />
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {question.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === correctIndex;
                      const isSelected = optIdx === selectedIndex;

                      let bg = 'var(--surface)';
                      let border = 'var(--border)';
                      let badge = null;

                      if (isCorrect) {
                        bg = 'var(--success-soft)';
                        border = '#86efac';
                        badge = 'Correct Answer';
                      } else if (isSelected && !isCorrect) {
                        bg = 'var(--danger-soft)';
                        border = '#fca5a5';
                        badge = 'Your Answer';
                      }

                      return (
                        <div
                          key={optIdx}
                          style={{
                            padding: '9px 12px',
                            borderRadius: 8,
                            border: `1px solid ${border}`,
                            background: bg,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                            fontSize: '0.92rem',
                          }}
                        >
                          <span>
                            <strong>{opt.displayLabel}.</strong> {opt.text}
                          </span>
                          {badge && (
                            <span
                              style={{
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                color: isCorrect ? '#166534' : '#991b1b',
                                flexShrink: 0,
                              }}
                            >
                              {badge}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {question.explanation && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: '10px 12px',
                        borderRadius: 8,
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        fontSize: '0.88rem',
                        color: 'var(--text)',
                      }}
                    >
                      <strong>Explanation:</strong> {question.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
