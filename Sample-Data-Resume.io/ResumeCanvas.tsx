import React, { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, FileText } from 'lucide-react';
import { ResumeData, ResumePage } from '../types/resume';
import { ResumeCanvasRenderer } from '../utils/canvasRenderer';

interface ResumeCanvasProps {
  resumeData: ResumeData;
}

export const ResumeCanvas: React.FC<ResumeCanvasProps> = ({ resumeData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState<ResumeCanvasRenderer | null>(null);
  const [pages, setPages] = useState<ResumePage[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  useEffect(() => {
    if (canvasRef.current) {
      const newRenderer = new ResumeCanvasRenderer(canvasRef.current);
      setRenderer(newRenderer);
    }
  }, []);

  useEffect(() => {
    if (renderer) {
      const generatedPages = renderer.renderPages(resumeData);
      setPages(generatedPages);
      
      // Render the current page
      if (generatedPages.length > 0) {
        renderer.renderPage(resumeData, currentPageIndex);
      }
    }
  }, [renderer, resumeData]);

  useEffect(() => {
    if (renderer && pages.length > 0) {
      renderer.renderPage(resumeData, currentPageIndex);
    }
  }, [currentPageIndex, renderer, resumeData, pages]);

  const handlePreviousPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const handleDownload = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `resume-page-${currentPageIndex + 1}.png`;
      link.href = canvasRef.current.toDataURL('image/png', 1.0);
      link.click();
    }
  };

  const handleDownloadAll = () => {
    if (renderer && pages.length > 0) {
      pages.forEach((_, index) => {
        renderer.renderPage(resumeData, index);
        setTimeout(() => {
          if (canvasRef.current) {
            const link = document.createElement('a');
            link.download = `resume-page-${index + 1}.png`;
            link.href = canvasRef.current.toDataURL('image/png', 1.0);
            link.click();
          }
        }, index * 100);
      });
      
      // Return to current page
      setTimeout(() => {
        if (renderer) {
          renderer.renderPage(resumeData, currentPageIndex);
        }
      }, pages.length * 100);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Eye className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-800">Resume Preview</h2>
          {pages.length > 1 && (
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {pages.length} pages
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Page Navigation */}
          {pages.length > 1 && (
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePreviousPage}
                disabled={currentPageIndex === 0}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center space-x-1">
                {pages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPageIndex(index)}
                    className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                      currentPageIndex === index
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              
              <button
                onClick={handleNextPage}
                disabled={currentPageIndex === pages.length - 1}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          
          {/* Download Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              title="Download current page"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Page</span>
            </button>
            
            {pages.length > 1 && (
              <button
                onClick={handleDownloadAll}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                title="Download all pages"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">All Pages</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="flex justify-center">
        <div className="bg-gray-100 p-4 rounded-lg">
          <canvas
            ref={canvasRef}
            className="bg-white shadow-lg rounded"
          />
        </div>
      </div>

      {/* Page Info */}
      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div>
          Canvas-based rendering • A4 format (794×1123px) • Professional layout
        </div>
        {pages.length > 1 && (
          <div className="flex items-center space-x-2">
            <span>Page {currentPageIndex + 1} of {pages.length}</span>
            <div className="w-24 bg-gray-200 rounded-full h-1">
              <div 
                className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                style={{ width: `${((currentPageIndex + 1) / pages.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Debug Info (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-600">
          <div className="font-medium mb-1">Debug Info:</div>
          <div>Total Pages: {pages.length}</div>
          <div>Current Page: {currentPageIndex + 1}</div>
          {pages[currentPageIndex] && (
            <div>Page Height: {pages[currentPageIndex].totalHeight}px</div>
          )}
        </div>
      )}
    </div>
  );
};