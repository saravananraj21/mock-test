import { describe, it, expect } from 'vitest';
import { parseQuestionsFromText } from '../src/utils/questionParser';

describe('parseQuestionsFromText', () => {
  it('parses inline answers and explanations', () => {
    const sample = `
1. What is the capital of France?
A. Berlin
B. Madrid
C. Paris
D. Rome
Answer: C
Explanation: Paris is the capital and largest city of France.

2) Which planet is known as the Red Planet?
A) Venus
B) Mars
C) Jupiter
D) Saturn
Correct Answer: B
    `;

    const result = parseQuestionsFromText(sample);
    expect(result.detectedMode).toBe('inline');
    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].question).toBe('What is the capital of France?');
    expect(result.questions[0].correctIndex).toBe(2);
    expect(result.questions[0].explanation).toContain('largest city of France');
    expect(result.questions[1].correctIndex).toBe(1);
  });

  it('parses separate Answer Key section at the end of the PDF', () => {
    const sample = `
Q1. Which protocol is used for secure web browsing?
(A) HTTP
(B) FTP
(C) HTTPS
(D) SMTP

Q2. What does CPU stand for?
(A) Central Processing Unit
(B) Computer Personal Unit
(C) Central Program Utility
(D) Core Processing Unit

Answer Key
1. C   2. A
    `;

    const result = parseQuestionsFromText(sample);
    expect(result.detectedMode).toBe('answer-key');
    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].correctIndex).toBe(2);
    expect(result.questions[1].correctIndex).toBe(0);
  });

  it('handles inline multi-column options and multi-line stems', () => {
    const sample = `
1. A developer wants to store key-value pairs
with O(1) average lookup time. Which structure fits best?
A. Linked List    B. Hash Table
C. Binary Tree    D. Stack
Ans: B
    `;

    const result = parseQuestionsFromText(sample);
    expect(result.questions).toHaveLength(1);
    expect(result.questions[0].options).toHaveLength(4);
    expect(result.questions[0].options[1].text).toBe('Hash Table');
    expect(result.questions[0].correctIndex).toBe(1);
  });

  it('records warnings for malformed or answerless questions', () => {
    const sample = `
1. Incomplete question without options
2. Valid question?
A. Yes
B. No
Answer: A
    `;

    const result = parseQuestionsFromText(sample);
    expect(result.questions).toHaveLength(1);
    expect(result.warnings).toHaveLength(1);
  });

  it('parses "Question: N <Badge>" headers with stem on the next line', () => {
    const sample = `
Question: 1 CertyIQ
A developer creates an AI coding assistant for a known workflow.
A. Use a fixed sequence of prompts
B. Allow unlimited exploration
C. Remove instructions
D. Use random paths
Answer: A
Explanation:
A. Use a fixed sequence of prompts
Correct
Final Answer: A
    `;

    const result = parseQuestionsFromText(sample);
    expect(result.questions).toHaveLength(1);
    expect(result.questions[0].number).toBe(1);
    expect(result.questions[0].question).toBe(
      'A developer creates an AI coding assistant for a known workflow.'
    );
    expect(result.questions[0].correctIndex).toBe(0);
  });
});
