import { ResumeData, CanvasSection, ResumePage } from '../types/resume';

export class ResumeCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private readonly PAGE_WIDTH = 794;
  private readonly PAGE_HEIGHT = 1123;
  private readonly PADDING = 40;
  private readonly CONTENT_WIDTH = this.PAGE_WIDTH - (this.PADDING * 2);
  private readonly SECTION_SPACING = 30;
  private readonly LINE_HEIGHT = 20;

  private templateId: string;
  private accentColor?: string;

  constructor(canvas: HTMLCanvasElement, templateId: string, accentColor?: string) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.templateId = templateId;
    this.accentColor = accentColor;
    this.setupCanvas();
  }

  private setupCanvas() {
    this.canvas.width = this.PAGE_WIDTH;
    this.canvas.height = this.PAGE_HEIGHT;
    this.canvas.style.width = '100%';
    this.canvas.style.height = 'auto';
    this.canvas.style.maxWidth = '794px';
    this.canvas.style.border = '1px solid #e5e7eb';
    this.canvas.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    this.canvas.style.backgroundColor = '#ffffff';
  }

  public renderPages(resumeData: ResumeData): ResumePage[] {
    const pages = this.paginateContent(resumeData);
    return pages;
  }

  public renderPage(resumeData: ResumeData, pageIndex: number = 0): ResumePage[] {
    const pages = this.paginateContent(resumeData);
    
    if (pages[pageIndex]) {
      this.drawPage(pages[pageIndex]);
    }
    
    return pages;
  }

  private paginateContent(resumeData: ResumeData): ResumePage[] {
    const sections = this.prepareSections(resumeData);
    const pages: ResumePage[] = [];
    let currentPageSections: CanvasSection[] = [];
    let currentY = this.PADDING;

    for (const section of sections) {
      const sectionHeight = this.measureSectionHeight(section);
      const availableHeight = this.PAGE_HEIGHT - this.PADDING;
      
      // Check if section fits on current page
      if (currentY + sectionHeight > availableHeight && currentPageSections.length > 0) {
        // Finalize current page
        pages.push({
          sections: currentPageSections.map((s, index) => ({
            ...s,
            y: index === 0 ? this.PADDING : currentPageSections[index - 1].y + currentPageSections[index - 1].height + this.SECTION_SPACING
          })),
          totalHeight: currentY
        });
        
        // Start new page
        currentPageSections = [{ ...section, y: this.PADDING, height: sectionHeight }];
        currentY = this.PADDING + sectionHeight + this.SECTION_SPACING;
      } else {
        // Add to current page
        currentPageSections.push({ ...section, y: currentY, height: sectionHeight });
        currentY += sectionHeight + this.SECTION_SPACING;
      }
    }

    // Add final page if it has content
    if (currentPageSections.length > 0) {
      // Recalculate Y positions for final page
      let finalY = this.PADDING;
      const finalSections = currentPageSections.map(section => {
        const updatedSection = { ...section, y: finalY };
        finalY += section.height + this.SECTION_SPACING;
        return updatedSection;
      });
      
      pages.push({
        sections: finalSections,
        totalHeight: finalY
      });
    }

    return pages;
  }

  private prepareSections(resumeData: ResumeData): CanvasSection[] {
    const sections: CanvasSection[] = [];

    // Header section
    sections.push({
      type: 'header',
      content: resumeData.personalInfo,
      height: 0,
      y: 0
    });

    // Summary section
    if (resumeData.summary?.trim()) {
      sections.push({
        type: 'summary',
        content: resumeData.summary,
        height: 0,
        y: 0
      });
    }

    // Work Experience
    if (resumeData.workExperience.length > 0) {
      sections.push({
        type: 'experience',
        content: resumeData.workExperience,
        height: 0,
        y: 0
      });
    }

    // Education
    if (resumeData.education.length > 0) {
      sections.push({
        type: 'education',
        content: resumeData.education,
        height: 0,
        y: 0
      });
    }

    // Skills
    if (resumeData.skills.length > 0) {
      sections.push({
        type: 'skills',
        content: resumeData.skills,
        height: 0,
        y: 0
      });
    }

    // Certifications
    if (resumeData.certifications && resumeData.certifications.length > 0) {
      sections.push({
        type: 'certifications',
        content: resumeData.certifications,
        height: 0,
        y: 0
      });
    }

    // Projects
    if (resumeData.projects && resumeData.projects.length > 0) {
      sections.push({
        type: 'projects',
        content: resumeData.projects,
        height: 0,
        y: 0
      });
    }

    // Internships
    if (resumeData.internships && resumeData.internships.length > 0) {
      sections.push({
        type: 'internships',
        content: resumeData.internships,
        height: 0,
        y: 0
      });
    }

    // Languages
    if (resumeData.languages && resumeData.languages.length > 0) {
      sections.push({
        type: 'languages',
        content: resumeData.languages,
        height: 0,
        y: 0
      });
    }

    // Hobbies
    if (resumeData.hobbies && resumeData.hobbies.length > 0) {
      sections.push({
        type: 'hobbies',
        content: resumeData.hobbies,
        height: 0,
        y: 0
      });
    }

    // Custom Sections
    if (resumeData.customSections && resumeData.customSections.length > 0) {
      resumeData.customSections.forEach(cs => {
        sections.push({
          type: 'custom',
          content: cs,
          height: 0,
          y: 0
        });
      });
    }

    return sections;
  }

  private measureSectionHeight(section: CanvasSection): number {
    switch (section.type) {
      case 'header':
        return this.measureHeaderHeight(section.content);
      case 'summary':
        return this.measureSummaryHeight(section.content);
      case 'experience':
        return this.measureExperienceHeight(section.content);
      case 'education':
        return this.measureEducationHeight(section.content);
      case 'skills':
        return this.measureSkillsHeight(section.content);
      case 'certifications':
        return this.measureStandardListHeight(section.content);
      case 'projects':
        return this.measureStandardListHeight(section.content);
      case 'internships':
        return this.measureStandardListHeight(section.content);
      case 'languages':
        return this.measureLanguagesHeight(section.content);
      case 'hobbies':
        return this.measureBulletListHeight(section.content);
      case 'custom':
        return this.measureCustomSectionHeight(section.content);
      default:
        return 50;
    }
  }

  private measureHeaderHeight(personalInfo: any): number {
    let height = 0;
    const usableWidth = personalInfo.photo ? this.CONTENT_WIDTH - 96 - 10 : this.CONTENT_WIDTH;

    // Name lines
    const nameLines = this.wrapText(personalInfo.fullName || '', usableWidth, "700 28px 'Inter', Arial, sans-serif");
    height += nameLines.length * 38;

    // Job title lines
    if (personalInfo.jobTitle) {
      const jobLines = this.wrapText(personalInfo.jobTitle, usableWidth, "500 18px 'Inter', Arial, sans-serif");
      height += jobLines.length * 24 + 4;
    }

    // Contact info lines (wrap-aware)
    const contactParts: string[] = [];
    if (personalInfo.email) contactParts.push(`✉ ${personalInfo.email}`);
    if (personalInfo.phone) contactParts.push(`☎ ${personalInfo.phone}`);
    if (personalInfo.location || personalInfo.city || personalInfo.country) {
      const locText = [personalInfo.location, [personalInfo.city, personalInfo.country].filter(Boolean).join(', ')].filter(Boolean).join(', ');
      contactParts.push(`📍 ${locText}`);
    }
    if (personalInfo.website) contactParts.push(`🌐 ${personalInfo.website}`);
    if (personalInfo.linkedin) contactParts.push(`in ${personalInfo.linkedin}`);
    const contactLines = this.wrapSegments(contactParts, '  |  ', usableWidth, '15px Arial');
    height += contactLines.length * 18 + 12;

    // Divider spacing
    height += 15;

    // Ensure space for photo if taller
    const photoHeight = personalInfo.photo ? 96 : 0;
    height = Math.max(height, photoHeight);

    return height;
  }

  private measureSummaryHeight(summary: string): number {
    if (!summary?.trim()) return 0;
    
    const lines = this.wrapText(summary, this.CONTENT_WIDTH, '14px Arial');
    // Section title: 25px + content lines * 20px + bottom spacing: 10px
    return 25 + (lines.length * this.LINE_HEIGHT) + 10;
  }

  private measureExperienceHeight(experiences: any[]): number {
    if (!experiences.length) return 0;

    let total = 25; // Section title height

    experiences.forEach((exp: any, idx: number) => {
      // Position lines
      const positionLines = this.wrapText(exp.position, this.CONTENT_WIDTH, 'bold 15px Arial');
      total += positionLines.length * 20 + 5; // extra margin below position block

      // Company lines
      if (exp.company) {
        const companyLines = this.wrapText(exp.company, this.CONTENT_WIDTH, '14px Arial');
        total += companyLines.length * 20;
      }

      // Description bullet lines
      if (exp.description && exp.description.length) {
        exp.description.forEach((desc: string) => {
          const lines = this.wrapText(desc, this.CONTENT_WIDTH - 24, '13px Arial');
          total += lines.length * 18;
        });
      }

      // Spacing between experiences (except last)
      if (idx < experiences.length - 1) total += 20;
    });

    return total + 10; // Bottom padding
  }

  private measureEducationHeight(education: any[]): number {
    if (!education.length) return 0;
    
    let totalHeight = 25; // Section title
    
    education.forEach((_edu, index) => {
      // Degree + institution: 50px
      // Spacing between entries
      const entrySpacing = index < education.length - 1 ? 15 : 0;
      
      totalHeight += 50 + entrySpacing;
    });
    
    return totalHeight + 10; // Bottom spacing
  }

  private measureSkillsHeight(skills: any[]): number {
    if (!skills.length) return 0;
    
    const skillsPerRow = 3;
    const rows = Math.ceil(skills.length / skillsPerRow);
    // Section title: 25px + rows * 25px + bottom spacing: 10px
    return 25 + (rows * 25) + 10;
  }

  /**
   * Measure height for the Languages section, using a fixed 3-per-row grid
   * to match the drawLanguages rendering logic.
   * Includes section title (25px), each row (25px), and 10px bottom spacing.
   */
  private measureLanguagesHeight(languages: any[]): number {
    if (!languages || languages.length === 0) return 0;

    const perRow = 3;
    const rows = Math.ceil(languages.length / perRow);

    return 25 + (rows * 25) + 10;
  }

  private drawPage(page: ResumePage) {
    // Clear canvas with white background
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.PAGE_WIDTH, this.PAGE_HEIGHT);

    // Draw each section
    for (const section of page.sections) {
      this.drawSection(section);
    }
  }

  private drawSection(section: CanvasSection) {
    switch (section.type) {
      case 'header':
        this.drawHeader(section);
        break;
      case 'summary':
        this.drawSummary(section);
        break;
      case 'experience':
        this.drawExperience(section);
        break;
      case 'education':
        this.drawEducation(section);
        break;
      case 'skills':
        this.drawSkills(section);
        break;
      case 'certifications':
        this.drawCertifications(section);
        break;
      case 'projects':
        this.drawProjects(section);
        break;
      case 'internships':
        this.drawInternships(section);
        break;
      case 'languages':
        this.drawLanguages(section);
        break;
      case 'hobbies':
        this.drawHobbies(section);
        break;
      case 'custom':
        this.drawCustomSection(section);
        break;
    }
  }

  private drawHeader(section: CanvasSection) {
    const { fullName, jobTitle, email, phone, location, city, country, website, linkedin, photo } = section.content;
    let y = section.y;

    if (this.templateId === 'toronto') {
      const themeColor = this.accentColor || '#2563eb';

      // Optionally draw profile photo on the right (Toronto style)
      const photoSize = 96; // ~1.2in at 96 DPI
      if (photo) {
        const img = new Image();
        img.src = photo;
        img.onload = () => {
          const xPos = this.PAGE_WIDTH - this.PADDING - photoSize;
          const yPos = section.y;

          // Draw photo
          this.ctx.drawImage(img, xPos, yPos, photoSize, photoSize);

          // Border (2 px)
          this.ctx.strokeStyle = themeColor;
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(xPos, yPos, photoSize, photoSize);
        };
      }

      // Name
      const usableWidth = photo ? this.CONTENT_WIDTH - 96 - 10 : this.CONTENT_WIDTH;
      const nameLines = this.wrapText(fullName, usableWidth, "700 28px 'Inter', Arial, sans-serif");
      nameLines.forEach((line, idx) => {
        this.ctx.font = "700 28px 'Inter', Arial, sans-serif";
        this.ctx.fillStyle = themeColor;
        this.ctx.textAlign = 'left';
        this.ctx.fillText(line, this.PADDING, y + 35);
        y += idx === 0 ? 38 : 32; // main line bigger leading, subsequent slightly less
      });

      // Job title
      if (jobTitle) {
        const jobLines = this.wrapText(jobTitle, usableWidth, "500 18px 'Inter', Arial, sans-serif");
        jobLines.forEach((line) => {
          this.ctx.font = "500 18px 'Inter', Arial, sans-serif";
          this.ctx.fillStyle = '#4b5563';
          this.ctx.fillText(line, this.PADDING, y + 24);
          y += 24;
        });
        y += 4;
      }

      // Contact info with wrapping
      this.ctx.font = "500 15px 'Inter', Arial, sans-serif";
      this.ctx.fillStyle = '#6b7280';
      const parts: string[] = [];
      if (email) parts.push(`✉ ${email}`);
      if (phone) parts.push(`☎ ${phone}`);
      if (location || city || country) {
        const locText = [location, [city, country].filter(Boolean).join(', ')].filter(Boolean).join(', ');
        parts.push(`📍 ${locText}`);
      }
      if (website) parts.push(`🌐 ${website}`);
      if (linkedin) parts.push(`in ${linkedin}`);

      const linesContact = this.wrapSegments(parts, '  |  ', usableWidth, "500 15px 'Inter', Arial, sans-serif");
      linesContact.forEach((line) => {
        this.ctx.fillText(line, this.PADDING, y + 18);
        y += 18;
      });
      y += 10;

      // Divider
      this.ctx.strokeStyle = themeColor;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(this.PADDING, y + 5);
      this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 5);
      this.ctx.stroke();
      y += 15;
    } else {
      // Default style (legacy)
      this.ctx.font = 'bold 28px Arial';
      this.ctx.fillStyle = '#1f2937';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(fullName, this.PADDING, y + 35);
      y += 45;

      this.ctx.font = '14px Arial';
      this.ctx.fillStyle = '#6b7280';
      const contactInfo = [email, phone, location, website, linkedin].filter(Boolean);
      const contactText = contactInfo.join('  ');
      this.ctx.fillText(contactText, this.PADDING, y + 15);
      y += 25;

      this.ctx.strokeStyle = '#e5e7eb';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(this.PADDING, y + 5);
      this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 5);
      this.ctx.stroke();
    }
  }

  private drawSummary(section: CanvasSection) {
    let y = section.y;

  const themeColor = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';

  // Section title
  if (this.templateId === 'toronto') {
    this.ctx.font = "600 16px 'Inter', Arial, sans-serif";
    this.ctx.fillStyle = themeColor;
  } else {
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
  }
  this.ctx.textAlign = 'left';
  this.ctx.fillText('PROFESSIONAL SUMMARY', this.PADDING, y + 20);
  // Divider line for Toronto
  if (this.templateId === 'toronto') {
    this.ctx.globalAlpha = 0.25;
    this.ctx.strokeStyle = themeColor;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(this.PADDING, y + 25);
    this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 25);
    this.ctx.stroke();
    this.ctx.globalAlpha = 1;
  }
  y += 35;

    // Summary text
    this.ctx.font = '14px Arial';
    this.ctx.fillStyle = '#374151';
    const lines = this.wrapText(section.content, this.CONTENT_WIDTH, '14px Arial');
    
    for (const line of lines) {
      this.ctx.fillText(line, this.PADDING, y + 15);
      y += this.LINE_HEIGHT;
    }
  }

  private drawExperience(section: CanvasSection) {
  let y = section.y;

  // ---------------- Section title -----------------
  const themeColorExp = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';
  if (this.templateId === 'toronto') {
    this.ctx.font = "600 16px 'Inter', Arial, sans-serif";
    this.ctx.fillStyle = themeColorExp;
  } else {
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
  }
  this.ctx.textAlign = 'left';
  this.ctx.fillText('WORK EXPERIENCE', this.PADDING, y + 20);
  if (this.templateId === 'toronto') {
    this.ctx.globalAlpha = 0.25;
    this.ctx.strokeStyle = themeColorExp;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(this.PADDING, y + 25);
    this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 25);
    this.ctx.stroke();
    this.ctx.globalAlpha = 1;
  }
  y += 35;

  // Indentation for bullet description lines
  const bulletIndent = 24;

  for (let i = 0; i < section.content.length; i++) {
    const exp = section.content[i];

    // -------- Position (with date range on first line) --------
    const positionLines = this.wrapText(exp.position, this.CONTENT_WIDTH, 'bold 15px Arial');
    const endDateStr = exp.current || !exp.endDate || (typeof exp.endDate === 'string' && exp.endDate.toLowerCase() === 'present')
      ? 'Present'
      : exp.endDate;
    const dateRange = exp.startDate ? `${exp.startDate} - ${endDateStr}` : endDateStr;

    this.ctx.font = 'bold 15px Arial';
    this.ctx.fillStyle = '#1f2937';
    positionLines.forEach((line: string, lineIdx: number) => {
      this.ctx.textAlign = 'left';
      this.ctx.fillText(line, this.PADDING, y + 18);

      if (lineIdx === 0) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#6b7280';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(dateRange, this.PAGE_WIDTH - this.PADDING, y + 18);
        // restore font for subsequent lines
        this.ctx.font = 'bold 15px Arial';
        this.ctx.fillStyle = '#1f2937';
      }
      y += 20;
    });

    y += 5; // small gap after position block

    // -------- Company --------
    if (exp.company) {
      this.ctx.font = '14px Arial';
      this.ctx.fillStyle = '#4b5563';
      const companyLines = this.wrapText(exp.company, this.CONTENT_WIDTH, '14px Arial');
      companyLines.forEach((line: string) => {
        this.ctx.textAlign = 'left';
        this.ctx.fillText(line, this.PADDING, y + 15);
        y += 20;
      });
    }

    // -------- Description bullets --------
    if (exp.description && exp.description.length) {
      this.ctx.font = '13px Arial';
      this.ctx.fillStyle = '#374151';
      exp.description.forEach((desc: string) => {
        if (!desc.trim()) return;
        const lines = this.wrapText(desc, this.CONTENT_WIDTH - bulletIndent, '13px Arial');
        lines.forEach((l: string, idxLine: number) => {
          const x = this.PADDING + (idxLine === 0 ? 5 : bulletIndent);
          const prefix = idxLine === 0 ? '• ' : '';
          this.ctx.fillText(prefix + l, x, y + 15);
          y += 18;
        });
      });
    }

    // -------- Spacing between experiences --------
    if (i < section.content.length - 1) {
      y += 20;
    }
  }
}

  private drawEducation(section: CanvasSection) {
    let y = section.y;

    // Section title
  const themeColorEdu = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';
  if (this.templateId === 'toronto') {
    this.ctx.font = "600 16px 'Inter', Arial, sans-serif";
    this.ctx.fillStyle = themeColorEdu;
  } else {
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
  }
  this.ctx.textAlign = 'left';
  this.ctx.fillText('EDUCATION', this.PADDING, y + 20);
  if (this.templateId === 'toronto') {
    this.ctx.globalAlpha = 0.25;
    this.ctx.strokeStyle = themeColorEdu;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(this.PADDING, y + 25);
    this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 25);
    this.ctx.stroke();
    this.ctx.globalAlpha = 1;
  }
  y += 35;

    for (let i = 0; i < section.content.length; i++) {
      const edu = section.content[i];
      
      // Degree and field
      this.ctx.font = 'bold 15px Arial';
      this.ctx.fillStyle = '#1f2937';
      this.ctx.fillText(`${edu.degree} in ${edu.field}`, this.PADDING, y + 18);
      
      // Date range (right aligned)
      this.ctx.font = '13px Arial';
      this.ctx.fillStyle = '#6b7280';
      this.ctx.textAlign = 'right';
      const dateRange = `${edu.startDate} - ${edu.endDate}`;
      this.ctx.fillText(dateRange, this.PAGE_WIDTH - this.PADDING, y + 18);
      this.ctx.textAlign = 'left';
      y += 25;

      // Institution and GPA
      this.ctx.font = '14px Arial';
      this.ctx.fillStyle = '#4b5563';
      let institutionText = edu.institution;
      if (edu.gpa) {
        institutionText += ` \u0019 GPA: ${edu.gpa}`;
      }
      this.ctx.fillText(institutionText, this.PADDING, y + 15);
      y += 25;
    }
  }

  /**
   * Draw the skills section. Skills are displayed in rows of up to 3 per row.
   * Each skill is rendered as simple text. Toronto template colors are applied when active.
   */
  /**
 * Draw the skills section. Skills are displayed in rows of up to 3 per row.
 * For the Toronto template, the proficiency level is visualized using filled dots
 * (1–5) instead of textual labels like "Intermediate".
 */
