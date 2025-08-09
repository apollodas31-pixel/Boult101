// Pricing plans for different subscription levels
export interface PricingPlan {
  id: string;
  name: string;
  price: {
    monthly: number;
    yearly: number;
  };
  description: string;
  features: {
    name: string;
    included: boolean;
    highlight?: boolean;
  }[];
  popular?: boolean;
  color?: string;
  buttonText: string;
  buttonStyle?: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: {
      monthly: 0,
      yearly: 0
    },
    description: 'Perfect for trying out our resume builder',
    features: [
      { name: '5 Resume templates', included: true },
      { name: '1 Resume download', included: true },
      { name: 'ATS Checker (2 reports only)', included: true, highlight: true },
      { name: 'Text-Mode Interview Simulator (1 session)', included: true },
      { name: 'Voice-Mode Interview Simulator', included: false },
      { name: 'Video-Mode AI Interview', included: false },
      { name: 'Career Suggestions', included: false },
    ],
    buttonText: 'Get Started',
    buttonStyle: 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: {
      monthly: 24,
      yearly: 230
    },
    description: 'Everything you need for job hunting',
    features: [
      { name: 'All resume templates', included: true },
      { name: 'Unlimited resume downloads', included: true },
      { name: 'ATS Checker (25 reports/month)', included: true, highlight: true },
      { name: 'Text-Mode Interview (20 sessions/month)', included: true },
      { name: 'Voice-Mode Interview (5 sessions/month)', included: true },
      { name: 'Video-Mode AI Interview (1 session/month)', included: true },
      { name: 'Career Suggestions', included: true },
      { name: 'Salary Analyzer', included: true },
      { name: 'Skill-Gap Analysis', included: true },
      { name: 'Certification Prep', included: false },
    ],
    popular: true,
    color: 'bg-gradient-to-br from-blue-600 to-indigo-600',
    buttonText: 'Go Pro',
    buttonStyle: 'bg-white text-blue-600 hover:bg-blue-50'
  },
  {
    id: 'premium',
    name: 'Premium',
    price: {
      monthly: 42,
      yearly: 403
    },
    description: 'For serious career advancement',
    features: [
      { name: 'All Pro features', included: true },
      { name: 'Unlimited ATS Checker reports', included: true, highlight: true },
      { name: 'Text-Mode Interview (50 sessions/month)', included: true },
      { name: 'Voice-Mode Interview (15 sessions/month)', included: true },
      { name: 'Video-Mode AI Interview (5 sessions/month)', included: true },
      { name: 'Full Certification Prep with mock exams', included: true },
      { name: 'Priority support', included: true },
    ],
    buttonText: 'Get Premium',
    buttonStyle: 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
  }
]; 