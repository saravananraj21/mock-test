/**
 * Multi-format parser for exam PDFs.
 * Supports:
 * - Inline answers (e.g. "Answer: B", "Ans: C", "Correct Answer: A", "[Ans: D]")
 * - End-of-document Answer Key sections (e.g. "Answer Key" followed by "1. B  2. C ...")
 * - Optional explanations ("Explanation: ...", "Rationale: ...")
 * - Single-line or multi-line questions and options, plus inline multi-column options.
 */

const ANSWER_KEY_HEADER_RE =
  /^\s*(?:answer\s*key|answers|correct\s*answers|solutions|exam\s*answers)\s*[:\-]?\s*$/i;

const EXPLICIT_Q_START_RE =
  /^\s*(?:Q\.?\s*|Question\s*[:.\-#]?\s*)(\d{1,4})(?:\s*[.):\-]\s*|\s+|$)(.*)$/i;

const NUMERIC_Q_START_RE = /^\s*(\d{1,4})\s*[.)]\s+(.+)$/;

const OPTION_START_RE =
  /^\s*(?:\(([A-Fa-f])\)|\[([A-Fa-f])\]|([A-Fa-f])[.):])\s+(.+)$/;

const INLINE_ANSWER_RE =
  /^\s*(?:\[|\()?\s*(?:correct\s+answer|final\s+answer|answer|ans\.?|key)\s*[:=\-]?\s*(?:option\s+)?\(?([A-Fa-f])\)?(?:\s*[.)\]:\-]\s*(.*))?(?:\]|\))?\s*$/i;

const EXPLANATION_START_RE =
  /^\s*(?:explanation|rationale|reason|solution|note)\s*[:\-]\s*(.*)$/i;

function normalizeText(rawText) {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ');
}

/**
 * Splits lines that contain multiple options side-by-side, such as:
 * "A. Paris    B. London" or "(A) Paris  (B) London"
 */
function splitInlineOptions(line) {
  const parts = line.split(
    /\s{2,}(?=(?:\([A-Fa-f]\)|\[[A-Fa-f]\]|[A-Fa-f][.)])\s+)/
  );
  return parts.map((p) => p.trim()).filter(Boolean);
}

/**
 * Extracts a map of questionNumber -> optionLetter from an Answer Key block.
 */
function parseAnswerKeyBlock(lines) {
  const keyMap = new Map();
  const text = lines.join(' ');
  const pairRe = /(?:Q\.?\s*|Question\s*)?(\d{1,4})\s*[.):\-\s]+\s*\(?([A-Fa-f])\)?\b/gi;
  let match;
  while ((match = pairRe.exec(text)) !== null) {
    const num = parseInt(match[1], 10);
    const letter = match[2].toUpperCase();
    if (!Number.isNaN(num)) {
      keyMap.set(num, letter);
    }
  }
  return keyMap;
}

function letterToIndex(letter) {
  if (!letter) return -1;
  return letter.toUpperCase().charCodeAt(0) - 65;
}

/**
 * Parses raw extracted PDF text into structured questions.
 * @param {string} rawText
 * @returns {{
 *   questions: Array<{
 *     id: string,
 *     number: number,
 *     question: string,
 *     options: Array<{ label: string, text: string }>,
 *     correctIndex: number,
 *     explanation: string
 *   }>,
 *   warnings: string[],
 *   detectedMode: 'inline' | 'answer-key' | 'mixed' | 'unknown',
 *   totalCandidates: number
 * }}
 */
