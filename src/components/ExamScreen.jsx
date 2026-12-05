import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { formatTime } from '../utils/examLogic';

export default function ExamScreen({
  examQuestions,
  totalTimeMinutes,
  fileName,
  onSubmitExam,
}) {
  const totalSeconds = totalTimeMinutes * 60;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const deadlineRef = useRef(Date.now() + totalSeconds * 1000);
  const submittedRef = useRef(false);
  const latestAnswersRef = useRef(answers);
  const latestFlaggedRef = useRef(flagged);

  useEffect(() => {
    latestAnswersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    latestFlaggedRef.current = flagged;
  }, [flagged]);

  const finalizeSubmit = useCallback(
    (autoSubmitted) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const elapsed = Math.min(
        totalSeconds,
        Math.max(
          0,
          totalSeconds -
            Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000))
        )
      );
      onSubmitExam({
        answers: latestAnswersRef.current,
        flagged: latestFlaggedRef.current,
        timeTakenSeconds: autoSubmitted ? totalSeconds : elapsed,
        autoSubmitted,
      });
    },
    [onSubmitExam, totalSeconds]
  );

  // Accurate wall-clock countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        finalizeSubmit(true);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [finalizeSubmit]);

  const currentQuestion = examQuestions[currentIdx];

  const selectOption = (optIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optIdx,
    }));
  };

  const clearOption = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const toggleFlag = () => {
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  // Keyboard navigation: Left/Right arrows, 1-6 or A-F to select option
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showConfirmModal) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }
      if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else {
        const upper = e.key.toUpperCase();
        let optIndex = -1;
        if (upper >= 'A' && upper <= 'F') {
          optIndex = upper.charCodeAt(0) - 65;
        } else if (e.key >= '1' && e.key <= '6') {
          optIndex = Number(e.key) - 1;
        }
        if (optIndex >= 0 && optIndex < currentQuestion.options.length) {
          setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: optIndex,
          }));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion, examQuestions.length, showConfirmModal]);

  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const unansweredCount = examQuestions.length - answeredCount;

  const timerClass =
    secondsLeft <= 60
      ? 'timer-pill critical'
      : secondsLeft <= 300
      ? 'timer-pill warning'
      : 'timer-pill';

  const selectedIdx = answers[currentQuestion.id];
  const isFlagged = !!flagged[currentQuestion.id];

  return (
    <div>
      {/* Exam Header Bar */}
      <div
        className="card"
        style={{
          padding: '14px 20px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>{fileName}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Question {currentIdx + 1} of {examQuestions.length} •{' '}
            {answeredCount} answered
            {flaggedCount > 0 ? ` • ${flaggedCount} flagged` : ''}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className={timerClass} aria-live="polite">
            <Clock size={18} />
            <span>{formatTime(secondsLeft)}</span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowConfirmModal(true)}
          >
            <Send size={16} />
            Submit Test
          </button>
        </div>
      </div>

      {/* Main Question + Palette */}
      <div className="exam-layout">
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: 'var(--primary)',
                background: 'var(--primary-soft)',
                padding: '4px 10px',
                borderRadius: 6,
              }}
            >
              Question {currentIdx + 1}
            </span>

            <button
              type="button"
              className={`btn btn-warning-outline ${isFlagged ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
              onClick={toggleFlag}
            >
              <Flag size={15} />
              {isFlagged ? 'Flagged for Review' : 'Flag for Review'}
            </button>
          </div>

          <div
            style={{
              fontSize: '1.1rem',
              fontWeight: 600,
              marginBottom: 20,
              lineHeight: 1.55,
            }}
          >
            {currentQuestion.question}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {currentQuestion.options.map((opt, optIdx) => {
              const isSelected = selectedIdx === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  className={`option-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectOption(optIdx)}
                >
                  <span className="option-letter">{opt.displayLabel}</span>
                  <span style={{ paddingTop: 2 }}>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 24,
              paddingTop: 18,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              disabled={selectedIdx === undefined}
              onClick={clearOption}
              style={{ fontSize: '0.85rem', padding: '8px 12px' }}
            >
              <RotateCcw size={15} />
              Clear Selection
            </button>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              {currentIdx < examQuestions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setCurrentIdx((i) =>
                      Math.min(examQuestions.length - 1, i + 1)
                    )
                  }
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowConfirmModal(true)}
                >
                  Finish & Submit
                  <Send size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigator Palette */}
        <aside className="card" style={{ padding: 18 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 12 }}>
            Question Navigator
          </div>

          <div className="palette-grid">
            {examQuestions.map((q, idx) => {
              const isAns = answers[q.id] !== undefined;
              const isFlg = !!flagged[q.id];
              const isCur = idx === currentIdx;
              const classes = [
                'palette-tile',
                isAns ? 'answered' : '',
                isFlg ? 'flagged' : '',
                isCur ? 'current' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={q.id}
                  type="button"
                  className={classes}
                  onClick={() => setCurrentIdx(idx)}
                  title={`Question ${idx + 1}${isAns ? ' (Answered)' : ''}${
                    isFlg ? ' (Flagged)' : ''
                  }`}
                >
                  {idx + 1}
                  {isFlg && <span className="flag-dot" />}
                </button>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 16,
              paddingTop: 12,
              borderTop: '1px solid var(--border)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}
          >
            <div>Answered: {answeredCount}</div>
            <div>Unanswered: {unansweredCount}</div>
            <div>Flagged: {flaggedCount}</div>
            <div>Total: {examQuestions.length}</div>
          </div>

          <div
            style={{
              marginTop: 12,
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
            }}
          >
            Tip: Use keys <strong>A–D</strong> (or <strong>1–4</strong>) to
            answer, and <strong>← / →</strong> to navigate.
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="modal-panel"
            style={{ maxWidth: 460 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Submit Mock Test?</h2>
            </div>
            <div className="modal-body">
              <p style={{ marginTop: 0 }}>
                You have answered <strong>{answeredCount}</strong> of{' '}
                <strong>{examQuestions.length}</strong> questions.
              </p>

              {(unansweredCount > 0 || flaggedCount > 0) && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: 'var(--warning-soft)',
                    border: '1px solid #fcd34d',
                    color: '#92400e',
                    fontSize: '0.88rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    {unansweredCount > 0 && (
                      <div>{unansweredCount} question(s) are unanswered.</div>
                    )}
                    {flaggedCount > 0 && (
                      <div>{flaggedCount} question(s) are flagged for review.</div>
                    )}
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                  marginTop: 18,
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Continue Test
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => finalizeSubmit(false)}
                >
                  Submit & View Score
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
