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

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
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
      default:
        return 50;
    }
  }

  private measureHeaderHeight(personalInfo: any): number {
    // Title: 35px
    // Contact info: 20px
    // Divider spacing: 20px
    return 75;
  }

  private measureSummaryHeight(summary: string): number {
    if (!summary?.trim()) return 0;
    
    const lines = this.wrapText(summary, this.CONTENT_WIDTH, '14px Arial');
    // Section title: 25px + content lines * 20px + bottom spacing: 10px
    return 25 + (lines.length * this.LINE_HEIGHT) + 10;
  }

  private measureExperienceHeight(experiences: any[]): number {
    if (!experiences.length) return 0;
    
    let totalHeight = 25; // Section title
    
    experiences.forEach((exp, index) => {
      // Position + company: 25px each = 50px
      // Description lines
      const descriptionHeight = exp.description.length * 18;
      // Spacing between entries
      const entrySpacing = index < experiences.length - 1 ? 20 : 0;
      
      totalHeight += 50 + descriptionHeight + entrySpacing;
    });
    
    return totalHeight + 10; // Bottom spacing
  }

  private measureEducationHeight(education: any[]): number {
    if (!education.length) return 0;
    
    let totalHeight = 25; // Section title
    
    education.forEach((edu, index) => {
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
    }
  }

  private drawHeader(section: CanvasSection) {
    const { fullName, email, phone, location, website, linkedin } = section.content;
    let y = section.y;

    // Name
    this.ctx.font = 'bold 28px Arial';
    this.ctx.fillStyle = '#1f2937';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(fullName, this.PADDING, y + 35);
    y += 45;

    // Contact info
    this.ctx.font = '14px Arial';
    this.ctx.fillStyle = '#6b7280';
    const contactInfo = [email, phone, location, website, linkedin].filter(Boolean);
    const contactText = contactInfo.join(' • ');
    this.ctx.fillText(contactText, this.PADDING, y + 15);
    y += 25;

    // Divider line
    this.ctx.strokeStyle = '#e5e7eb';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(this.PADDING, y + 5);
    this.ctx.lineTo(this.PAGE_WIDTH - this.PADDING, y + 5);
    this.ctx.stroke();
  }

  private drawSummary(section: CanvasSection) {
    let y = section.y;

    // Section title
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('PROFESSIONAL SUMMARY', this.PADDING, y + 20);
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

    // Section title
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('WORK EXPERIENCE', this.PADDING, y + 20);
    y += 35;

    for (let i = 0; i < section.content.length; i++) {
      const exp = section.content[i];
      
      // Position
      this.ctx.font = 'bold 15px Arial';
      this.ctx.fillStyle = '#1f2937';
      this.ctx.fillText(exp.position, this.PADDING, y + 18);
      
      // Date range (right aligned)
      this.ctx.font = '13px Arial';
      this.ctx.fillStyle = '#6b7280';
      this.ctx.textAlign = 'right';
      const dateRange = exp.current ? `${exp.startDate} - Present` : `${exp.startDate} - ${exp.endDate}`;
      this.ctx.fillText(dateRange, this.PAGE_WIDTH - this.PADDING, y + 18);
      this.ctx.textAlign = 'left';
      y += 25;

      // Company
      this.ctx.font = '14px Arial';
      this.ctx.fillStyle = '#4b5563';
      this.ctx.fillText(exp.company, this.PADDING, y + 15);
      y += 25;

      // Description
      this.ctx.font = '13px Arial';
      this.ctx.fillStyle = '#374151';
      for (const desc of exp.description) {
        if (desc.trim()) {
          this.ctx.fillText(`• ${desc}`, this.PADDING + 10, y + 15);
          y += 18;
        }
      }
      
      // Add spacing between experiences
      if (i < section.content.length - 1) {
        y += 20;
      }
    }
  }

  private drawEducation(section: CanvasSection) {
    let y = section.y;

    // Section title
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('EDUCATION', this.PADDING, y + 20);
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
        institutionText += ` • GPA: ${edu.gpa}`;
      }
      this.ctx.fillText(institutionText, this.PADDING, y + 15);
      y += 25;
      
      // Add spacing between education entries
      if (i < section.content.length - 1) {
        y += 15;
      }
    }
  }

  private drawSkills(section: CanvasSection) {
    let y = section.y;

    // Section title
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillStyle = '#1f2937';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('SKILLS', this.PADDING, y + 20);
    y += 35;

    // Draw skills in rows of 3
    this.ctx.font = '13px Arial';
    this.ctx.fillStyle = '#374151';
    
    for (let i = 0; i < section.content.length; i += 3) {
      const rowSkills = section.content.slice(i, i + 3);
      const skillWidth = this.CONTENT_WIDTH / 3;
      
      rowSkills.forEach((skill, index) => {
        const x = this.PADDING + (index * skillWidth);
        this.ctx.fillText(`${skill.name} (${skill.level})`, x, y + 15);
      });
      
      y += 25;
    }
  }

  private wrapText(text: string, maxWidth: number, font: string): string[] {
    this.ctx.font = font;
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = this.ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  }
}