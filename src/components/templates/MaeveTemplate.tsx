import { ResumeData } from '../../types/resume';
import { TemplateProps } from '../../types/template';
import React, { useRef, useEffect } from 'react';

/**
 * @class ModernChicTemplate
 * @description
 * This class implements a resume template for a canvas renderer based on the design of the provided resume image.
 * The design features a two-column layout with a distinctive header.
 *
 * @see {@link ../types/resume.ts} for the ResumeData structure.
 *
 * ASSUMPTIONS & MAPPINGS:
 * - The resume is divided into two main columns: a wider left column (65%) and a narrower right column (35%).
 * - A dark, full-width header contains the name, job title, and summary. [cite_start]The profile photo overlaps this header[cite: 2].
 * - [cite_start]Contact details are placed at the top of the right column[cite: 2].
 * - [cite_start]'Interests' from the image is mapped to the `hobbies` section in ResumeData[cite: 18].
 * - [cite_start]'Personal Projects' from the image is mapped to the `projects` section[cite: 2].
 * - [cite_start]'General Skills' from the image is mapped to the `skills` section[cite: 2].
 * - [cite_start]Bullet points in descriptions are rendered as yellow triangles ('>') to mimic the design[cite: 2].
 * - Icons are not part of the `ResumeData` structure, so text labels are used for contact information.
 * - The template gracefully handles missing sections and data by not rendering them and adjusting layout.
 * - Fonts are approximated with common web-safe fonts ('Roboto' is used as a stand-in).
 * - Sections not present in the sample image (e.g., `internships`, `certifications`, `customSections`) are designed to fit the existing aesthetic and are placed in the left column.
 */
export class ModernChicTemplate {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private resumeData: ResumeData;

  // Pre-calculate layout dimensions
  private A4_WIDTH = 595;
  private A4_HEIGHT = 842;
  private MARGIN = 30;
  private CONTENT_WIDTH = this.A4_WIDTH - 2 * this.MARGIN;
  private LEFT_COL_WIDTH = this.CONTENT_WIDTH * 0.65;
  private RIGHT_COL_WIDTH = this.CONTENT_WIDTH * 0.35;
  private COL_GAP = 20;

  // Style Variables
  private COLORS = {
    HEADER_BG: '#2c3e50', // Dark Slate Blue
    RIGHT_COL_BG: '#ffffff', // White
    PAGE_BG: '#f4f4f4', // Light Gray
    PRIMARY_TEXT: '#ffffff', // White (for header)
    SECONDARY_TEXT: '#2d3436', // Dark Gray (for body)
    SUBTLE_TEXT: '#636e72', // Medium Gray (for dates/subtitles)
    ACCENT: '#f1c40f', // Golden Yellow
  };

  private FONTS = {
    NAME: 'bold 32px Roboto',
    JOB_TITLE: '14px Roboto',
    HEADING: 'bold 12px Roboto',
    BODY: '10px Roboto',
    SUBTEXT: 'italic 9px Roboto',
    COMPANY: 'bold 11px Roboto',
  };

  private currentY = 0;

