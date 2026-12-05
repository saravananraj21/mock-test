import React, { useState } from 'react';
import { BookOpenCheck, ShieldCheck } from 'lucide-react';
import { extractTextFromPdf } from './utils/pdfExtractor';
import { parseQuestionsFromText } from './utils/questionParser';
import { buildExamQuestions } from './utils/examLogic';
import UploadScreen from './components/UploadScreen';
import SetupScreen from './components/SetupScreen';
import ExamScreen from './components/ExamScreen';
import ResultsScreen from './components/ResultsScreen';

export default function App() {
  const [stage, setStage] = useState('upload'); // 'upload' | 'setup' | 'exam' | 'results'
  const [isParsing, setIsParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState(null);
  const [error, setError] = useState('');

  const [fileName, setFileName] = useState('');
  const [numPages, setNumPages] = useState(0);
  const [parseResult, setParseResult] = useState(null);

  const [examQuestions, setExamQuestions] = useState([]);
  const [totalTimeMinutes, setTotalTimeMinutes] = useState(30);
  const [submission, setSubmission] = useState(null);

  const handleParsedText = (text, name, pages = 0) => {
    const parsed = parseQuestionsFromText(text);
    if (parsed.questions.length === 0) {
      setError(
        'No valid multiple-choice questions with answers could be extracted. ' +
          'Ensure the PDF is text-selectable (not a scanned image) and uses A/B/C/D options with inline answers or an Answer Key.'
      );
      return;
    }
    setError('');
    setFileName(name);
    setNumPages(pages);
    setParseResult(parsed);
    setStage('setup');
  };

  const handlePdfSelected = async (file) => {
    setError('');
    setIsParsing(true);
    setParseProgress(null);
    try {
      const { text, numPages: pages } = await extractTextFromPdf(
        file,
        setParseProgress
      );
      handleParsedText(text, file.name, pages);
    } catch (err) {
      setError(
        `Failed to read PDF: ${err?.message || 'Unknown error occurred.'}`
      );
    } finally {
      setIsParsing(false);
      setParseProgress(null);
    }
  };

  const handleStartExam = ({ questionCount, timeMinutes, shuffleOptions }) => {
    const drawn = buildExamQuestions(parseResult.questions, questionCount, {
      shuffleOptions,
    });
    setExamQuestions(drawn);
    setTotalTimeMinutes(timeMinutes);
    setSubmission(null);
    setStage('exam');
  };

  const handleSubmitExam = (result) => {
    setSubmission(result);
    setStage('results');
  };

  const handleResetToUpload = () => {
    setStage('upload');
    setParseResult(null);
    setExamQuestions([]);
    setSubmission(null);
    setError('');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <BookOpenCheck size={22} color="var(--primary)" />
          <span>MockTest Studio</span>
        </div>
        <div className="brand-badge">
          <ShieldCheck size={14} />
          100% Offline
        </div>
      </header>

      <main className="main-container">
        {stage === 'upload' && (
          <UploadScreen
            onPdfSelected={handlePdfSelected}
            onTextSubmitted={(text, name) => handleParsedText(text, name, 0)}
            isParsing={isParsing}
            parseProgress={parseProgress}
            error={error}
          />
        )}

        {stage === 'setup' && parseResult && (
          <SetupScreen
            fileName={fileName}
            numPages={numPages}
            parseResult={parseResult}
            onStartExam={handleStartExam}
            onUploadDifferent={handleResetToUpload}
          />
        )}

        {stage === 'exam' && (
          <ExamScreen
            examQuestions={examQuestions}
            totalTimeMinutes={totalTimeMinutes}
            fileName={fileName}
            onSubmitExam={handleSubmitExam}
          />
        )}

        {stage === 'results' && submission && (
          <ResultsScreen
            examQuestions={examQuestions}
            submission={submission}
            totalTimeMinutes={totalTimeMinutes}
            onRetakeSamePdf={() => setStage('setup')}
            onUploadNewPdf={handleResetToUpload}
          />
        )}
      </main>
    </div>
  );
}
