import { useState } from 'react';
import { HelpCircle, RefreshCw, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { generateQuiz } from '@/services/aiApi';
import { toast } from 'sonner';

interface Question {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export function QuizGenerator() {
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState<{ title: string; questions: Question[] } | null>(null);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleGenerate = async () => {
    setLoading(true);
    setQuizData(null);
    try {
      const result = await generateQuiz();
      if (result.error) {
        toast.error(result.error);
      } else if (result.quiz) {
        setQuizData(result.quiz);
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setShowResult(false);
        setScore(0);
      }
    } catch {
      toast.error('Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionClick = (index: number) => {
    if (showResult) return;
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null || !quizData) return;
    
    setShowResult(true);
    if (selectedOption === quizData.questions[currentQuestionIndex].correctAnswerIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (!quizData) return;
    
    if (currentQuestionIndex < quizData.questions.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      setCurrentQuestionIndex(i => i + 1);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#0b0b0d] border border-white/10 rounded-2xl shadow-2xl overflow-hidden font-sans text-white">
      <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Interactive StudyAlone Quiz</h3>
            <p className="text-[11px] text-white/50 font-normal">Active recall assessment</p>
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="text-xs font-semibold text-white/80 hover:text-white flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin text-white" /> : <RefreshCw className="h-3.5 w-3.5" />}
          <span>Generate Quiz</span>
        </button>
      </div>
      
      <div className="flex-1 flex flex-col p-6 items-center justify-center">
        {loading ? (
          <div className="text-center space-y-3">
            <Loader2 className="h-7 w-7 animate-spin mx-auto text-white" />
            <p className="text-xs text-white/50 font-normal">Analyzing study notes and generating active recall questions...</p>
          </div>
        ) : !quizData ? (
          <div className="text-center space-y-4 max-w-xs">
            <div className="bg-emerald-500/10 p-4 rounded-2xl w-fit mx-auto text-emerald-400 border border-emerald-500/20">
              <HelpCircle className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-white">Knowledge Check</h4>
              <p className="text-xs text-white/50 font-normal leading-relaxed">
                Generate a 5-question AI quiz from your uploaded study materials.
              </p>
            </div>
            <button
              onClick={handleGenerate}
              className="bg-white hover:bg-white/90 text-black font-bold px-5 py-2.5 rounded-xl text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-lg"
            >
              Start Practice Quiz
            </button>
          </div>
        ) : currentQuestionIndex >= quizData.questions.length ? (
          <div className="text-center space-y-4 w-full">
            <h3 className="text-lg font-bold text-white">Quiz Completed!</h3>
            <div className="text-4xl font-bold font-mono text-white my-2">
              {score} / {quizData.questions.length}
            </div>
            <p className="text-xs text-white/60 font-normal max-w-xs mx-auto">
              {score === quizData.questions.length ? 'Perfect score! Exceptional mastery of the subject.' : 
               score > quizData.questions.length / 2 ? 'Great effort! Review missed items to optimize retention.' : 
               'Revisit study notes to reinforce core concepts.'}
            </p>
            <button
              onClick={handleGenerate}
              className="bg-white hover:bg-white/90 text-black font-bold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-lg"
            >
              Take Another Quiz
            </button>
          </div>
        ) : (
          <div className="w-full space-y-5">
            <div className="flex items-center justify-between text-xs font-bold text-white/40 uppercase tracking-wider">
              <span>Question {currentQuestionIndex + 1} of {quizData.questions.length}</span>
              <span className="text-white/80">{quizData.title}</span>
            </div>
            
            <h3 className="text-sm font-bold text-white leading-snug">
              {quizData.questions[currentQuestionIndex].question}
            </h3>
            
            <div className="space-y-2.5">
              {quizData.questions[currentQuestionIndex].options.map((opt, i) => {
                const isCorrect = i === quizData.questions[currentQuestionIndex].correctAnswerIndex;
                const isSelected = i === selectedOption;
                
                let btnStyle = "bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:text-white";
                
                if (showResult) {
                  if (isCorrect) btnStyle = "border-emerald-500/50 bg-emerald-500/10 text-emerald-300 font-bold";
                  else if (isSelected && !isCorrect) btnStyle = "border-red-500/50 bg-red-500/10 text-red-300 font-bold";
                  else btnStyle = "opacity-40 border-white/10 bg-white/5";
                } else if (isSelected) {
                  btnStyle = "border-white bg-white text-black font-bold";
                }
                
                return (
                  <button
                    key={i}
                    onClick={() => handleOptionClick(i)}
                    disabled={showResult}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all ${btnStyle} flex items-center justify-between cursor-pointer`}
                  >
                    <span>{opt}</span>
                    {showResult && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                    {showResult && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-red-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
            
            {showResult && (
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl text-xs space-y-1">
                <span className="font-bold text-white block">Explanation:</span>
                <p className="text-white/60 font-normal leading-relaxed">
                  {quizData.questions[currentQuestionIndex].explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      
      {quizData && currentQuestionIndex < quizData.questions.length && (
        <div className="border-t border-white/10 p-4 bg-white/[0.02]">
          {!showResult ? (
            <button 
              className="w-full bg-white hover:bg-white/90 text-black font-bold py-2.5 rounded-xl text-xs transition-colors disabled:opacity-40 cursor-pointer shadow-lg" 
              onClick={handleSubmit} 
              disabled={selectedOption === null}
            >
              Submit Answer
            </button>
          ) : (
            <button 
              className="w-full bg-white hover:bg-white/90 text-black font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-lg" 
              onClick={handleNext}
            >
              {currentQuestionIndex === quizData.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
