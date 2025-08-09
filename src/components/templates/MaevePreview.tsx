import React, { useRef, useEffect } from 'react';
import { TemplateProps } from '../../types/template';
import { ResumeData } from '../../types/resume';
import { ModernChicTemplate } from './MaeveTemplate';

/**
 * MaevePreview – React wrapper around ModernChicTemplate so that the existing
 * template selector (which expects a React component) can still render a
 * preview image when the user chooses the "Maeve" template.
 */
const MaevePreview: React.FC<TemplateProps> = ({ resume, scale = 1 }) => {
  const [pageImages, setPageImages] = React.useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Fixed A4 size at 72 dpi (roughly 595×842 px)
    canvas.width = 595;
    canvas.height = 842;

    // Very lightweight mapping from the rich Resume type to the flat ResumeData
    // used by ModernChicTemplate. This is only for preview purposes, so we
    // ignore many optional fields and perform simple safety fallbacks.
    const personal = (resume as any).personalDetails || {};
    const rd: ResumeData = {
      personalInfo: {
        fullName: [personal.firstName, personal.lastName].filter(Boolean).join(' '),
        email: personal.email || '',
        phone: personal.phone || '',
        location: personal.address || '',
        website: personal.website || '',
        linkedin: personal.linkedin || '',
        photo: personal.photo || '',
        jobTitle: personal.jobTitle || '',
        city: personal.city || '',
        country: personal.country || '',
      },
      summary: (resume as any).summary || '',
      workExperience: ((resume as any).employmentHistory || []).map((job: any) => ({
        position: job.jobTitle || '',
        company: job.employer || '',
        startDate: job.startDate || '',
        endDate: job.endDate || '',
        description: job.description
          ? job.description.split(/\n|•|\*/).map((s: string) => s.trim()).filter(Boolean)
          : [],
        location: job.city || '',
      })),
      education: ((resume as any).education || []).map((edu: any) => ({
        degree: edu.degree || '',
        field: edu.description || '',
        institution: edu.school || edu.institution || '',
        startDate: edu.startDate || '',
        endDate: edu.endDate || '',
        gpa: edu.gpa || '',
      })),
      skills: ((resume as any).skills || []).map((skill: any) => ({
        name: skill.name || '',
        level: skill.level || '',
      })),
      certifications: [],
      projects: [],
      internships: [],
      hobbies: [],
      languages: [],
      customSections: [],
    };

    (async () => {
      const renderer = new ModernChicTemplate(canvas, rd);
      const canvases = await renderer.renderAllPages();
      const images = canvases.map(c => c.toDataURL());
      setPageImages(images);
    })();
  }, [resume]);

  return (
    <div style={{ width: 595 * scale, background: '#f4f4f4' }}>
      {pageImages.length > 0 ? (
        pageImages.map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`Resume page ${idx + 1}`}
            style={{
              width: 595 * scale,
              height: 842 * scale,
              display: 'block',
              marginBottom: 24,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          />
        ))
      ) : (
        <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', display: 'block' }} />
      )}
    </div>
  );
};

export default MaevePreview;
