import React, { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, FileText } from 'lucide-react';
import { ResumeData, ResumePage } from '../../types/resume';
import { ResumeCanvasRenderer } from '../../utils/canvasRenderer';

interface ResumeCanvasProps {
  resumeData: ResumeData;
  currentPageIndex: number;
  setTotalPages: (n: number) => void;
  templateId: string;
  accentColor?: string;
}

export const ResumeCanvas: React.FC<ResumeCanvasProps> = ({ resumeData, currentPageIndex, setTotalPages, templateId, accentColor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState<ResumeCanvasRenderer | null>(null);
  const [pages, setPages] = useState<ResumePage[]>([]);

  useEffect(() => {
    if (canvasRef.current) {
      // Pass templateId and accentColor to the renderer (to be used in next step)
      const newRenderer = new ResumeCanvasRenderer(canvasRef.current, templateId, accentColor);
      setRenderer(newRenderer);
    }
  }, [templateId, accentColor]);

  useEffect(() => {
    if (renderer) {
      const generatedPages = renderer.renderPages(resumeData);
      setPages(generatedPages);
      setTotalPages(generatedPages.length);
      // Render the current page
      if (generatedPages.length > 0) {
        renderer.renderPage(resumeData, currentPageIndex);
      }
    }
  }, [renderer, resumeData, currentPageIndex, setTotalPages]);

  useEffect(() => {
    if (renderer && pages.length > 0) {
      renderer.renderPage(resumeData, currentPageIndex);
    }
  }, [currentPageIndex, renderer, resumeData, pages]);

  useEffect(() => {
    setTotalPages(pages.length);
  }, [pages, setTotalPages]);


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
    <div
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        padding: '16px', // reduce padding to minimal
        minHeight: '100vh',
        overflow: 'auto',
      }}
    >
      <canvas
        ref={canvasRef}
        width={794}
        height={1123}
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          aspectRatio: '794 / 1123',
          background: '#fff',
          display: 'block',
          margin: 'auto',
          boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
          borderRadius: 6,
        }}
      />
    </div>
  );
};
