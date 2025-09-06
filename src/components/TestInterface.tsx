import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface TestInterfaceProps {
  testId: string;
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog', testId?: string, attemptId?: string) => void;
}

export function TestInterface({ testId, onNavigate }: TestInterfaceProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime] = useState(Date.now());
  const [attemptId, setAttemptId] = useState<string | null>(null);

  const test = useQuery(api.tests.getTestById, { testId: testId as Id<"tests"> });
  const startAttempt = useMutation(api.tests.startTestAttempt);
  const submitAnswer = useMutation(api.tests.submitTestAnswer);
  const completeAttempt = useMutation(api.tests.completeTestAttempt);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  // Initialize test attempt
  useEffect(() => {
    if (test && !attemptId) {
      startAttempt({ testId: testId as Id<"tests"> })
        .then(setAttemptId)
        .catch((error) => {
          toast.error("Failed to start test");
          console.error(error);
        });
    }
  }, [test, attemptId, startAttempt, testId]);

  if (!test) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100;
  const timeRemaining = Math.max(0, (test.duration * 60) - timeSpent);

  const handleAnswerSelect = async (optionIndex: number) => {
    if (!attemptId) return;

    const newAnswers = { ...answers, [currentQuestion.id]: optionIndex };
    setAnswers(newAnswers);

    try {
      await submitAnswer({
        attemptId: attemptId as Id<"testAttempts">,
        questionId: currentQuestion.id,
        selectedOption: optionIndex,
        timeTaken: 30, // Mock time taken for this question
      });
    } catch (error) {
      toast.error("Failed to save answer");
      console.error(error);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitTest = async () => {
    if (!attemptId) return;

    try {
      await completeAttempt({
        attemptId: attemptId as Id<"testAttempts">,
        totalTimeSpent: Math.floor(timeSpent / 60),
      });
      
      toast.success("Test completed successfully!");
      onNavigate('results', undefined, attemptId);
    } catch (error) {
      toast.error("Failed to submit test");
      console.error(error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{test.title}</h1>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Time Remaining: <span className="font-semibold text-red-600">{formatTime(timeRemaining)}</span>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="text-gray-600 hover:text-gray-800"
            >
              Exit Test
            </button>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <div className="flex justify-between text-sm text-gray-600">
          <span>Question {currentQuestionIndex + 1} of {test.questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-lg shadow-sm border p-8 mb-6">
        <div className="mb-6">
          <div className="text-sm text-indigo-600 font-medium mb-2">
            {currentQuestion.category.toUpperCase()}
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQuestion.question}
          </h2>
        </div>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                answers[currentQuestion.id] === index
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center">
                <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                  answers[currentQuestion.id] === index
                    ? 'border-indigo-500 bg-indigo-500'
                    : 'border-gray-300'
                }`}>
                  {answers[currentQuestion.id] === index && (
                    <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                  )}
                </div>
                <span className="text-gray-900">{option}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        <div className="text-sm text-gray-600">
          {Object.keys(answers).length} of {test.questions.length} answered
        </div>

        {currentQuestionIndex === test.questions.length - 1 ? (
          <button
            onClick={handleSubmitTest}
            disabled={Object.keys(answers).length < test.questions.length}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Test
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
