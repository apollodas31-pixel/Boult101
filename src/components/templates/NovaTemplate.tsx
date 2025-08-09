import React from 'react';
import { TemplateProps } from '../../types/template';

// --- SVG Icons for the template ---
const PhoneIcon = ({ scale }: { scale: number }) => (
  <svg width={12 * scale} height={12 * scale} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const MailIcon = ({ scale }: { scale: number }) => (
    <svg width={12 * scale} height={12 * scale} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>
    </svg>
);

const LinkedinIcon = ({ scale }: { scale: number }) => (
    <svg width={12 * scale} height={12 * scale} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>
    </svg>
);

const LocationIcon = ({ scale }: { scale: number }) => (
    <svg width={12 * scale} height={12 * scale} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>
    </svg>
);

// --- Main Template Component ---
export const NovaTemplate: React.FC<TemplateProps> = ({ resume, scale = 1 }) => {
  const {
    personalDetails,
    summary,
    employmentHistory,
    education,
    skills,
    accentColor,
    certifications,
    projects,
    hobbies,
    languages,
  } = resume as any;

  const theme = accentColor || '#2563eb'; // blue-600
  const sidebarBg = '#0f172a'; // slate-900
  const sidebarTextColor = '#cbd5e1'; // slate-300
  const mainTextColor = '#374151'; // slate-700
  const fontFamily = resume.fontSettings?.primary || 'Inter, sans-serif';

  const SidebarSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <section style={{ display: 'flex', flexDirection: 'column', gap: `${8 * scale}px` }}>
      <h3 style={{ margin: 0, fontSize: `${11 * scale}px`, color: '#ffffff', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', paddingBottom: `${4*scale}px`, borderBottom: `1px solid ${sidebarTextColor}` }}>{title}</h3>
      {children}
    </section>
  );

  const MainSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <section style={{ display: 'flex', flexDirection: 'column', gap: `${12 * scale}px` }}>
      <h2 style={{ margin: 0, fontSize: `${14 * scale}px`, color: '#111827', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', paddingBottom: `${6*scale}px`, borderBottom: `2px solid #e5e7eb` }}>{title}</h2>
      {children}
    </section>
  );

  return (
    <div style={{ display: 'flex', width: `${(8.5 * 96) * scale}px`, minHeight: `${(11 * 96) * scale}px`, background: '#ffffff', fontFamily, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      {/* Main Content (Left) */}
      <main style={{ flex: '1 1 70%', padding: `${40 * scale}px`, color: mainTextColor, boxSizing: 'border-box' }}>
        {/* Header */}
        <header style={{ marginBottom: `${32 * scale}px` }}>
          <h1 style={{ margin: 0, fontSize: `${32 * scale}px`, fontWeight: 800, color: '#111827' }}>
            {[personalDetails.firstName, personalDetails.lastName].filter(Boolean).join(' ')}
          </h1>
          <h2 style={{ margin: `0 0 ${12 * scale}px 0`, fontSize: `${16 * scale}px`, fontWeight: 500, color: theme }}>
            {personalDetails.jobTitle}
          </h2>
          <div style={{ display: 'flex', gap: `${16 * scale}px`, flexWrap: 'wrap', fontSize: `${10 * scale}px`, color: '#4b5563' }}>
            {personalDetails.phone && <span style={{display: 'flex', alignItems: 'center', gap: `${4*scale}px`}}><PhoneIcon scale={scale} /> {personalDetails.phone}</span>}
            {personalDetails.email && <span style={{display: 'flex', alignItems: 'center', gap: `${4*scale}px`}}><MailIcon scale={scale} /> {personalDetails.email}</span>}
            {personalDetails.linkedin && <span style={{display: 'flex', alignItems: 'center', gap: `${4*scale}px`}}><LinkedinIcon scale={scale} /> {personalDetails.linkedin}</span>}
            {personalDetails.city && <span style={{display: 'flex', alignItems: 'center', gap: `${4*scale}px`}}><LocationIcon scale={scale} /> {[personalDetails.city, personalDetails.country].filter(Boolean).join(', ')}</span>}
          </div>
        </header>

        {/* Summary */}
        {summary && <MainSection title="Summary"><p style={{ margin: 0, fontSize: `${11 * scale}px`, lineHeight: 1.6 }}>{summary}</p></MainSection>}

        {/* Experience */}
        {employmentHistory && employmentHistory.length > 0 && (
          <MainSection title="Experience">
            {employmentHistory.map((job: any, idx: number) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: `${4 * scale}px` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h3 style={{ margin: 0, fontSize: `${12 * scale}px`, fontWeight: 600, color: '#1f2937' }}>{job.position}</h3>
                  <span style={{ fontSize: `${10 * scale}px`, color: '#6b7280' }}>{job.startDate} - {job.endDate || 'Present'}</span>
                </div>
                <h4 style={{ margin: 0, fontSize: `${11 * scale}px`, fontWeight: 500, color: theme }}>{job.company}, {job.city}</h4>
                <ul style={{ margin: 0, paddingLeft: `${16 * scale}px`, fontSize: `${11 * scale}px`, lineHeight: 1.6 }}>
                  {(job.description || '').split('\n').map((line:string, i:number) => line && <li key={i}>{line}</li>)}
                </ul>
              </div>
            ))}
          </MainSection>
        )}
        
        {/* Education */}
        {education && education.length > 0 && (
            <MainSection title="Education">
                {education.map((edu: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: `${2 * scale}px` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <h3 style={{ margin: 0, fontSize: `${12 * scale}px`, fontWeight: 600, color: '#1f2937' }}>{edu.degree}</h3>
                            <span style={{ fontSize: `${10 * scale}px`, color: '#6b7280' }}>{edu.startDate} - {edu.endDate}</span>
                        </div>
                        <h4 style={{ margin: 0, fontSize: `${11 * scale}px`, fontWeight: 500, color: theme }}>{edu.institution}, {edu.city}</h4>
                    </div>
                ))}
            </MainSection>
        )}

      </main>

      {/* Sidebar (Right) */}
      <aside style={{ flex: '0 0 30%', background: sidebarBg, color: sidebarTextColor, padding: `${40 * scale}px`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: `${24 * scale}px` }}>
        {personalDetails.photo && <img src={personalDetails.photo} alt="profile" style={{ width: `${120 * scale}px`, height: `${120 * scale}px`, borderRadius: '50%', objectFit: 'cover', alignSelf: 'center' }} />}
        
        {/* Key Achievements */}
        {projects && projects.length > 0 && (
          <SidebarSection title="Key Achievements">
            <div style={{ display: 'flex', flexDirection: 'column', gap: `${12 * scale}px`, fontSize: `${10 * scale}px` }}>
              {projects.map((p: any, idx: number) => (
                <div key={idx} style={{ display: 'flex', gap: `${8 * scale}px` }}>
                  <span style={{color: theme}}>★</span>
                  <div>
                    <h4 style={{ margin: 0, color: '#f1f5f9', fontSize: `${11*scale}px` }}>{p.name}</h4>
                    <p style={{ margin: 0, lineHeight: 1.5 }}>{p.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </SidebarSection>
        )}

        {/* Skills */}
        {skills && skills.length > 0 && (
          <SidebarSection title="Skills">
            <p style={{ margin: 0, fontSize: `${11 * scale}px`, lineHeight: 1.6 }}>{skills.map((s:any) => s.name).join(', ')}</p>
          </SidebarSection>
        )}

        {/* Courses */}
        {certifications && certifications.length > 0 && (
          <SidebarSection title="Courses">
            <div style={{ display: 'flex', flexDirection: 'column', gap: `${8 * scale}px`, fontSize: `${10 * scale}px` }}>
              {certifications.map((c: any, idx: number) => (
                <div key={idx}>
                  <h4 style={{ margin: 0, color: '#f1f5f9', fontSize: `${11*scale}px` }}>{c.name}</h4>
                  <p style={{ margin: 0, lineHeight: 1.5 }}>{c.issuer}</p>
                </div>
              ))}
            </div>
          </SidebarSection>
        )}
        
        {/* Languages */}
        {languages && languages.length > 0 && (
            <SidebarSection title="Languages">
                <div style={{ display: 'flex', flexDirection: 'column', gap: `${4 * scale}px`, fontSize: `${11 * scale}px` }}>
                    {languages.map((lang: any, idx: number) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{lang.name}</span>
                            <span style={{color: '#94a3b8'}}>{lang.proficiency}</span>
                        </div>
                    ))}
                </div>
            </SidebarSection>
        )}

      </aside>
    </div>
  );
};

export default NovaTemplate;