private drawSkills(section: CanvasSection) {
    let y = section.y;
    const skills = section.content as Array<{ name: string; level: string | number }>;

    const themeColor = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';

    // Section title
    if (this.templateId === 'toronto') {
      this.ctx.font = "600 16px 'Inter', Arial, sans-serif";
      this.ctx.fillStyle = themeColor;
    } else {
      this.ctx.font = 'bold 16px Arial';
      this.ctx.fillStyle = '#1f2937';
    }
    this.ctx.textAlign = 'left';
    this.ctx.fillText('SKILLS', this.PADDING, y + 20);
    if (this.templateId === 'toronto') {
      this.ctx.globalAlpha = 0.25;
      this.ctx.strokeStyle = themeColor;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(this.PADDING, y + 25);
      this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 25);
      this.ctx.stroke();
      this.ctx.globalAlpha = 1;
    }
    y += 35;

    // Skills grid – 3 per row
    const skillsPerRow = 3;
    const cellWidth = (this.CONTENT_WIDTH) / skillsPerRow;

    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#374151';

    skills.forEach((skill, index) => {
      const row = Math.floor(index / skillsPerRow);
      const col = index % skillsPerRow;
      const x = this.PADDING + col * cellWidth;
      const yPos = y + row * 25 + 15;
      // Render skill name
      // Reset to base text color before drawing the name
      const text = skill.name;
      this.ctx.fillStyle = '#374151';
      this.ctx.fillText(text, x, yPos);

      // ----- Draw proficiency dots (Toronto only) -----
      if (this.templateId === 'toronto' && skill.level) {
        const themeColor = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';
        const dots = this.getLevelDots(skill.level);
        if (dots > 0) {
          const radius = 3;
          const gap = 6; // space between dots
          const textWidth = this.ctx.measureText(text).width;
          const startX = x + textWidth + 10; // little gap after text
          const centerY = yPos - 3; // vertically center with text

          this.ctx.fillStyle = themeColor;
          for (let d = 0; d < dots; d++) {
            const cx = startX + d * (radius * 2 + gap);
            this.ctx.beginPath();
            this.ctx.arc(cx, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
          }
        }
      }
    });
  }

  /**
 * Map various textual or numeric levels to a 1–5 dot scale.
 */
