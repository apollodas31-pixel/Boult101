import React, { useState, useEffect } from 'react';
import geminiService from '../../services/geminiService';
import { FiLoader, FiChevronLeft, FiCheckCircle, FiXCircle } from 'react-icons/fi';

interface Certification {
  name: string;
}

interface MCQ {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface MockExamProps {
  cert: Certification;
  onBack: () => void;
  blueprint: any;
}

const MockExam: React.FC<MockExamProps> = ({ cert, onBack, blueprint }) => {
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [examFinished, setExamFinished] = useState(false);
  const [score, setScore] = useState(0);

  const fetchExam = async () => {
    if (!blueprint) {
      setLoading(false);
      setError("Blueprint data is not available. Cannot generate a mock exam.");
      return;
    }

    setLoading(true);
    setError(null);
    setExamFinished(false);
    setCurrentQuestionIndex(0);

    try {
      const blueprintString = JSON.stringify(blueprint.sections.map((s: any) => ({ name: s.name, topics: s.topics })), null, 2);
      const prompt = `You are an expert exam question creator for the "${cert.name}" certification.
Based on your knowledge of real exams and the following certification blueprint, generate a challenging 15-question mock exam. The questions must cover a wide range of topics from the blueprint provided.

Blueprint Topics:
${blueprintString}

For each question, provide a JSON object with:
- "question": The full question text.
- "options": An array of 4 plausible options.
- "correctAnswer": The full text of the correct option.
- "explanation": A detailed explanation of why the answer is correct.

Return the output as a single, well-formed JSON array of these 15 question objects.`;
      const result = await geminiService.generateText(prompt);
      const parsedQuestions = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
      setQuestions(parsedQuestions);
      setUserAnswers(new Array(parsedQuestions.length).fill(null));
    } catch (err) {
      console.error("Error fetching mock exam:", err);
      setError("Failed to generate mock exam. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExam();
  }, [cert, blueprint]);

  const handleAnswerSelect = (answer: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswer) {
        correctCount++;
      }
    });
    setScore((correctCount / questions.length) * 100);
    setExamFinished(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-10">
        <FiLoader className="animate-spin text-4xl text-purple-600" />
        <p className="mt-4 text-lg text-gray-600">Generating mock exam for {cert.name}...</p>
      </div>
    );
  }

  if (error) {
    return <div className="p-6 bg-red-50 text-red-700 rounded-lg">{error}</div>;
  }

  if (examFinished) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold text-center mb-4">Exam Results</h2>
        <div className={`text-6xl font-bold text-center mb-6 ${score >= 70 ? 'text-green-500' : 'text-red-500'}`}>
          {score.toFixed(1)}%
        </div>
        <div className="text-center mb-8">
            <p className="text-lg">{`You answered ${score / 10} out of ${questions.length} questions correctly.`}</p>
        </div>

        <div>
          <h3 className="text-2xl font-semibold mb-4">Review Your Answers</h3>
          {questions.map((q, index) => (
            <div key={index} className={`p-4 mb-3 rounded-lg border-l-4 ${userAnswers[index] === q.correctAnswer ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
              <p className="font-bold mb-2">{index + 1}. {q.question}</p>
              <p>Your answer: <span className="font-semibold">{userAnswers[index] || "Not answered"}</span></p>
              <p>Correct answer: <span className="font-semibold">{q.correctAnswer}</span></p>
              {userAnswers[index] !== q.correctAnswer && (
                  <p className="mt-2 text-sm text-gray-700 bg-gray-100 p-2 rounded"><strong>Explanation:</strong> {q.explanation}</p>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-8 space-x-4">
            <button onClick={onBack} className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700">Back to Prep Options</button>
            <button onClick={fetchExam} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700">Start New Exam</button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div>
        <button onClick={onBack} className="flex items-center text-indigo-600 hover:underline mb-4">
            <FiChevronLeft className="mr-1" />
            Back to Prep Options
        </button>

        <div className="p-6 bg-white rounded-lg shadow-lg">
            <div className="mb-4">
                <p className="text-sm text-gray-500">{`Question ${currentQuestionIndex + 1} of ${questions.length}`}</p>
                <h2 className="text-xl font-bold mt-1">{currentQuestion?.question}</h2>
            </div>

            <div className="space-y-3">
                {currentQuestion?.options.map((option, index) => (
                    <div 
                        key={index}
                        onClick={() => handleAnswerSelect(option)}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            userAnswers[currentQuestionIndex] === option 
                            ? 'bg-indigo-100 border-indigo-500' 
                            : 'hover:bg-gray-50'
                        }`}
                    >
                        {option}
                    </div>
                ))}
            </div>

            <div className="flex justify-between mt-8">
                <button onClick={handlePrev} disabled={currentQuestionIndex === 0} className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50">Previous</button>
                {currentQuestionIndex === questions.length - 1 ? (
                    <button onClick={handleSubmit} className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Finish Exam</button>
                ) : (
                    <button onClick={handleNext} className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Next</button>
                )}
            </div>
        </div>
    </div>
  );
};

export default MockExam; 