export function parseQuestionsFromText(rawText) {
  const normalized = normalizeText(rawText || '');
  const allLines = normalized.split('\n');

  // 1. Check for a trailing Answer Key section
  let keyHeaderIdx = -1;
  for (let i = allLines.length - 1; i >= 0; i--) {
    if (ANSWER_KEY_HEADER_RE.test(allLines[i])) {
      keyHeaderIdx = i;
      break;
    }
  }

  const questionLines =
    keyHeaderIdx !== -1 ? allLines.slice(0, keyHeaderIdx) : allLines;
  const answerKeyLines =
    keyHeaderIdx !== -1 ? allLines.slice(keyHeaderIdx + 1) : [];
  const answerKeyMap = parseAnswerKeyBlock(answerKeyLines);

  // 2. Expand inline multi-option lines in the question section
  const expandedLines = [];
  for (const rawLine of questionLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      expandedLines.push('');
      continue;
    }
    // Only split inline options if it's not an answer/explanation line
    if (INLINE_ANSWER_RE.test(trimmed) || EXPLANATION_START_RE.test(trimmed)) {
      expandedLines.push(trimmed);
    } else {
      expandedLines.push(...splitInlineOptions(trimmed));
    }
  }

  // 3. Walk lines and group into candidate questions
  const candidates = [];
  let current = null;
  let state = 'idle'; // 'stem' | 'option' | 'explanation'

  const flushCurrent = () => {
    if (current) {
      current.question = current.questionLines.join(' ').replace(/\s+/g, ' ').trim();
      current.explanation = current.explanationLines
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      current.options = current.options.map((opt) => ({
        label: opt.label,
        text: opt.lines.join(' ').replace(/\s+/g, ' ').trim(),
      }));
      candidates.push(current);
      current = null;
      state = 'idle';
    }
  };

  for (const line of expandedLines) {
    if (!line) {
      continue;
    }

    // Check explicit question start: "Q1.", "Question 1:", "Question: 1"
    const explicitQMatch = line.match(EXPLICIT_Q_START_RE);
    if (explicitQMatch) {
      flushCurrent();
      const trailing = explicitQMatch[2] ? explicitQMatch[2].trim() : '';
      // Ignore single-word right-aligned header badges (e.g. "Question: 1 CertyIQ")
      const isBadgeOnly = trailing && !/\s/.test(trailing) && !/[?.:!]/.test(trailing);
      current = {
        number: parseInt(explicitQMatch[1], 10),
        questionLines: trailing && !isBadgeOnly ? [trailing] : [],
        options: [],
        inlineAnswerLetter: null,
        explanationLines: [],
      };
      state = 'stem';
      continue;
    }

    // Check numeric question start: "1. What is..." or "1) What is..."
    const numericQMatch = line.match(NUMERIC_Q_START_RE);
    if (numericQMatch) {
      const num = parseInt(numericQMatch[1], 10);
      const isSequential =
        current === null ||
        num === current.number + 1 ||
        current.options.length >= 2 ||
        current.inlineAnswerLetter !== null;

      if (isSequential) {
        flushCurrent();
        current = {
          number: num,
          questionLines: [numericQMatch[2].trim()],
          options: [],
          inlineAnswerLetter: null,
          explanationLines: [],
        };
        state = 'stem';
        continue;
      }
    }

    if (!current) {
      continue;
    }

    // Check inline answer line
    const ansMatch = line.match(INLINE_ANSWER_RE);
    if (ansMatch) {
      current.inlineAnswerLetter = ansMatch[1].toUpperCase();
      state = 'after-answer';
      continue;
    }

    // Check explanation line
    const expMatch = line.match(EXPLANATION_START_RE);
    if (expMatch) {
      if (expMatch[1]) {
        current.explanationLines.push(expMatch[1].trim());
      }
      state = 'explanation';
      continue;
    }

    // Check option start (A., B), (C), [D], etc.)
    const optMatch = line.match(OPTION_START_RE);
    if (optMatch && state !== 'explanation') {
      const label = (optMatch[1] || optMatch[2] || optMatch[3]).toUpperCase();
      const expectedNextCharCode = 65 + current.options.length;
      const actualCharCode = label.charCodeAt(0);

      // Accept sequential option letters (A, B, C...) or any A-F if options already started
      if (
        actualCharCode === expectedNextCharCode ||
        (current.options.length > 0 && actualCharCode > 65)
      ) {
        current.options.push({
          label,
          lines: [optMatch[4].trim()],
        });
        state = 'option';
        continue;
      }
    }

    // Otherwise, append continuation line to the active section
    if (state === 'stem') {
      current.questionLines.push(line);
    } else if (state === 'option' && current.options.length > 0) {
      current.options[current.options.length - 1].lines.push(line);
    } else if (state === 'explanation') {
      current.explanationLines.push(line);
    }
  }

  flushCurrent();

  // 4. Resolve answers and validate
  const questions = [];
  const warnings = [];
  let inlineCount = 0;
  let keyCount = 0;

  for (const item of candidates) {
    if (!item.question || item.options.length < 2) {
      warnings.push(
        `Skipped Q${item.number}: could not find at least 2 answer choices.`
      );
      continue;
    }

    let answerLetter = item.inlineAnswerLetter;
    if (answerLetter) {
      inlineCount += 1;
    } else if (answerKeyMap.has(item.number)) {
      answerLetter = answerKeyMap.get(item.number);
      keyCount += 1;
    }

    const correctIndex = letterToIndex(answerLetter);
    if (correctIndex < 0 || correctIndex >= item.options.length) {
      warnings.push(
        `Skipped Q${item.number}: missing or invalid answer (${answerLetter || 'none'}).`
      );
      continue;
    }

    questions.push({
      id: `q-${item.number}-${questions.length + 1}`,
      number: item.number,
      question: item.question,
      options: item.options,
      correctIndex,
      explanation: item.explanation,
    });
  }

  let detectedMode = 'unknown';
  if (inlineCount > 0 && keyCount > 0) detectedMode = 'mixed';
  else if (inlineCount > 0) detectedMode = 'inline';
  else if (keyCount > 0) detectedMode = 'answer-key';

  return {
    questions,
    warnings,
    detectedMode,
    totalCandidates: candidates.length,
  };
}