  constructor(canvas: HTMLCanvasElement, resumeData: ResumeData) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    this.resumeData = resumeData;
    this.canvas.width = this.A4_WIDTH;
    this.canvas.height = this.A4_HEIGHT;
  }

  // Main render method
  public async render() {
    this.drawBackground();
    await this.drawHeader();

    // Draw Columns
    const leftColX = this.MARGIN;
    const rightColX = this.MARGIN + this.LEFT_COL_WIDTH + this.COL_GAP;
    
    // Starting Y position after the photo
    const rightColY = this.currentY + 20;
    const leftColY = this.currentY + 20;

    let leftY = this.drawLeftColumn(leftColX, leftColY);
    let rightY = this.drawRightColumn(rightColX, rightColY);

    // Placeholder for pagination logic
    if (leftY > this.A4_HEIGHT - this.MARGIN || rightY > this.A4_HEIGHT - this.MARGIN) {
      console.warn("Content exceeds page height. Pagination needed.");
    }
  }

  // Returns an array of left column section draw functions
  private getLeftSections() {
    const sections: ((ctx: CanvasRenderingContext2D, x: number, y: number) => number)[] = [];
    const { workExperience, education, internships, customSections } = this.resumeData;
    if (workExperience?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'WORK EXPERIENCE', this.LEFT_COL_WIDTH - this.COL_GAP);
        return this.drawWorkExperience(x, nextY);
      });
    }
    if (education?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'EDUCATION', this.LEFT_COL_WIDTH - this.COL_GAP);
        return this.drawEducation(x, nextY);
      });
    }
    if (internships?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'INTERNSHIPS', this.LEFT_COL_WIDTH - this.COL_GAP);
        return this.drawInternships(x, nextY);
      });
    }
    if (customSections?.length) {
      customSections.forEach(section => {
        sections.push((ctx, x, y) => {
          this.ctx = ctx;
          let nextY = this.drawSectionTitle(x, y, section.title.toUpperCase(), this.LEFT_COL_WIDTH - this.COL_GAP);
          return this.drawCustomSection(x, nextY, section);
        });
      });
    }
    return sections;
  }

  // Returns an array of right column section draw functions
  private getRightSections() {
    const sections: ((ctx: CanvasRenderingContext2D, x: number, y: number) => number)[] = [];
    const { skills, projects, certifications, languages, hobbies } = this.resumeData;
    if (skills?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'GENERAL SKILLS', this.RIGHT_COL_WIDTH);
        return this.drawSkills(x, nextY);
      });
    }
    if (projects?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'PERSONAL PROJECTS', this.RIGHT_COL_WIDTH);
        return this.drawProjects(x, nextY);
      });
    }
    if (certifications?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'CERTIFICATIONS', this.RIGHT_COL_WIDTH);
        return this.drawCertifications(x, nextY);
      });
    }
    if (languages?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'LANGUAGES', this.RIGHT_COL_WIDTH);
        return this.drawLanguages(x, nextY);
      });
    }
    if (hobbies?.length) {
      sections.push((ctx, x, y) => {
        this.ctx = ctx;
        let nextY = this.drawSectionTitle(x, y, 'INTERESTS', this.RIGHT_COL_WIDTH);
        return this.drawHobbies(x, nextY);
      });
    }
    return sections;
  }

  // Multi-page rendering: returns an array of canvases (one per page)
  public async renderAllPages(): Promise<HTMLCanvasElement[]> {
    const pages: HTMLCanvasElement[] = [];
    let leftSectionIndex = 0;
    let rightSectionIndex = 0;
    let leftSections = this.getLeftSections();
    let rightSections = this.getRightSections();
    let done = false;

    while (!done) {
      // Create new canvas for this page
      const canvas = document.createElement('canvas');
      canvas.width = this.A4_WIDTH;
      canvas.height = this.A4_HEIGHT;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

      // Draw background and header
      ctx.fillStyle = this.COLORS.PAGE_BG;
      ctx.fillRect(0, 0, this.A4_WIDTH, this.A4_HEIGHT);
      const headerHeight = await ModernChicTemplate.drawHeaderOnCanvas(
        ctx,
        this.resumeData,
        this.COLORS,
        this.FONTS,
        this.A4_WIDTH,
        this.MARGIN
      );
      // Draw right column background
      ctx.fillStyle = this.COLORS.RIGHT_COL_BG;
      ctx.fillRect(
        this.MARGIN + this.LEFT_COL_WIDTH,
        0,
        this.RIGHT_COL_WIDTH + this.MARGIN,
        this.A4_HEIGHT
      );
      // Start positions
      let leftY = headerHeight + 20;
      let rightY = headerHeight + 20;
      // Draw left sections until overflow
      while (leftSectionIndex < leftSections.length) {
        const fn = leftSections[leftSectionIndex];
        const nextY = fn(ctx, this.MARGIN, leftY);
        if (nextY > this.A4_HEIGHT - this.MARGIN) break;
        leftY = nextY;
        leftSectionIndex++;
      }
      // Draw right sections until overflow
      while (rightSectionIndex < rightSections.length) {
        const fn = rightSections[rightSectionIndex];
        const nextY = fn(ctx, this.MARGIN + this.LEFT_COL_WIDTH + this.COL_GAP, rightY);
        if (nextY > this.A4_HEIGHT - this.MARGIN) break;
        rightY = nextY;
        rightSectionIndex++;
      }
      pages.push(canvas);
      // If all sections drawn, we're done
      if (leftSectionIndex >= leftSections.length && rightSectionIndex >= rightSections.length) done = true;
    }
    return pages;
  }

  // Helper for header rendering on new canvases (for pagination)
  public static async drawHeaderOnCanvas(ctx: CanvasRenderingContext2D, resumeData: ResumeData, COLORS: any, FONTS: any, A4_WIDTH: number, MARGIN: number) {
    let headerHeight = 260;
    ctx.fillStyle = COLORS.HEADER_BG;
    ctx.fillRect(0, 0, A4_WIDTH, headerHeight);
    const { personalInfo, summary } = resumeData;
    const { email, phone, linkedin, website, photo } = personalInfo as any;
    // Draw Photo only if defined and is a non-empty string
    if (typeof photo === 'string' && photo.trim().length > 0) {
      ctx.save();
      ctx.beginPath();
      const photoSize = 100;
      const photoX = A4_WIDTH - MARGIN - photoSize;
      const photoY = MARGIN;
      ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.clip();
      await new Promise(resolve => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.src = photo;
        img.onload = () => {
          ctx.drawImage(img, photoX, photoY, photoSize, photoSize);
          resolve(true);
        };
        img.onerror = () => resolve(false);
      });
      ctx.restore();
    }
    // Draw Name and Title
    ctx.fillStyle = COLORS.PRIMARY_TEXT;
    ctx.font = FONTS.NAME;
    ctx.fillText(personalInfo.fullName, MARGIN, MARGIN + 40);
    ctx.font = FONTS.JOB_TITLE;
    ctx.fillText(personalInfo.jobTitle, MARGIN, MARGIN + 60);
    // Draw Summary
    let summaryEndY = MARGIN + 85;
    if (summary) {
      ctx.font = FONTS.BODY;
      // For now, just draw summary as one line
      ctx.fillText(summary, MARGIN, summaryEndY);
      summaryEndY += 14;
    }
    // Draw Contact Info
    const contacts: string[] = [email, phone, linkedin?.replace(/^(https?:\/\/)?(www\.)?/, ''), website?.replace(/^(https?:\/\/)?(www\.)?/, '')].filter(Boolean) as string[];
    ctx.font = FONTS.BODY;
    ctx.fillStyle = COLORS.PRIMARY_TEXT;
    let contactY = summaryEndY + 10;
    contacts.forEach(text => {
      ctx.fillText(text, MARGIN, contactY);
      contactY += 20;
    });
    // Expand header if contact info overflowed
    if (contactY + 20 > headerHeight) {
      headerHeight = contactY + 20;
      ctx.fillStyle = COLORS.HEADER_BG;
      ctx.fillRect(0, 0, A4_WIDTH, headerHeight);
    }
    return headerHeight;
  }

  private drawBackground() {
    this.ctx.fillStyle = this.COLORS.PAGE_BG;
    this.ctx.fillRect(0, 0, this.A4_WIDTH, this.A4_HEIGHT);

    // Draw right column background
    this.ctx.fillStyle = this.COLORS.RIGHT_COL_BG;
    this.ctx.fillRect(
      this.MARGIN + this.LEFT_COL_WIDTH,
      0,
      this.RIGHT_COL_WIDTH + this.MARGIN,
      this.A4_HEIGHT
    );
  }

  private async drawHeader() {
    // Enlarged header to fit contact info as per design reference
    let headerHeight = 260;
    this.ctx.fillStyle = this.COLORS.HEADER_BG;
    this.ctx.fillRect(0, 0, this.A4_WIDTH, headerHeight);

    const { personalInfo, summary } = this.resumeData;
    const { email, phone, linkedin, website, photo } = personalInfo as any;

    // Draw Photo – fully inside header at top-right
    const photoSize = 100;
    const photoX = this.A4_WIDTH - this.MARGIN - photoSize;
    const photoY = this.MARGIN;

    if (photo) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2, 0, Math.PI * 2, true);
      this.ctx.closePath();
      this.ctx.clip();

      await new Promise(resolve => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = photo;
        img.onload = () => {
          this.ctx.drawImage(img, photoX, photoY, photoSize, photoSize);
          resolve(true);
        };
        img.onerror = () => resolve(false);
      });

      this.ctx.restore();
    }

    // Draw Name and Title
    this.ctx.fillStyle = this.COLORS.PRIMARY_TEXT;
    this.ctx.font = this.FONTS.NAME;
    this.ctx.fillText(personalInfo.fullName, this.MARGIN, this.MARGIN + 40);

    this.ctx.font = this.FONTS.JOB_TITLE;
    this.ctx.fillText(personalInfo.jobTitle, this.MARGIN, this.MARGIN + 60);

    // Draw Summary
    let summaryEndY = this.MARGIN + 85;
    if (summary) {
      this.ctx.font = this.FONTS.BODY;
      summaryEndY = this.wrapText(summary, this.MARGIN, summaryEndY, this.LEFT_COL_WIDTH - this.MARGIN, 14);
      summaryEndY += 14; // spacing after summary
    }

    // Draw Contact Info underneath summary, inside header
    const contacts: string[] = [email, phone, linkedin?.replace(/^(https?:\/\/)?(www\.)?/, ''), website?.replace(/^(https?:\/\/)?(www\.)?/, '')].filter(Boolean) as string[];
    this.ctx.font = this.FONTS.BODY;
    this.ctx.fillStyle = this.COLORS.PRIMARY_TEXT;
    let contactY = summaryEndY + 10;
    contacts.forEach(text => {
      this.ctx.fillText(text, this.MARGIN, contactY);
      contactY += 20;
    });

    // Expand header if contact info overflowed
    if (contactY + 20 > headerHeight) {
      headerHeight = contactY + 20;
      this.ctx.fillStyle = this.COLORS.HEADER_BG;
      this.ctx.fillRect(0, 0, this.A4_WIDTH, headerHeight); // extend background
      // Re-draw photo border if needed (background extension only affects below photo region)
    }

    // Store Y position for left column start
    this.currentY = headerHeight;
  }

  private drawLeftColumn(x: number, y: number): number {
      let currentY = y;
      const { workExperience, education, internships, customSections } = this.resumeData;

      if (workExperience?.length) {
          currentY = this.drawSectionTitle(x, currentY, 'WORK EXPERIENCE', this.LEFT_COL_WIDTH - this.COL_GAP);
          currentY = this.drawWorkExperience(x, currentY);
      }
      if (education?.length) {
          currentY = this.drawSectionTitle(x, currentY, 'EDUCATION', this.LEFT_COL_WIDTH - this.COL_GAP);
          currentY = this.drawEducation(x, currentY);
      }
      if (internships?.length) {
          currentY = this.drawSectionTitle(x, currentY, 'INTERNSHIPS', this.LEFT_COL_WIDTH - this.COL_GAP);
          currentY = this.drawInternships(x, currentY);
      }
      if (customSections?.length) {
        customSections.forEach(section => {
            currentY = this.drawSectionTitle(x, currentY, section.title.toUpperCase(), this.LEFT_COL_WIDTH - this.COL_GAP);
            currentY = this.drawCustomSection(x, currentY, section);
        });
      }
      return currentY;
  }

  private drawRightColumn(x: number, y: number): number {
    let currentY = y;
    const { personalInfo, skills, projects, languages, hobbies, certifications } = this.resumeData;

    if (skills?.length) {
        currentY = this.drawSectionTitle(x, currentY, 'GENERAL SKILLS', this.RIGHT_COL_WIDTH);
        currentY = this.drawSkills(x, currentY);
    }
    if (projects?.length) {
        currentY = this.drawSectionTitle(x, currentY, 'PERSONAL PROJECTS', this.RIGHT_COL_WIDTH);
        currentY = this.drawProjects(x, currentY);
    }
    if (certifications?.length) {
        currentY = this.drawSectionTitle(x, currentY, 'CERTIFICATIONS', this.RIGHT_COL_WIDTH);
        currentY = this.drawCertifications(x, currentY);
    }
    if (languages?.length) {
        currentY = this.drawSectionTitle(x, currentY, 'LANGUAGES', this.RIGHT_COL_WIDTH);
        currentY = this.drawLanguages(x, currentY);
    }
    if (hobbies?.length) {
        currentY = this.drawSectionTitle(x, currentY, 'INTERESTS', this.RIGHT_COL_WIDTH);
        currentY = this.drawHobbies(x, currentY);
    }
    return currentY;
  }

  // --- Individual Section Drawing Methods ---

  private drawContactInfo(x: number, y: number): number {
    let currentY = y;
    const { email, phone, linkedin, website } = this.resumeData.personalInfo;
    const details = [
        { text: email },
        { text: phone },
        { text: linkedin?.replace(/^(https?:\/\/)?(www\.)?/, '') },
        { text: website?.replace(/^(https?:\/\/)?(www\.)?/, '') },
    ].filter(d => d.text);

    this.ctx.font = this.FONTS.BODY;
    this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
    
    details.forEach(detail => {
        if (detail.text) {
          this.ctx.fillText(detail.text, x, currentY);
          currentY += 20;
        }
    });
    
    return currentY + 15; // Extra padding
  }
  
  private drawWorkExperience(x: number, y: number): number {
      let currentY = y;
      this.resumeData.workExperience.forEach(job => {
          const dates = `${job.startDate || ''} - ${job.endDate || 'Present'}`;
          this.ctx.font = this.FONTS.SUBTEXT;
          this.ctx.fillStyle = this.COLORS.SUBTLE_TEXT;
          this.ctx.fillText(dates, x, currentY);

          this.ctx.font = this.FONTS.COMPANY;
          this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
          this.ctx.fillText(job.position, x, currentY + 15);
          
          this.ctx.font = this.FONTS.BODY;
          this.ctx.fillText(job.company, x, currentY + 30);
          
          currentY += 45;

          if (job.description) {
            currentY = this.drawDescriptionList(x, currentY, job.description);
          }
          currentY += 15; // Spacing between jobs
      });
      return currentY;
  }
  
  private drawEducation(x: number, y: number): number {
      let currentY = y;
      this.resumeData.education.forEach(edu => {
          const dates = `${edu.startDate || ''} - ${edu.endDate || ''}`;
          this.ctx.font = this.FONTS.SUBTEXT;
          this.ctx.fillStyle = this.COLORS.SUBTLE_TEXT;
          this.ctx.fillText(dates, x, currentY);

          this.ctx.font = this.FONTS.COMPANY;
          this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
          this.ctx.fillText(edu.degree, x, currentY + 15);

          this.ctx.font = this.FONTS.BODY;
          this.ctx.fillText(edu.school, x, currentY + 30);
          
          currentY += 50;
      });
      return currentY;
  }
  
  private drawSkills(x: number, y: number): number {
    let currentY = y;
    const maxWidth = this.RIGHT_COL_WIDTH;
    this.ctx.font = this.FONTS.BODY;
    this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
    this.resumeData.skills.forEach(skill => {
        currentY = this.wrapText(`• ${skill.name}`, x, currentY, maxWidth, 18) + 2;
    });
    return currentY + 8; // extra bottom padding
  }

  private drawProjects(x: number, y: number): number {
    let currentY = y;
    this.resumeData.projects.forEach(project => {
        this.ctx.font = this.FONTS.COMPANY;
        this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
        this.ctx.fillText(project.name, x, currentY);
        currentY += 15;
        if (project.description) {
          currentY = this.drawDescriptionList(x, currentY, project.description);
        }
        currentY += 15;
    });
    return currentY;
  }

  private drawLanguages(x: number, y: number): number {
    let currentY = y;
    const maxWidth = this.RIGHT_COL_WIDTH;
    this.ctx.font = this.FONTS.BODY;
    this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
    this.resumeData.languages.forEach(lang => {
        currentY = this.wrapText(`${lang.name} (${lang.proficiency})`, x, currentY, maxWidth, 18) + 2;
    });
    return currentY + 8;
  }

  private drawHobbies(x: number, y: number): number {
    let currentY = y;
    this.ctx.font = this.FONTS.BODY;
    this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
    const half = Math.ceil(this.resumeData.hobbies.length / 2);
    const col2X = x + this.RIGHT_COL_WIDTH / 2;

    for(let i=0; i < half; i++) {
        this.ctx.fillText(this.resumeData.hobbies[i].name, x, currentY);
        if(i + half < this.resumeData.hobbies.length){
            this.ctx.fillText(this.resumeData.hobbies[i+half].name, col2X, currentY);
        }
        currentY += 18;
    }
    return currentY + 10;
  }

  // --- Methods for sections not in the image ---
  private drawInternships(x: number, y: number): number {
      // Style is identical to Work Experience
      let currentY = y;
      this.resumeData.internships.forEach(intern => {
          const dates = `${intern.startDate || ''} - ${intern.endDate || 'Present'}`;
          this.ctx.font = this.FONTS.SUBTEXT;
          this.ctx.fillStyle = this.COLORS.SUBTLE_TEXT;
          this.ctx.fillText(dates, x, currentY);

          this.ctx.font = this.FONTS.COMPANY;
          this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
          this.ctx.fillText(intern.position, x, currentY + 15);
          
          this.ctx.font = this.FONTS.BODY;
          this.ctx.fillText(intern.company, x, currentY + 30);
          
          currentY += 45;

          if (intern.description) {
            currentY = this.drawDescriptionList(x, currentY, intern.description);
          }
          currentY += 15;
      });
      return currentY;
  }
  
  private drawCertifications(x: number, y: number): number {
    let currentY = y;
    const maxWidth = this.RIGHT_COL_WIDTH;
    this.resumeData.certifications.forEach(cert => {
        this.ctx.font = this.FONTS.COMPANY;
        this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
        currentY = this.wrapText(cert.name, x, currentY, maxWidth, 16);

        this.ctx.font = this.FONTS.BODY;
        this.ctx.fillStyle = this.COLORS.SUBTLE_TEXT;
        this.ctx.fillText(`${cert.institution} - ${cert.date}`, x, currentY + 12);
        currentY += 30;
    });
    return currentY;
  }

  private drawCustomSection(x: number, y: number, section: any): number {
    let currentY = y;
    section.items.forEach((item: any) => {
        this.ctx.font = this.FONTS.COMPANY;
        this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
        this.ctx.fillText(item.title, x, currentY);
        
        if (item.date) {
            this.ctx.font = this.FONTS.SUBTEXT;
            this.ctx.fillStyle = this.COLORS.SUBTLE_TEXT;
            this.ctx.fillText(item.date, x, currentY + 12);
            currentY += 12;
        }
        currentY += 15;
        if (item.description) {
          currentY = this.drawDescriptionList(x, currentY, item.description);
        }
        currentY += 15;
    });
    return currentY;
  }

  // --- Helper & Utility Methods ---

  private drawSectionTitle(x: number, y: number, title: string, width: number): number {
    this.ctx.font = this.FONTS.HEADING;
    this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
    this.ctx.fillText(title.toUpperCase(), x, y);

    this.ctx.strokeStyle = this.COLORS.ACCENT;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + 8);
    this.ctx.lineTo(x + Math.min(width, this.ctx.measureText(title).width + 100), y + 8); // Make line proportional to text
    this.ctx.stroke();

    return y + 25; // Return Y position for next element
  }
  
  private drawDescriptionList(x: number, y: number, description: string | string[]): number {
    let currentY = y;
    const bullet = '▸'; // Using a triangle to mimic the image's arrow
    const indent = 10;
    const maxWidth = this.LEFT_COL_WIDTH - this.COL_GAP - indent;

    let lines: string[] = [];
    if (typeof description === 'string') {
        lines = description.split('\n').filter(line => line.trim());
    } else if (Array.isArray(description)) {
        lines = description.filter(line => line.trim());
    }
    
    lines.forEach(line => {
        this.ctx.fillStyle = this.COLORS.ACCENT;
        this.ctx.font = this.FONTS.BODY;
        this.ctx.fillText(bullet, x, currentY);
        
        this.ctx.fillStyle = this.COLORS.SECONDARY_TEXT;
        currentY = this.wrapText(line, x + indent, currentY, maxWidth, 14);
        currentY += 5; // spacing between bullet points
    });
    return currentY;
  }

  private wrapText(text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
      const words = text.split(' ');
      let line = '';
      let currentY = y;

      this.ctx.font = this.FONTS.BODY;
      for(let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const metrics = this.ctx.measureText(testLine);
          const testWidth = metrics.width;
          if (testWidth > maxWidth && n > 0) {
              this.ctx.fillText(line, x, currentY);
              line = words[n] + ' ';
              currentY += lineHeight;
          } else {
              line = testLine;
          }
      }
      this.ctx.fillText(line, x, currentY);
    // Move Y to next line after finishing
    return currentY + lineHeight;
  }
}

// React wrapper component to integrate ModernChicTemplate with the rest of the app
export const MaeveTemplate: React.FC<TemplateProps> = ({ resume, scale = 1 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      // ModernChicTemplate expects ResumeData; cast for now or adapt as needed
      // @ts-expect-error – runtime shape will be compatible
      const renderer = new ModernChicTemplate(canvasRef.current, resume);
      renderer.render();
    }
  }, [resume]);

  // Canvas is rendered at A4 size (595x842) and then scaled via width/height props
  return (
    <canvas
      ref={canvasRef}
      width={595}
      height={842}
      style={{
        width: `${595 * scale}px`,
        height: `${842 * scale}px`,
        display: 'block',
      }}
    />
  );
};

export default MaeveTemplate;