import React, { useState, useEffect, useRef } from 'react';
import geminiService from '../../services/geminiService';
import { FiLoader, FiChevronLeft, FiDownload } from 'react-icons/fi';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Certification {
  name: string;
}

interface StudyMaterialsProps {
  cert: Certification;
  blueprint: any;
  onBack: () => void;
}

const StudyMaterials: React.FC<StudyMaterialsProps> = ({ cert, blueprint, onBack }) => {
  const [studyPlan, setStudyPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const planRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!blueprint) {
      setLoading(false);
      setError("Blueprint data is not available. Cannot generate a study plan.");
      return;
    }

    const fetchStudyPlan = async () => {
      setLoading(true);
      setError(null);
      try {
        const blueprintString = JSON.stringify(blueprint.sections, null, 2);
        const prompt = `Based on the following certification blueprint sections for "${cert.name}", generate a comprehensive, week-by-week study plan that covers **every single topic** listed in the blueprint.

Blueprint Sections:
${blueprintString}

Structure the output as a JSON object. This object should have a "weeklyPlan" key, which is an array of weekly-plan objects.
Each weekly-plan object should logically group related topics and contain:
1. "week": The week number (e.g., 1, 2, 3...).
2. "title": A descriptive title for the week's focus (e.g., "Week 1: Core Infrastructure and Identity").
3. "topics": An array of topic-material objects.

**Crucially, you must create one topic-material object for each and every topic present in the provided blueprint.**

Each topic-material object must contain:
1.  "topicName": The name of the topic from the blueprint.
2.  "summary": A detailed, multi-paragraph explanation of the key concepts for this topic.
3.  "resources": An array of 2-3 JSON objects, where each object has a "title" and a real, working "url" pointing to a high-quality study resource (e.g., official documentation, an in-depth article, or a video tutorial).
4.  "practiceTask": A small, practical task or question to reinforce learning for this specific topic.

Ensure the final JSON is well-formed and complete.`;
        const result = await geminiService.generateText(prompt);
        const parsedPlan = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
        setStudyPlan(parsedPlan);
      } catch (err) {
        console.error("Error generating study plan:", err);
        setError("Failed to generate the study plan. The AI model might be busy or the blueprint format was unexpected. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudyPlan();
  }, [cert, blueprint]);

  const downloadPdf = () => {
    const input = planRef.current;
    if (input) {
      html2canvas(input, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        const width = pdfWidth;
        const height = width / ratio;

        let position = 0;
        let heightLeft = height;

        pdf.addImage(imgData, 'PNG', 0, position, width, height);
        heightLeft -= pdfHeight;

        while (heightLeft > 0) {
          position = heightLeft - height;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, width, height);
          heightLeft -= pdfHeight;
        }
        
        pdf.save(`${cert.name.replace(/\s+/g, '_')}_Study_Plan.pdf`);
      });
    }
  };


  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center p-10">
          <FiLoader className="animate-spin text-4xl text-green-600" />
          <p className="mt-4 text-lg text-gray-600">Generating your weekly study plan...</p>
        </div>
      );
    }

    if (error) {
      return <div className="p-6 bg-red-50 text-red-700 rounded-lg">{error}</div>;
    }

    if (!studyPlan || !studyPlan.weeklyPlan) {
      return <div className="p-6 text-center text-gray-500">Could not display the study plan.</div>;
    }

    return (
      <div ref={planRef} className="p-8 bg-white rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Comprehensive Study Plan: {cert.name}</h2>
        {studyPlan.weeklyPlan.map((week: any, index: number) => (
          <div key={index} className="mb-8">
            <h3 className="text-2xl font-semibold text-indigo-700 bg-indigo-50 p-3 rounded-t-lg border-b-2 border-indigo-200">{week.title}</h3>
            <div className="border border-t-0 rounded-b-lg p-4">
              {week.topics.map((topic: any, topicIndex: number) => (
                <div key={topicIndex} className="mb-6 p-4 border rounded-md bg-white">
                  <h4 className="font-bold text-xl text-gray-800">{topic.topicName}</h4>
                  
                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-700 text-lg mb-2">Key Concepts Summary</h5>
                    <div className="prose prose-indigo max-w-none text-gray-600 space-y-2">
                      {topic.summary.split('\n').map((paragraph: string, i: number) => <p key={i}>{paragraph}</p>)}
                    </div>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-700 text-lg mb-2">Recommended Resources</h5>
                    <ul className="list-disc list-inside text-gray-600 space-y-2 mt-1">
                      {topic.resources.map((res: { title: string; url: string; }, i: number) => (
                        <li key={i}>
                          <strong>{res.title}:</strong>{' '}
                          <a href={res.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {res.url}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                   <div className="mt-4">
                    <h5 className="font-semibold text-gray-700 text-lg mb-2">Practice Task</h5>
                    <p className="text-gray-600 bg-gray-50 p-4 rounded-md mt-1 font-mono">{topic.practiceTask}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <button onClick={onBack} className="flex items-center text-indigo-600 hover:underline text-lg">
          <FiChevronLeft className="mr-1" />
          Back to Prep Options
        </button>
        <button onClick={downloadPdf} className="flex items-center px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition">
          <FiDownload className="mr-2" />
          Download as PDF
        </button>
      </div>
      {renderContent()}
    </div>
  );
};

export default StudyMaterials; 