private getLevelDots(level: string | number): number {
  if (typeof level === 'number') {
    return Math.max(1, Math.min(5, Math.round(level)));
  }
  const map: Record<string, number> = {
    beginner: 1,
    basic: 1,
    intermediate: 3,
    proficient: 4,
    advanced: 4,
    expert: 5,
    fluent: 4,
    native: 5,
  };
  return map[level.toLowerCase()] ?? 0;
}

private drawHobbies(section: CanvasSection) {
    let y = section.y;
    y = this.drawSectionTitle('Hobbies', y);

    const perRow = 4;
    const cellWidth = this.CONTENT_WIDTH / perRow;
    const items = section.content;

    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#374151';

    items.forEach((h: any, idx: number) => {
      const row = Math.floor(idx / perRow);
      const col = idx % perRow;
      const x = this.PADDING + col * cellWidth;
      const yPos = y + row * 25 + 15;
      this.ctx.fillText(h.name, x, yPos);
    });
  }

  private drawCustomSection(section: CanvasSection) {
    const cs = section.content;
    let y = section.y;
    y = this.drawSectionTitle(cs.title || 'Section', y);

    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#1f2937';

    cs.items.forEach((it: any, idx: number) => {
      this.ctx.fillText(it.title, this.PADDING, y + 18);
      if (it.date) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#6b7280';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(it.date, this.PAGE_WIDTH - this.PADDING, y + 18);
        this.ctx.textAlign = 'left';
        this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
        this.ctx.fillStyle = '#1f2937';
      }
      y += 20;
      if (it.description) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#374151';
        const lines = this.wrapText(it.description, this.CONTENT_WIDTH - 10, '13px Arial');
        lines.forEach(line => {
          this.ctx.fillText('• ' + line, this.PADDING + 5, y + 15);
          y += 18;
        });
      }
      if (idx < cs.items.length - 1) y += 10;
    });
  }

  /**
 * Draw the Languages section. Each language displays proficiency as filled dots.
 */
