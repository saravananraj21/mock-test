/**
 * Pure utility functions for randomizing questions, formatting timers,
 * and computing mock exam scores.
 */

/**
 * Fisher-Yates shuffle (returns a new array without mutating input).
 */
export function shuffleArray(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks `count` random questions from `questionBank` and optionally shuffles
 * each question's answer choices while preserving `correctIndex`.
 */
export function buildExamQuestions(
  questionBank,
  count,
  { shuffleOptions = false, rng = Math.random } = {}
) {
  const safeCount = Math.max(1, Math.min(count, questionBank.length));
  const selected = shuffleArray(questionBank, rng).slice(0, safeCount);

  return selected.map((q, idx) => {
    if (!shuffleOptions) {
      return {
        ...q,
        examIndex: idx,
        options: q.options.map((opt, optIdx) => ({
          ...opt,
          displayLabel: String.fromCharCode(65 + optIdx),
        })),
      };
    }

    const indexedOptions = q.options.map((opt, optIdx) => ({
      opt,
      isCorrect: optIdx === q.correctIndex,
    }));
    const shuffled = shuffleArray(indexedOptions, rng);
    const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);

    return {
      ...q,
      examIndex: idx,
      correctIndex: newCorrectIndex,
      options: shuffled.map((item, optIdx) => ({
        ...item.opt,
        displayLabel: String.fromCharCode(65 + optIdx),
      })),
    };
  });
}

/**
 * Formats seconds as MM:SS or HH:MM:SS when >= 1 hour.
 */
export function formatTime(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  const pad = (n) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Calculates the final exam score and per-question breakdown.
 * `answers` is a map/object of `{ [questionId]: selectedOptionIndex }`.
 */
export function calculateResults(examQuestions, answers) {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  const breakdown = examQuestions.map((q) => {
    const selectedIndex =
      answers[q.id] !== undefined && answers[q.id] !== null
        ? answers[q.id]
        : null;

    let status = 'unanswered';
    if (selectedIndex === null) {
      unanswered += 1;
    } else if (selectedIndex === q.correctIndex) {
      correct += 1;
      status = 'correct';
    } else {
      incorrect += 1;
      status = 'incorrect';
    }

    return {
      question: q,
      selectedIndex,
      correctIndex: q.correctIndex,
      status,
    };
  });

  const total = examQuestions.length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    incorrect,
    unanswered,
    percentage,
    breakdown,
  };
}
