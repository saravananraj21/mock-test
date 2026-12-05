import { describe, it, expect } from 'vitest';
import {
  buildExamQuestions,
  calculateResults,
  formatTime,
} from '../src/utils/examLogic';

describe('examLogic', () => {
  const bank = Array.from({ length: 10 }, (_, idx) => ({
    id: `q-${idx + 1}`,
    number: idx + 1,
    question: `Question ${idx + 1}?`,
    options: [
      { label: 'A', text: 'Opt A' },
      { label: 'B', text: 'Opt B' },
      { label: 'C', text: 'Opt C' },
      { label: 'D', text: 'Opt D' },
    ],
    correctIndex: idx % 4,
    explanation: '',
  }));

  it('draws the requested number of unique random questions', () => {
    const drawn = buildExamQuestions(bank, 4);
    expect(drawn).toHaveLength(4);
    const ids = new Set(drawn.map((q) => q.id));
    expect(ids.size).toBe(4);
  });

  it('preserves correctIndex when shuffling options', () => {
    const drawn = buildExamQuestions(bank, 5, { shuffleOptions: true });
    for (const q of drawn) {
      const original = bank.find((b) => b.id === q.id);
      const expectedText = original.options[original.correctIndex].text;
      expect(q.options[q.correctIndex].text).toBe(expectedText);
    }
  });

  it('calculates score accurately including unanswered questions', () => {
    const drawn = buildExamQuestions(bank.slice(0, 3), 3);
    const answers = {
      [drawn[0].id]: drawn[0].correctIndex, // correct
      [drawn[1].id]: (drawn[1].correctIndex + 1) % 4, // incorrect
      // drawn[2] unanswered
    };
    const results = calculateResults(drawn, answers);
    expect(results.total).toBe(3);
    expect(results.correct).toBe(1);
    expect(results.incorrect).toBe(1);
    expect(results.unanswered).toBe(1);
    expect(results.percentage).toBe(33);
  });

  it('formats seconds cleanly', () => {
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(3661)).toBe('01:01:01');
    expect(formatTime(0)).toBe('00:00');
  });
});
