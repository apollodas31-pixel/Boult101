export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  author: string;
  category: string;
  image: string;
  excerpt: string;
  content: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    slug: 'how-to-create-a-software-engineer-resume-2025',
    title: 'How to Create a Software Engineer Resume That Gets Noticed in 2025',
    date: 'August 28, 2024',
    author: 'Jane Doe, Career Expert',
    category: 'Resume Writing',
    image: '/images/blog/resume-tips.jpg',
    excerpt: 'A great software engineer resume is more than a list of skills; it\'s a narrative of your impact. Learn how to craft a resume that gets past ATS and lands you interviews.',
    content: `
      <h2>Why Your Software Engineer Resume Matters More Than Ever</h2>
      <p>In the competitive tech landscape of 2025, a standout resume is your first handshake with a potential employer. It's not just a document; it's a marketing tool. With Applicant Tracking Systems (ATS) filtering out up to 75% of resumes, and human recruiters spending an average of 7 seconds on the initial scan, your resume has to be both machine-perfect and human-friendly.</p>

      <h3>1. Tailor, Tailor, Tailor</h3>
      <p>The biggest mistake engineers make is sending a generic resume. Each job description is a cheat sheet. Use it.</p>
      <ul>
        <li><strong>Keyword Optimization:</strong> Scan the job description for keywords related to programming languages (Python, JavaScript, Go), frameworks (React, Node.js), and methodologies (Agile, Scrum). Ensure these are present in your resume, especially in the skills and experience sections.</li>
        <li><strong>Focus on Relevance:</strong> If you're applying for a back-end role, prioritize your experience with databases, APIs, and server-side logic. Your front-end skills are secondary.</li>
      </ul>

      <h3>2. Showcase Impact, Not Just Duties</h3>
      <p>Instead of listing what you were "responsible for," describe what you achieved. Use the Action-Verb + What You Did + Result formula.</p>
      <p><strong>Boring:</strong> "Responsible for developing new features."</p>
      <p><strong>Better:</strong> "Developed and launched a new user authentication module, resulting in a 40% decrease in login-related support tickets."</p>
      <p><strong>Pro Tip:</strong> Quantify your achievements whenever possible. Use numbers, percentages, and dollar amounts to demonstrate the scale of your impact.</p>

      <h3>3. Structure for Scannability</h3>
      <p>Your resume needs to be easy to read in a hurry. Here's how:</p>
      <ul>
        <li><strong>Clear Sections:</strong> Use standard headings like "Work Experience," "Skills," "Projects," and "Education."</li>
        <li><strong>Technical Skills:</strong> Group your skills by category (e.g., Languages, Frameworks, Databases, Tools). This helps recruiters quickly assess your technical fit.</li>
        <li><strong>Projects Section:</strong> For junior developers or those with significant open-source contributions, a projects section is crucial. Link to your GitHub, live demos, or portfolio.</li>
      </ul>
    `
  },
  {
    id: '2',
    slug: '7-second-rule-recruiter-scan',
    title: 'The 7-Second Rule: Passing the Recruiter Scan',
    date: 'August 25, 2024',
    author: 'John Smith, Tech Recruiter',
    category: 'Job Search',
    image: '/images/blog/recruiter-scan.jpg',
    excerpt: "Recruiters spend just 7 seconds on the first scan of your resume. Here's how to make those seconds count and ensure your resume makes it to the next round.",
    content: `
      <h2>The Clock is Ticking: What Recruiters See First</h2>
      <p>A recruiter's initial scan is designed to quickly answer one question: "Is this candidate worth a closer look?" They aren't reading every word. They are pattern-matching. Here's what they typically look for in those first 7 seconds:</p>
      <ul>
        <li><strong>Name and Contact Info:</strong> Is it professional and easy to find?</li>
        <li><strong>Most Recent Role and Company:</strong> Is the experience recent and relevant?</li>
        <li><strong>Key Skills and Technologies:</strong> Do they match the job requirements?</li>
        <li><strong>Education and Keywords:</strong> Does the candidate have the right background?</li>
      </ul>

      <h3>How to Optimize for the 7-Second Scan</h3>
      <p><strong>1. Professional Summary (or "Elevator Pitch"):</strong> A 2-3 line summary at the top can be powerful if done right. Tailor it to the job, highlighting your years of experience and key specializations.</p>
      <p><strong>2. Clear Visual Hierarchy:</strong> Use bolding, font sizes, and white space to guide the reader's eye. Your name, job titles, and company names should stand out.</p>
      <p><strong>3. The "F" Pattern:</strong> Studies show that readers often scan in an "F" shape. They read across the top, then down the left side, with a few shorter scans across the middle. Place your most important information along this path.</p>
      <p><strong>4. Bullet Points are Your Friend:</strong> Use concise, achievement-oriented bullet points. Start each with a strong action verb. No one has time for dense paragraphs.</p>
    `
  },
  {
    id: '3',
    slug: 'top-5-resume-mistakes-tech-jobs',
    title: 'Top 5 Resume Mistakes to Avoid for Tech Jobs',
    date: 'August 20, 2024',
    author: 'Alex Johnson, Senior Engineer',
    category: 'Career Advice',
    image: '/images/blog/resume-mistakes.jpg',
    excerpt: 'Even the most brilliant engineers can get rejected because of simple resume mistakes. Here are the top 5 pitfalls to avoid in your tech job application.',
    content: `
      <h2>Don't Let These Mistakes Cost You an Interview</h2>
      <p>Your code might be clean, but is your resume? Avoid these common mistakes that send your application straight to the "no" pile.</p>

      <h3>1. The Generic Wall of Text</h3>
      <p>A resume that isn't tailored is a resume that gets ignored. If your resume reads like a generic job description, you've failed to communicate your unique value.</p>
      
      <h3>2. Listing Outdated or Irrelevant Technologies</h3>
      <p>Leading with jQuery or AngularJS in 2025 signals that you haven't kept up with industry trends. Curate your skills section to feature modern, relevant technologies that align with the job posting.</p>

      <h3>3. Vague and Passive Language</h3>
      <p>Avoid phrases like "involved in" or "responsible for." They don't convey ownership. Instead, use active language and focus on what you personally accomplished.</p>

      <h3>4. Poor Formatting and Typos</h3>
      <p>A sloppy resume suggests a sloppy engineer. Inconsistent formatting, spelling errors, or a cluttered layout can be immediate red flags for a detail-oriented hiring manager.</p>

      <h3>5. Hiding Your GitHub and Portfolio</h3>
      <p>For a software engineer, your code is your credential. Make your GitHub, personal website, or portfolio link prominent in your contact section. A resume without links to real work is a missed opportunity to provide concrete proof of your skills.</p>
    `
  },
  {
    id: '4',
    slug: 'how-to-write-a-resume-that-passes-ats-2025',
    title: 'How to Write a Resume That Passes ATS in 2025',
    date: 'July 7, 2025',
    author: 'Emily Carter',
    category: 'ATS Optimization',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Learn the latest strategies to ensure your resume gets past Applicant Tracking Systems and into the hands of real recruiters in 2025.',
    content: `
      <h2>What is an ATS?</h2>
      <p>An Applicant Tracking System (ATS) is software used by employers to filter and rank resumes. In 2025, over 90% of large companies use ATS to streamline hiring.</p>
      <h3>How to Pass the ATS</h3>
      <ul>
        <li><strong>Use Standard Headings:</strong> Stick to common section titles like "Work Experience" and "Education".</li>
        <li><strong>Include Keywords:</strong> Mirror the job description's keywords in your resume.</li>
        <li><strong>Save as PDF or DOCX:</strong> Unless the job posting says otherwise, these formats are safest.</li>
        <li><strong>Avoid Graphics:</strong> ATS can't read images or text in graphics.</li>
      </ul>
      <h3>Pro Tip</h3>
      <p>Test your resume by uploading it to a free ATS checker before applying!</p>
    `
  },
  {
    id: '5',
    slug: 'top-10-resume-mistakes-tech-professionals',
    title: 'Top 10 Resume Mistakes Tech Professionals Make (and How to Fix Them)',
    date: 'July 6, 2025',
    author: 'Michael Lee',
    category: 'Resume Tips',
    image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Avoid these common pitfalls to make your tech resume stand out and land more interviews.',
    content: `
      <h2>Common Mistakes</h2>
      <ol>
        <li>Using outdated skills (e.g., Flash, jQuery as primary skills)</li>
        <li>Walls of text—no bullet points</li>
        <li>Generic job descriptions</li>
        <li>Typos and grammar errors</li>
        <li>Missing links to GitHub or portfolio</li>
        <li>Unprofessional email address</li>
        <li>Too much personal info</li>
        <li>Unexplained employment gaps</li>
        <li>Wrong file format</li>
        <li>Not customizing for each job</li>
      </ol>
      <h3>How to Fix Them</h3>
      <p>Proofread, use action verbs, and always tailor your resume to the job description.</p>
    `
  },
  {
    id: '6',
    slug: 'ultimate-guide-ai-powered-resume-analysis',
    title: 'The Ultimate Guide to AI-Powered Resume Analysis',
    date: 'July 5, 2025',
    author: 'Sophia Turner',
    category: 'AI & Automation',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Discover how AI is revolutionizing resume reviews and how you can use it to your advantage.',
    content: `
      <h2>How AI Analyzes Resumes</h2>
      <p>AI tools scan for keywords, structure, and even tone. They can provide instant feedback on skills gaps and formatting.</p>
      <h3>Benefits of AI Resume Analysis</h3>
      <ul>
        <li>Instant, unbiased feedback</li>
        <li>ATS compatibility checks</li>
        <li>Personalized improvement tips</li>
      </ul>
      <h3>Try It Yourself</h3>
      <p>Use VeoResume's AI-powered analysis to get actionable insights before you apply!</p>
    `
  },
  {
    id: '7',
    slug: 'showcase-soft-skills-technical-resume',
    title: 'How to Showcase Soft Skills on a Technical Resume',
    date: 'July 4, 2025',
    author: 'Priya Nair',
    category: 'Career Growth',
    image: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Technical skills get you noticed, but soft skills get you hired. Learn how to highlight teamwork, communication, and leadership on your resume.',
    content: `
      <h2>Why Soft Skills Matter</h2>
      <p>Employers want well-rounded candidates. Soft skills like communication, teamwork, and adaptability are crucial in tech roles.</p>
      <h3>How to Highlight Soft Skills</h3>
      <ul>
        <li>Use real examples: "Led a team of 4 engineers to deliver a project ahead of schedule."</li>
        <li>Include soft skills in your summary and achievements.</li>
        <li>Show, don't just tell—quantify your impact.</li>
      </ul>
    `
  },
  {
    id: '8',
    slug: 'resume-templates-best-style-career',
    title: 'Resume Templates: Which Style Is Best for Your Career?',
    date: 'July 3, 2025',
    author: 'Carlos Mendes',
    category: 'Resume Design',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Chronological, functional, or hybrid? Find out which resume template works best for your experience and goals.',
    content: `
      <h2>Types of Resume Templates</h2>
      <ul>
        <li><strong>Chronological:</strong> Best for steady career growth.</li>
        <li><strong>Functional:</strong> Focuses on skills, great for career changers.</li>
        <li><strong>Hybrid:</strong> Combines both, ideal for most tech professionals.</li>
      </ul>
      <h3>Choose What Fits You</h3>
      <p>Pick a template that highlights your strengths and matches the job you want.</p>
    `
  },
  {
    id: '9',
    slug: 'quantify-achievements-resume-examples',
    title: 'How to Quantify Achievements on Your Resume (With Examples)',
    date: 'July 2, 2025',
    author: 'Liam Chen',
    category: 'Resume Tips',
    image: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Numbers speak louder than words. Learn how to use metrics to make your resume stand out.',
    content: `
      <h2>Why Quantify?</h2>
      <p>Recruiters love numbers. They show the scale and impact of your work.</p>
      <h3>Examples</h3>
      <ul>
        <li>"Reduced server downtime by 30%"</li>
        <li>"Managed a $100K project budget"</li>
        <li>"Increased user engagement by 50%"</li>
      </ul>
      <p>Always add numbers where possible!</p>
    `
  },
  {
    id: '10',
    slug: 'best-resume-fonts-colors-modern-job-seekers',
    title: 'The Best Resume Fonts and Colors for Modern Job Seekers',
    date: 'July 1, 2025',
    author: 'Ava Brooks',
    category: 'Resume Design',
    image: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Your resume\'s look matters. Discover the best fonts and color schemes for a professional, modern impression.',
    content: `
      <h2>Top Fonts</h2>
      <ul>
        <li>Inter</li>
        <li>Roboto</li>
        <li>Helvetica Neue</li>
        <li>Georgia (for headings)</li>
      </ul>
      <h3>Color Tips</h3>
      <ul>
        <li>Use one accent color (blue, purple, or green work well)</li>
        <li>Keep backgrounds white or very light</li>
        <li>Ensure high contrast for readability</li>
      </ul>
    `
  },
  {
    id: '11',
    slug: 'write-compelling-summary-resume',
    title: 'How to Write a Compelling Summary for Your Resume',
    date: 'June 30, 2025',
    author: 'Noah Kim',
    category: 'Resume Writing',
    image: 'https://images.unsplash.com/photo-1503676382389-4809596d5290?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Your summary is your elevator pitch. Learn how to write one that grabs attention and gets interviews.',
    content: `
      <h2>What to Include</h2>
      <ul>
        <li>Years of experience</li>
        <li>Key skills</li>
        <li>Biggest achievements</li>
        <li>What you\'re looking for</li>
      </ul>
      <h3>Example</h3>
      <p>"Full-stack developer with 5+ years\' experience building scalable web apps. Expert in React and Node.js. Seeking to join a fast-growing SaaS company."</p>
    `
  },
  {
    id: '12',
    slug: 'entry-level-tech-resumes-recruiters-want',
    title: 'Entry-Level Tech Resumes: What Recruiters Want to See',
    date: 'June 29, 2025',
    author: 'Samantha Green',
    category: 'Job Search',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Just starting out? Here\'s what tech recruiters look for in entry-level resumes.',
    content: `
      <h2>Key Sections</h2>
      <ul>
        <li>Education and relevant coursework</li>
        <li>Projects (with links!)</li>
        <li>Internships or volunteer work</li>
        <li>Technical and soft skills</li>
      </ul>
      <h3>Pro Tip</h3>
      <p>Don\'t worry if you lack experience—show your passion and willingness to learn!</p>
    `
  },
  {
    id: '13',
    slug: 'optimize-linkedin-profile-job-search-success',
    title: 'How to Optimize Your LinkedIn Profile for Job Search Success',
    date: 'June 28, 2025',
    author: 'David Patel',
    category: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=800&q=80',
    excerpt: 'LinkedIn is your digital resume. Learn how to make your profile stand out to recruiters and hiring managers.',
    content: `
      <h2>LinkedIn Optimization Tips</h2>
      <ul>
        <li>Use a professional photo</li>
        <li>Write a keyword-rich headline</li>
        <li>Fill out the About section with your story</li>
        <li>Add projects, skills, and recommendations</li>
      </ul>
      <h3>Stay Active</h3>
      <p>Engage with posts, share your work, and connect with industry leaders.</p>
    `
  },
  {
    id: '14',
    slug: 'power-action-verbs-transform-resume-language',
    title: 'The Power of Action Verbs: Transform Your Resume Language',
    date: 'June 27, 2025',
    author: 'Olivia Smith',
    category: 'Resume Writing',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Action verbs make your resume dynamic and engaging. See the best verbs to use and how to use them.',
    content: `
      <h2>Why Use Action Verbs?</h2>
      <p>They show initiative and impact. Start each bullet with a strong verb.</p>
      <h3>Examples</h3>
      <ul>
        <li>Developed</li>
        <li>Led</li>
        <li>Optimized</li>
        <li>Launched</li>
        <li>Improved</li>
      </ul>
      <p>Replace "Responsible for..." with a powerful verb!</p>
    `
  },
  {
    id: '15',
    slug: 'build-portfolio-complements-resume',
    title: 'How to Build a Portfolio That Complements Your Resume',
    date: 'June 26, 2025',
    author: 'Lucas Wang',
    category: 'Portfolio',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?auto=format&fit=crop&w=800&q=80',
    excerpt: 'A strong portfolio can set you apart. Learn what to include and how to link it to your resume.',
    content: `
      <h2>Portfolio Essentials</h2>
      <ul>
        <li>Showcase 3-5 best projects</li>
        <li>Include code samples and live demos</li>
        <li>Write brief case studies</li>
        <li>Link to your resume and LinkedIn</li>
      </ul>
      <h3>Keep It Updated</h3>
      <p>Refresh your portfolio regularly as you grow!</p>
    `
  },
  {
    id: '16',
    slug: 'remote-work-resumes-tips-global-market',
    title: 'Remote Work Resumes: Tips for Standing Out in a Global Market',
    date: 'June 25, 2025',
    author: 'Fatima Alvi',
    category: 'Remote Work',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Remote jobs are booming. Here\'s how to tailor your resume for remote opportunities.',
    content: `
      <h2>What Recruiters Want</h2>
      <ul>
        <li>Experience with remote tools (Slack, Zoom, Trello)</li>
        <li>Self-motivation and time management</li>
        <li>Clear communication skills</li>
      </ul>
      <h3>Highlight Remote Experience</h3>
      <p>Mention any remote work or distributed teams you've been part of.</p>
    `
  },
  {
    id: '17',
    slug: 'prepare-ai-powered-job-interviews',
    title: 'How to Prepare for AI-Powered Job Interviews',
    date: 'June 24, 2025',
    author: 'Ethan Brown',
    category: 'Interview Prep',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?auto=format&fit=crop&w=800&q=80',
    excerpt: 'AI interviews are here. Learn how to ace video, coding, and automated assessments.',
    content: `
      <h2>What to Expect</h2>
      <ul>
        <li>Automated video questions</li>
        <li>Timed coding challenges</li>
        <li>Behavioral analysis</li>
      </ul>
      <h3>How to Prepare</h3>
      <ul>
        <li>Practice with online interview tools</li>
        <li>Test your tech setup</li>
        <li>Be concise and clear in responses</li>
      </ul>
    `
  },
  {
    id: '18',
    slug: 'role-certifications-tech-resumes',
    title: 'The Role of Certifications in Tech Resumes',
    date: 'June 23, 2025',
    author: 'Grace Park',
    category: 'Certifications',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Certifications can boost your resume. Find out which ones matter most in tech and how to list them.',
    content: `
      <h2>Top Certifications</h2>
      <ul>
        <li>AWS Certified Solutions Architect</li>
        <li>Google Cloud Professional</li>
        <li>Certified ScrumMaster</li>
        <li>CompTIA Security+</li>
      </ul>
      <h3>How to List</h3>
      <p>Include cert name, issuer, and date. Place them after your education or in a dedicated section.</p>
    `
  },
  {
    id: '19',
    slug: 'address-employment-gaps-resume',
    title: 'How to Address Employment Gaps on Your Resume',
    date: 'June 22, 2025',
    author: 'Isabella Rossi',
    category: 'Resume Writing',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Gaps happen. Learn how to explain them honestly and positively on your resume.',
    content: `
      <h2>Be Honest</h2>
      <p>Don\'t hide gaps—address them in your summary or cover letter.</p>
      <h3>What to Say</h3>
      <ul>
        <li>Briefly explain the reason (e.g., study, family, travel)</li>
        <li>Highlight skills or projects from that time</li>
        <li>Show you\'re ready to return to work</li>
      </ul>
    `
  },
  {
    id: '20',
    slug: 'importance-customizing-resume-each-application',
    title: 'The Importance of Customizing Your Resume for Each Application',
    date: 'June 21, 2025',
    author: 'Jack Wilson',
    category: 'Job Search',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=800&q=80',
    excerpt: 'One-size-fits-all resumes don\'t work. Here\'s why you should tailor your resume for every job.',
    content: `
      <h2>Why Customize?</h2>
      <ul>
        <li>Shows you read the job description</li>
        <li>Highlights the most relevant skills</li>
        <li>Improves ATS ranking</li>
      </ul>
      <h3>How to Do It</h3>
      <ul>
        <li>Mirror keywords from the posting</li>
        <li>Reorder sections to match priorities</li>
        <li>Update your summary for each role</li>
      </ul>
    `
  },
  {
    id: '21',
    slug: 'use-keywords-get-resume-noticed',
    title: 'How to Use Keywords to Get Your Resume Noticed',
    date: 'June 20, 2025',
    author: 'Maya Singh',
    category: 'ATS Optimization',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Keywords are the secret to getting past ATS. Learn how to find and use them effectively.',
    content: `
      <h2>Where to Find Keywords</h2>
      <ul>
        <li>Job descriptions</li>
        <li>Company websites</li>
        <li>Industry blogs</li>
      </ul>
      <h3>How to Use</h3>
      <ul>
        <li>Include in skills, experience, and summary</li>
        <li>Don't overstuff—keep it natural</li>
      </ul>
    `
  },
  {
    id: '22',
    slug: 'future-resume-design-trends-2025',
    title: 'The Future of Resume Design: Trends for 2025 and Beyond',
    date: 'June 19, 2025',
    author: 'Sofia Martinez',
    category: 'Resume Design',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=800&q=80',
    excerpt: 'Stay ahead of the curve with the latest trends in resume design and technology.',
    content: `
      <h2>2025 Resume Trends</h2>
      <ul>
        <li>Minimalist layouts</li>
        <li>Subtle color accents</li>
        <li>Integrated QR codes for portfolios</li>
        <li>AI-powered customization</li>
      </ul>
      <h3>What's Next?</h3>
      <p>Expect more interactive and personalized resumes as tech evolves.</p>
    `
  },
  {
    id: '23',
    slug: 'write-resume-no-professional-experience',
    title: 'How to Write a Resume With No Professional Experience',
    date: 'June 18, 2025',
    author: 'Ben Taylor',
    category: 'Resume Writing',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?auto=format&fit=crop&w=800&q=80',
    excerpt: 'No experience? No problem. Learn how to build a strong resume from scratch.',
    content: `
      <h2>What to Focus On</h2>
      <ul>
        <li>Education and coursework</li>
        <li>Personal and class projects</li>
        <li>Volunteer work</li>
        <li>Transferable skills</li>
      </ul>
      <h3>Pro Tip</h3>
      <p>Show your passion and willingness to learn. Everyone starts somewhere!</p>
    `
  },
]; 