private drawLanguages(section: CanvasSection) {
    let y = section.y;
    y = this.drawSectionTitle('Languages', y);

    const items = section.content;
    const perRow = 3;
    const cellWidth = this.CONTENT_WIDTH / perRow;

    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#374151';

    items.forEach((lang: any, idx: number) => {
      const row = Math.floor(idx / perRow);
      const col = idx % perRow;
      const x = this.PADDING + col * cellWidth;
      const yPos = y + row * 25 + 15;
      // Render language name
      // Reset to base text color before drawing the name
      const text = lang.name;
      this.ctx.fillStyle = '#374151';
      this.ctx.fillText(text, x, yPos);

      // ----- Draw proficiency dots -----
      if (lang.proficiency) {
        const themeColor = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';
        const dots = this.getLevelDots(lang.proficiency);
        if (dots > 0) {
          const radius = 3;
          const gap = 6;
          const textWidth = this.ctx.measureText(text).width;
          const startX = x + textWidth + 10;
          const centerY = yPos - 3;

          this.ctx.fillStyle = themeColor;
          for (let d = 0; d < dots; d++) {
            const cx = startX + d * (radius * 2 + gap);
            this.ctx.beginPath();
            this.ctx.arc(cx, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
          }
        }
      }
    });
  }

  // -----------------------------------------------------------------------------

  /**
   * Draw a standardized Toronto-style section title and divider and return the new Y offset.
   */
  private drawSectionTitle(title: string, y: number): number {
    const themeColor = this.templateId === 'toronto' ? (this.accentColor || '#2563eb') : '#1f2937';

    // Title text
    if (this.templateId === 'toronto') {
      this.ctx.font = "600 16px 'Inter', Arial, sans-serif";
      this.ctx.fillStyle = themeColor;
    } else {
      this.ctx.font = 'bold 16px Arial';
      this.ctx.fillStyle = '#1f2937';
    }
    this.ctx.textAlign = 'left';
    this.ctx.fillText(title.toUpperCase(), this.PADDING, y + 20);

    // Divider line (Toronto only)
    if (this.templateId === 'toronto') {
      this.ctx.globalAlpha = 0.25;
      this.ctx.strokeStyle = themeColor;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(this.PADDING, y + 25);
      this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 25);
      this.ctx.stroke();
      this.ctx.globalAlpha = 1;
    }

    return y + 35; // Title height + spacing
  }

  /**
   * Measure height for simple title / date / description lists (certifications, projects, internships).
   */
  private measureStandardListHeight(items: any[]): number {
    if (!items || items.length === 0) return 0;
    let total = 25; // Section title height
    items.forEach((it: any, idx: number) => {
      total += 25; // Title line
      if (it.description) {
        const lines = this.wrapText(it.description, this.CONTENT_WIDTH - 10, '13px Arial');
        total += lines.length * 18;
      }
      if (idx < items.length - 1) total += 15; // Spacing between entries
    });
    return total + 10; // Bottom spacing
  }

  /**
   * Measure height for bullet/grid style lists (languages, hobbies).
   */
  private measureBulletListHeight(items: any[]): number {
    if (!items || items.length === 0) return 0;
    const perRow = items.length > 8 ? 4 : 3; // heuristic
    const rows = Math.ceil(items.length / perRow);
    return 25 + rows * 25 + 10; // Title + rows + spacing
  }

  /**
   * Measure height for a custom section based on its items.
   */
  private measureCustomSectionHeight(cs: any): number {
    if (!cs || !cs.items || cs.items.length === 0) return 0;
    let total = 25; // Section title
    cs.items.forEach((it: any, idx: number) => {
      total += 20; // Item title line
      if (it.description) {
        const lines = this.wrapText(it.description, this.CONTENT_WIDTH - 10, '13px Arial');
        total += lines.length * 18;
      }
      if (idx < cs.items.length - 1) total += 10;
    });
    return total + 10;
  }

  private drawCertifications(section: CanvasSection) {
    let y = section.y;
    y = this.drawSectionTitle('Certifications', y);

    const items = section.content;
    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#1f2937';

    items.forEach((cert: any, idx: number) => {
      // Certification name
      this.ctx.font = this.templateId === 'toronto' ? "600 14px 'Inter', Arial, sans-serif" : 'bold 14px Arial';
      this.ctx.fillStyle = '#1f2937';
      this.ctx.fillText(cert.name, this.PADDING, y + 18);
      // Date (right)
      if (cert.date) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#6b7280';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(cert.date, this.PAGE_WIDTH - this.PADDING, y + 18);
        this.ctx.textAlign = 'left';
        this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
        this.ctx.fillStyle = '#1f2937';
      }
      y += 20;
      if (cert.institution) {
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#4b5563';
        this.ctx.fillText(cert.institution, this.PADDING, y + 15);
        y += 20;
      }
      if (cert.description) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#374151';
        const lines = this.wrapText(cert.description, this.CONTENT_WIDTH - 10, '13px Arial');
        lines.forEach(line => {
          this.ctx.fillText('• ' + line, this.PADDING + 5, y + 15);
          y += 18;
        });
      }
      if (idx < items.length - 1) y += 15;
    });
  }

  private drawProjects(section: CanvasSection) {
    let y = section.y;
    y = this.drawSectionTitle('Projects', y);

    const items = section.content;
    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#1f2937';

    items.forEach((proj: any, idx: number) => {
      const titleText = proj.organization ? `${proj.name} @ ${proj.organization}` : proj.name;
      this.ctx.fillText(titleText, this.PADDING, y + 18);
      // Date range
      if (proj.startDate || proj.endDate) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#6b7280';
        this.ctx.textAlign = 'right';
        const dateRange = `${proj.startDate} - ${proj.endDate}`;
        this.ctx.fillText(dateRange, this.PAGE_WIDTH - this.PADDING, y + 18);
        this.ctx.textAlign = 'left';
        this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
        this.ctx.fillStyle = '#1f2937';
      }
      y += 20;
      if (proj.description) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#374151';
        const lines = this.wrapText(proj.description, this.CONTENT_WIDTH - 10, '13px Arial');
        lines.forEach(line => {
          this.ctx.fillText('• ' + line, this.PADDING + 5, y + 15);
          y += 18;
        });
      }
      if (idx < items.length - 1) y += 15;
    });
  }

  private drawInternships(section: CanvasSection) {
    let y = section.y;
    y = this.drawSectionTitle('Internships', y);

    const items = section.content;
    this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
    this.ctx.fillStyle = '#1f2937';

    items.forEach((intern: any, idx: number) => {
      const titleText = `${intern.position} @ ${intern.company}`;
      this.ctx.fillText(titleText, this.PADDING, y + 18);
      // Dates
      if (intern.startDate || intern.endDate) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#6b7280';
        this.ctx.textAlign = 'right';
        const dateRange = `${intern.startDate} - ${intern.endDate}`;
        this.ctx.fillText(dateRange, this.PAGE_WIDTH - this.PADDING, y + 18);
        this.ctx.textAlign = 'left';
        this.ctx.font = this.templateId === 'toronto' ? "500 14px 'Inter', Arial, sans-serif" : '14px Arial';
        this.ctx.fillStyle = '#1f2937';
      }
      y += 20;
      if (intern.description) {
        this.ctx.font = '13px Arial';
        this.ctx.fillStyle = '#374151';
        const lines = this.wrapText(intern.description, this.CONTENT_WIDTH - 10, '13px Arial');
        lines.forEach(line => {
          this.ctx.fillText('• ' + line, this.PADDING + 5, y + 15);
          y += 18;
        });
      }
      if (idx < items.length - 1) y += 15;
    });
  }

  // -----------------------------------------------------------------------------

  /**
   * Wrap array of segments (e.g., contact items) into lines without splitting segments.
   */
  private wrapSegments(segments: string[], delimiter: string, maxWidth: number, font: string): string[] {
    this.ctx.font = font;
    const lines: string[] = [];
    let currentLine = '';

    const push = () => {
      if (currentLine) {
        lines.push(currentLine.trim());
        currentLine = '';
      }
    };

    segments.forEach((seg, idx) => {
      const tentative = currentLine ? `${currentLine}${delimiter}${seg}` : seg;
      if (this.ctx.measureText(tentative).width <= maxWidth) {
        currentLine = tentative;
      } else {
        push();
        currentLine = seg;
      }
      // Push last line
      if (idx === segments.length - 1) push();
    });

    return lines;
  }

  private wrapText(text: string, maxWidth: number, font: string): string[] {
    this.ctx.font = font;
    if (!text) return [];

    const lines: string[] = [];
    let currentLine = '';

    const pushCurrent = () => {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = '';
      }
    };

    const words = text.split(' ');

    for (const word of words) {
      const tentative = currentLine ? `${currentLine} ${word}` : word;
      if (this.ctx.measureText(tentative).width <= maxWidth) {
        currentLine = tentative;
      } else {
        // If the single word itself is too long, break it character by character
        if (this.ctx.measureText(word).width > maxWidth) {
          let tempWord = '';
          for (const char of word) {
            const testWord = tempWord + char;
            if (this.ctx.measureText(testWord).width > maxWidth) {
              // Current word chunk is full, push it as a new line
              if (currentLine) pushCurrent();
              if (tempWord) lines.push(tempWord);
              tempWord = char;
            } else {
              tempWord = testWord;
            }
          }
          // After finishing long word processing
          if (tempWord) {
            if (currentLine) pushCurrent();
            currentLine = tempWord;
          }
        } else {
          // Word fits on its own line, push current and start new
          pushCurrent();
          currentLine = word;
        }
      }
    }

    if (currentLine) lines.push(currentLine);
    return lines;
  }

  /**
   * Wrap array of segments (e.g., contact items) into lines without splitting segments.
   */
  private wrapSegments(segments: string[], delimiter: string, maxWidth: number, font: string): string[] {
    this.ctx.font = font;
    const lines: string[] = [];
    let currentLine = '';

    const push = () => {
      if (currentLine) {
        lines.push(currentLine.trim());
        currentLine = '';
      }
    };

    segments.forEach((seg, idx) => {
      const tentative = currentLine ? `${currentLine}${delimiter}${seg}` : seg;
      if (this.ctx.measureText(tentative).width <= maxWidth) {
        currentLine = tentative;
      } else {
        push();
        currentLine = seg;
      }
      // Push last line
      if (idx === segments.length - 1) push();
    });

    return lines;
  }

}
