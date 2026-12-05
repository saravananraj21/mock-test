import React, { useState } from 'react';
import {
  Play,
  Eye,
  Clock,
  HelpCircle,
  Shuffle,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import QuestionPreviewModal from './QuestionPreviewModal';

export default function SetupScreen({
  fileName,
  numPages,
  parseResult,
  onStartExam,
  onUploadDifferent,
}) {
  const maxQuestions = parseResult.questions.length;
  const defaultCount = Math.min(25, maxQuestions);

  const [questionCount, setQuestionCount] = useState(defaultCount);
  const [timeMinutes, setTimeMinutes] = useState(Math.max(5, defaultCount));
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const countPresets = [10, 25, 50, 75, maxQuestions].filter(
    (v, i, arr) => v >= 1 && v <= maxQuestions && arr.indexOf(v) === i
  );
  const timePresets = [10, 20, 30, 60, 90];

  const isValid =
    questionCount >= 1 &&
    questionCount <= maxQuestions &&
    timeMinutes >= 1 &&
    timeMinutes <= 600;

  const modeLabel = {
    inline: 'Inline Answers Detected',
    'answer-key': 'End-of-PDF Answer Key Detected',
    mixed: 'Mixed Inline & Answer Key Detected',
    unknown: 'Standard Format',
  }[parseResult.detectedMode];

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 12,
            paddingBottom: 18,
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--success)',
                marginBottom: 6,
              }}
            >
              <CheckCircle2 size={16} />
              {modeLabel}
            </div>
            <h1 style={{ margin: '0 0 4px', fontSize: '1.45rem' }}>
              Configure Your Mock Test
            </h1>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Source: <strong>{fileName}</strong>
              {numPages ? ` (${numPages} pages)` : ''} —{' '}
              <strong>{maxQuestions}</strong> questions ready
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowPreview(true)}
            >
              <Eye size={16} />
              Inspect Questions ({maxQuestions})
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onUploadDifferent}
            >
              <ArrowLeft size={16} />
              Change PDF
            </button>
          </div>
        </div>

        {parseResult.warnings.length > 0 && (
          <div
            style={{
              marginTop: 16,
              padding: '10px 14px',
              borderRadius: 8,
              background: 'var(--warning-soft)',
              border: '1px solid #fcd34d',
              color: '#92400e',
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertTriangle size={17} style={{ flexShrink: 0 }} />
            <span>
              {parseResult.warnings.length} item(s) could not be parsed cleanly
              and were skipped. Click <strong>Inspect Questions</strong> to
              review.
            </span>
          </div>
        )}

        <div className="setup-grid">
          <div
            style={{
              padding: 18,
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--surface-alt)',
            }}
          >
            <label
              htmlFor="question-count"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <HelpCircle size={18} color="var(--primary)" />
              How many questions?
            </label>
            <input
              id="question-count"
              type="number"
              min={1}
              max={maxQuestions}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid var(--border-strong)',
                fontSize: '1.1rem',
                fontWeight: 600,
              }}
            />
            <div className="preset-row">
              {countPresets.map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`preset-chip ${questionCount === val ? 'active' : ''}`}
                  onClick={() => setQuestionCount(val)}
                >
                  {val === maxQuestions ? `All (${val})` : val}
                </button>
              ))}
            </div>
            <p style={{ margin: '10px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Randomly picked from your {maxQuestions}-question bank.
            </p>
          </div>

          <div
            style={{
              padding: 18,
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--surface-alt)',
            }}
          >
            <label
              htmlFor="time-minutes"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <Clock size={18} color="var(--primary)" />
              Total time needed (minutes)
            </label>
            <input
              id="time-minutes"
              type="number"
              min={1}
              max={600}
              value={timeMinutes}
              onChange={(e) => setTimeMinutes(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid var(--border-strong)',
                fontSize: '1.1rem',
                fontWeight: 600,
              }}
            />
            <div className="preset-row">
              {timePresets.map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`preset-chip ${timeMinutes === val ? 'active' : ''}`}
                  onClick={() => setTimeMinutes(val)}
                >
                  {val} min
                </button>
              ))}
            </div>
            <p style={{ margin: '10px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Test auto-submits and scores answered questions when time runs out.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 18,
            padding: '12px 16px',
            borderRadius: 10,
            border: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              fontSize: '0.92rem',
              fontWeight: 500,
            }}
          >
            <input
              type="checkbox"
              checked={shuffleOptions}
              onChange={(e) => setShuffleOptions(e.target.checked)}
              style={{ width: 17, height: 17 }}
            />
            <Shuffle size={16} color="var(--text-muted)" />
            Shuffle answer choices (A/B/C/D) for each question
          </label>

          <button
            type="button"
            className="btn btn-primary"
            disabled={!isValid}
            onClick={() =>
              onStartExam({
                questionCount,
                timeMinutes,
                shuffleOptions,
              })
            }
            style={{ padding: '12px 24px', fontSize: '1rem' }}
          >
            <Play size={18} />
            Start Mock Test
          </button>
        </div>
      </div>

      {showPreview && (
        <QuestionPreviewModal
          questions={parseResult.questions}
          warnings={parseResult.warnings}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
