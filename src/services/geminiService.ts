import { Resume } from '../types/resume';

// Function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };
    reader.onerror = error => reject(error);
  });
};

// Interface for the parsed resume data
interface ParsedResume {
  personalDetails: {
    firstName: string;
    lastName: string;
    jobTitle: string;
    email: string;
    phone: string;
    address: string;
    city?: string;
    country?: string;
  };
  summary: string;
  employmentHistory: Array<{
    jobTitle: string;
    employer: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
    city?: string;
  }>;
  education: Array<{
    school: string;
    degree: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
    city?: string;
  }>;
  skills: Array<{
    name: string;
    level: string | number;
    category?: string;
  }>;
  certifications?: Array<{
    name: string;
    institution: string;
    date: string;
    description: string;
  }>;
  projects?: Array<{
    name: string;
    organization: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  }>;
  internships?: Array<{
    position: string;
    company: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  }>;
}

// Function to extract resume data using Gemini API
export const extractResumeData = async (file: File): Promise<Resume> => {
  try {
    // Convert file to base64
    const base64Data = await fileToBase64(file);
    
    // Get API key from environment variables
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    
    if (!apiKey) {
      throw new Error('Gemini API key is not configured');
    }
    
    // Determine file type for MIME type
    let mimeType = '';
    if (file.type === 'application/pdf') {
      mimeType = 'application/pdf';
    } else if (file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      mimeType = 'application/msword';
    } else {
      throw new Error('Unsupported file type');
    }
    
    // Prepare request to Gemini API
    const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Extract all relevant information from this resume and format it as a JSON object with the following structure:
                {
                  "personalDetails": {
                    "firstName": "",
                    "lastName": "",
                    "jobTitle": "",
                    "email": "",
                    "phone": "",
                    "address": "",
                    "city": "",
                    "country": ""
                  },
                  "summary": "",
                  "employmentHistory": [
                    {
                      "jobTitle": "",
                      "employer": "",
                      "startDate": "",
                      "endDate": "",
                      "current": false,
                      "description": "",
                      "city": ""
                    }
                  ],
                  "education": [
                    {
                      "school": "",
                      "degree": "",
                      "startDate": "",
                      "endDate": "",
                      "current": false,
                      "description": "",
                      "city": ""
                    }
                  ],
                  "skills": [
                    {
                      "name": "",
                      "level": "Intermediate",
                      "category": ""
                    }
                  ],
                  "certifications": [
                    {
                      "name": "",
                      "institution": "",
                      "date": "",
                      "description": ""
                    }
                  ],
                  "projects": [
                    {
                      "name": "",
                      "organization": "",
                      "startDate": "",
                      "endDate": "",
                      "current": false,
                      "description": ""
                    }
                  ],
                  "internships": [
                    {
                      "position": "",
                      "company": "",
                      "startDate": "",
                      "endDate": "",
                      "current": false,
                      "description": ""
                    }
                  ]
                }
                
                For dates, use the format "YYYY-MM" (e.g., "2022-01").
                For "current" fields, set to true if it's a current position/education, otherwise false.
                For skills, use "Beginner", "Intermediate", "Advanced", or "Expert" as level values.
                If any field is missing or not found in the resume, leave it as an empty string or empty array as appropriate.
                Return ONLY the JSON object, no additional text or explanation.`
              },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 8192,
          topK: 40,
          topP: 0.95
        }
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API error: ${error.error?.message || 'Unknown error'}`);
    }
    
    const data = await response.json();
    
    // Extract the JSON string from the response
    let jsonString = '';
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content?.parts?.length > 0) {
      jsonString = data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Invalid response from Gemini API');
    }
    
    // Clean up the JSON string (remove markdown code blocks if present)
    jsonString = jsonString.replace(/```json\s*|\s*```/g, '');
    
    // Parse the JSON string
    const parsedData: ParsedResume = JSON.parse(jsonString);
    
    // Convert the parsed data to the Resume format
    const resume: Resume = {
      id: crypto.randomUUID(),
      personalDetails: {
        firstName: parsedData.personalDetails.firstName || '',
        lastName: parsedData.personalDetails.lastName || '',
        jobTitle: parsedData.personalDetails.jobTitle || '',
        email: parsedData.personalDetails.email || '',
        phone: parsedData.personalDetails.phone || '',
        address: parsedData.personalDetails.address || '',
        city: parsedData.personalDetails.city || '',
        country: parsedData.personalDetails.country || '',
        photo: ''
      },
      summary: parsedData.summary || '',
      employmentHistory: (parsedData.employmentHistory || []).map(job => ({
        id: crypto.randomUUID(),
        jobTitle: job.jobTitle || '',
        employer: job.employer || '',
        startDate: job.startDate || '',
        endDate: job.endDate || '',
        current: job.current || false,
        description: job.description || '',
        city: job.city || ''
      })),
      education: (parsedData.education || []).map(edu => ({
        id: crypto.randomUUID(),
        school: edu.school || '',
        degree: edu.degree || '',
        startDate: edu.startDate || '',
        endDate: edu.endDate || '',
        current: edu.current || false,
        description: edu.description || '',
        city: edu.city || ''
      })),
      skills: (parsedData.skills || []).map(skill => ({
        id: crypto.randomUUID(),
        name: skill.name || '',
        level: skill.level || 'Intermediate',
        category: skill.category || ''
      })),
      certifications: (parsedData.certifications || []).map(cert => ({
        id: crypto.randomUUID(),
        name: cert.name || '',
        institution: cert.institution || '',
        date: cert.date || '',
        description: cert.description || ''
      })),
      projects: (parsedData.projects || []).map(project => ({
        id: crypto.randomUUID(),
        name: project.name || '',
        organization: project.organization || '',
        startDate: project.startDate || '',
        endDate: project.endDate || '',
        current: project.current || false,
        description: project.description || ''
      })),
      internships: (parsedData.internships || []).map(internship => ({
        id: crypto.randomUUID(),
        position: internship.position || '',
        company: internship.company || '',
        startDate: internship.startDate || '',
        endDate: internship.endDate || '',
        current: internship.current || false,
        description: internship.description || ''
      })),
      templateId: 'toronto', // Default template
      accentColor: '#2563eb', // Default blue color
      fontSettings: {
        primary: 'Inter',
        secondary: 'Inter',
        size: 'medium',
        spacing: 100,
      },
      paperFormat: 'A4',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isEmptyResume: false
    };
    
    return resume;
  } catch (error) {
    console.error('Error extracting resume data:', error);
    throw error;
  }
};

// Function to generate freeform text using Gemini API
export const generateText = async (prompt: string): Promise<string> => {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Gemini API key is not configured');
    }

    const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 8192,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content?.parts?.length > 0) {
      return data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Invalid response from Gemini API');
    }
  } catch (error) {
    console.error('Error generating text with Gemini:', error);
    throw error;
  }
};

export default {
  extractResumeData,
  generateText
}; 