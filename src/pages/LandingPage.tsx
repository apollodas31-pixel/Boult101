import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useAnimation, Variants } from 'framer-motion';
import '../styles/LandingPage.css';
import AuthModal from '../components/AuthModal';
import LogoIcon from '../components/LogoIcon';
import { FiFileText, FiCheckCircle, FiChevronDown, FiUser, FiEdit, FiPlusCircle, FiTool, FiArrowRight, FiX, FiLock, FiChevronUp, FiActivity } from 'react-icons/fi';
import { pricingPlans, PricingPlan } from '../data/pricing';
import FloatingResumes from '../components/backgrounds/FloatingResumes';
import MeshBackground from '../components/backgrounds/MeshBackground';
import FeatureCard, { features } from '../components/FeatureCard';
import { LogoCarouselDemo } from '../components/ui/logo-carousel-demo';

// Types for our data
interface Template {
  id: string;
  name: string;
  image: string;
  description: string;
  popular?: boolean;
  thumbnail?: string;
  supportedFormats?: string[];
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  quote: string;
  rating: number;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  isOpen: boolean;
}

interface JobType {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
}

// Animation variants types
interface AnimationVariants {
  hidden: any;
  visible: any;
  [key: string]: any; // Add index signature for compatibility with framer-motion Variants
}

// New component for testimonial cards
interface TestimonialCardProps {
  avatar: string;
  name: string;
  role: string;
  quote: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = React.memo(({ avatar, name, role, quote }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm text-center">
    <img src={avatar} alt={name} className="w-16 h-16 rounded-full mx-auto mb-4" />
    <p className="text-gray-600 mb-4 italic">"{quote}"</p>
    <p className="font-semibold text-gray-800">{name}</p>
    <p className="text-sm text-gray-500">{role}</p>
  </div>
));

// Main LandingPage Component
const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState('template1');
  const [activeJobType, setActiveJobType] = useState('executive');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [yearlyBilling, setYearlyBilling] = useState(false);
  const [hoveredPlanId, setHoveredPlanId] = useState<string | null>(
    pricingPlans.find((p) => p.popular)?.id || null
  );
  
  // Templates data
  const templatesData = useMemo<Template[]>(() => [
    {
      id: 'template1',
      name: 'Executive Resume',
      image: '/images/templates/executive.jpg',
      description: 'Professional template for senior positions with clean layout and emphasis on achievements.',
      popular: true
    },
    {
      id: 'template2',
      name: 'Creative Portfolio',
      image: '/images/templates/creative.jpg',
      description: 'Stand out with this modern design perfect for creative professionals.'
    },
    {
      id: 'template3',
      name: 'Technical Specialist',
      image: '/images/templates/technical.jpg',
      description: 'Showcase your technical skills and projects with this detailed template.'
    },
    {
      id: 'template4',
      name: 'Entry Level',
      image: '/images/templates/entry-level.jpg',
      description: 'Perfect for recent graduates and those starting their career journey.'
    }
  ], []);

  // Job types
  const [jobTypes, setJobTypes] = useState<JobType[]>([
    {
      id: 'executive',
      title: 'Executive',
      icon: <FiUser size={24} />,
      description: 'For C-level, directors, and senior management roles'
    },
    {
      id: 'creative',
      title: 'Creative',
      icon: <FiEdit size={24} />,
      description: 'For designers, writers, and artistic professionals'
    },
    {
      id: 'technical',
      title: 'Technical',
      icon: <FiTool size={24} />,
      description: 'For engineers, developers, and IT specialists'
    },
    {
      id: 'entry',
      title: 'Entry Level',
      icon: <FiPlusCircle size={24} />,
      description: 'For students, graduates, and career changers'
    }
  ]);

  // Animation variants
  const fadeIn: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariant: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  // Refs for scroll sections
  const sectionsRef = useRef<{ [key: string]: HTMLElement | null }>({
    templates: null,
    features: null,
    pricing: null,
    faq: null
  });

  // Testimonials data
  const testimonials = useMemo<Testimonial[]>(() => [
    {
      id: 'testimonial1',
      name: 'Liam Johnson',
      role: 'Software Engineer',
      company: 'TechCorp',
      quote: 'This resume builder helped me land interviews at top tech companies. The ATS optimization is a game-changer!',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
      rating: 5
    },
    {
      id: 'testimonial2',
      name: 'Olivia Brown',
      role: 'Marketing Director',
      company: 'BrandBoost',
      quote: 'I love how easy it is to customize templates and highlight my experience. Got three interview calls within a week!',
      avatar: 'https://randomuser.me/api/portraits/women/81.jpg',
      rating: 5
    },
    {
      id: 'testimonial3',
      name: 'Lucas Martin',
      role: 'UX Designer',
      company: 'DesignHub',
      quote: 'The templates are beautiful and the AI suggestions made writing my accomplishments so much easier.',
      avatar: 'https://randomuser.me/api/portraits/men/71.jpg',
      rating: 4
    },
    {
      id: 'testimonial4',
      name: 'Sofia González',
      role: 'Data Scientist',
      company: 'DataViz Analytics',
      quote: 'As someone with a technical background, I appreciated how the resume builder helped me translate complex projects into clear achievements.',
      avatar: 'https://randomuser.me/api/portraits/women/66.jpg',
      rating: 5
    },
    {
      id: 'testimonial5',
      name: 'Ethan Kim',
      role: 'HR Manager',
      company: 'Global Staffing Inc.',
      quote: 'From an HR perspective, the resumes created with this tool are exactly what recruiters want to see. Clean, scannable, and highlighting the right information.',
      avatar: 'https://randomuser.me/api/portraits/men/40.jpg',
      rating: 5
    },
    {
      id: 'testimonial6',
      name: 'Priya Nair',
      role: 'Product Manager',
      company: 'InnovateTech',
      quote: 'The AI suggestions helped me quantify my achievements in a way I never thought possible. Secured a 25% higher salary offer than expected!',
      avatar: 'https://randomuser.me/api/portraits/women/25.jpg',
      rating: 5
    },
    {
      id: 'testimonial7',
      name: 'Jack Wilson',
      role: 'Financial Analyst',
      company: 'Investment Partners',
      quote: 'The industry-specific templates were perfect for finance. My resume now speaks the language of financial services hiring managers.',
      avatar: 'https://randomuser.me/api/portraits/men/13.jpg',
      rating: 4
    },
    {
      id: 'testimonial8',
      name: 'Chloe Dubois',
      role: 'Sales Director',
      company: 'Growth Solutions',
      quote: 'After 15 years in sales, I needed a resume that showed progression. This tool helped me tell my career story perfectly.',
      avatar: 'https://randomuser.me/api/portraits/women/90.jpg',
      rating: 5
    },
    {
      id: 'testimonial9',
      name: 'Mateo Silva',
      role: 'Content Strategist',
      company: 'Media Pulse',
      quote: 'As a creative professional, I wanted a resume that was both visually appealing and ATS-friendly. This delivered exactly that!',
      avatar: 'https://randomuser.me/api/portraits/men/27.jpg',
      rating: 5
    },
    {
      id: 'testimonial10',
      name: 'Isabella Rossi',
      role: 'Project Manager',
      company: 'BuildRight Construction',
      quote: 'Transitioning from construction to tech project management was challenging. This resume builder helped me transfer my skills effectively.',
      avatar: 'https://randomuser.me/api/portraits/women/40.jpg',
      rating: 4
    },
    {
      id: 'testimonial11',
      name: 'Johan Müller',
      role: 'Healthcare Administrator',
      company: 'City Medical Center',
      quote: 'The healthcare-specific templates and keywords suggestions were invaluable. Received interview calls from top hospitals within days.',
      avatar: 'https://randomuser.me/api/portraits/men/36.jpg',
      rating: 5
    },
    {
      id: 'testimonial12',
      name: 'Mei Lin',
      role: 'Executive Chef',
      company: 'Fusion Hospitality Group',
      quote: 'Even in the culinary field, a great resume matters. This tool helped me showcase my creativity and management skills equally well.',
      avatar: 'https://randomuser.me/api/portraits/women/83.jpg',
      rating: 4
    },
    {
      id: 'testimonial13',
      name: 'Ahmed Hassan',
      role: 'Environmental Scientist',
      company: 'EcoSolutions Research',
      quote: 'The resume templates helped me balance technical expertise with practical impact, which is crucial in the environmental science field.',
      avatar: 'https://randomuser.me/api/portraits/men/65.jpg',
      rating: 5
    },
    {
      id: 'testimonial14',
      name: 'Emily Thompson',
      role: 'Graphic Designer',
      company: 'Creative Minds Agency',
      quote: 'As a designer, I have high standards for visual presentation. This tool exceeded my expectations while keeping my resume ATS-friendly.',
      avatar: 'https://randomuser.me/api/portraits/women/62.jpg',
      rating: 5
    },
    {
      id: 'testimonial15',
      name: 'Aanya Sharma',
      role: 'Digital Marketing Specialist',
      company: 'Engage Digital',
      quote: 'The AI suggestions helped me highlight ROI and metrics in my marketing achievements, which ultimately helped me land my dream job.',
      avatar: 'https://randomuser.me/api/portraits/women/77.jpg',
      rating: 5
    }
  ], []);

  // Active testimonials state (for carousel)
  const [activeTestimonialIndices, setActiveTestimonialIndices] = useState<number[]>([0, 1, 2]);

  // Testimonial rotation effect
  useEffect(() => {
    const rotateTestimonials = () => {
      setActiveTestimonialIndices(prevIndices => {
        const nextStartIndex = (prevIndices[0] + 3) % testimonials.length;
        return Array.from({ length: 3 }, (_, i) => (nextStartIndex + i) % testimonials.length);
      });
    };

    const rotationTimer = setInterval(rotateTestimonials, 5000); // Rotate every 5 seconds
    return () => clearInterval(rotationTimer);
  }, [testimonials.length]);

  // FAQ items
  const [faqItems, setFaqItems] = useState<FAQItem[]>([
    {
      id: 'faq1',
      question: 'How does the ATS optimization work?',
      answer: 'Our resume builder analyzes your content against industry-specific keywords and formatting standards to ensure your resume passes through Applicant Tracking Systems successfully.',
      isOpen: true
    },
    {
      id: 'faq2',
      question: 'Can I download my resume in different formats?',
      answer: 'Yes, you can download your completed resume in PDF, DOCX, and TXT formats to suit different application requirements.',
      isOpen: false
    },
    {
      id: 'faq3',
      question: 'Is my data secure?',
      answer: 'We take data security seriously. All your information is encrypted and we never share your personal data with third parties.',
      isOpen: false
    },
    {
      id: 'faq4',
      question: 'How much does it cost?',
      answer: 'We offer a free basic plan with essential features. Premium plans start at $9.99/month with advanced features like unlimited downloads, AI suggestions, and priority support.',
      isOpen: false
    }
  ]);

  // Toggle FAQ items
  const toggleFAQ = useCallback((id: string) => {
    setFaqItems((prevFaqItems) =>
      prevFaqItems.map((item) =>
        item.id === id ? { ...item, isOpen: !item.isOpen } : { ...item, isOpen: false }
      )
    );
  }, []);

  // Handle scroll events for navbar transparency
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      setShowScrollTop(currentScrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter templates by job type
  const filterTemplatesByJobType = useCallback((jobTypeId: string) => {
    setActiveJobType(jobTypeId);
    // In a real app, you would filter templates based on job type
    // For now, we'll just change the active job type
  }, []);

  // Handle authentication success
  const handleAuthSuccess = useCallback(() => {
    // Close modals
    setIsSignInModalOpen(false);
    setIsSignUpModalOpen(false);
    
    // Navigate to dashboard
    navigate('/dashboard');
  }, [navigate]);

  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
  };

  const logoVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="landing-page bg-gradient-to-b from-purple-50 via-blue-50 to-white">
      {/* Navigation */}
      <header className={`fixed w-full z-50 transition-all duration-300 ${scrollY > 50 ? 'py-2' : 'py-4'}`}>
        <div className="container mx-auto px-4">
          <div className={`flex justify-between items-center rounded-xl px-6 transition-all duration-300 backdrop-blur-lg border border-white/20 transform hover:-translate-y-1 hover:shadow-2xl ${
            scrollY > 50 
              ? 'bg-indigo-50/80 shadow-lg py-2' 
              : 'bg-indigo-50/70 shadow-md py-3'
          }`}>
            {/* Logo */}
                <LogoIcon />

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              <a href="#templates" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 py-2 px-3 rounded-md hover:bg-white/50">Templates</a>
              <a href="#features" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 py-2 px-3 rounded-md hover:bg-white/50">Features</a>
              <a href="#pricing" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 py-2 px-3 rounded-md hover:bg-white/50">Pricing</a>
              <a href="#faq" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 py-2 px-3 rounded-md hover:bg-white/50">FAQ</a>
            </nav>
            
            <div className="hidden md:flex items-center space-x-4">
                <button 
                  onClick={() => setIsSignInModalOpen(true)}
                  className="text-gray-700 font-medium transition-all duration-300 py-2 px-4 rounded-lg border border-transparent hover:border-gray-400/50 hover:bg-white/30"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => setIsSignUpModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Sign Up Free
                </button>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-gray-700 hover:bg-blue-50 p-2 rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          
          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden bg-white rounded-lg mt-2 shadow-lg overflow-hidden"
              >
                <div className="container mx-auto px-4 py-4 flex flex-col space-y-4">
                  <a href="#templates" className="text-gray-700 hover:text-blue-600 transition-colors hover:bg-blue-50 p-2 rounded-lg">Templates</a>
                  <a href="#features" className="text-gray-700 hover:text-blue-600 transition-colors hover:bg-blue-50 p-2 rounded-lg">Features</a>
                  <a href="#pricing" className="text-gray-700 hover:text-blue-600 transition-colors hover:bg-blue-50 p-2 rounded-lg">Pricing</a>
                  <a href="#faq" className="text-gray-700 hover:text-blue-600 transition-colors hover:bg-blue-50 p-2 rounded-lg">FAQ</a>
                  <button 
                    onClick={() => {
                      setIsSignInModalOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    className="text-blue-600 hover:text-blue-700 font-medium transition-colors text-left hover:bg-blue-50 p-2 rounded-lg"
                  >
                    Sign In
                  </button>
                  <button 
                    onClick={() => {
                      setIsSignUpModalOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors w-full text-center hover:shadow-md"
                  >
                    Sign Up Free
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main>
        {/* Hero Section with Enhanced Design */}
        <section className="relative pt-32 pb-20 overflow-hidden text-gray-800" style={{
          background: "radial-gradient(circle at 70% 30%, #ffffff 0%, rgba(255, 255, 255, 0) 25%), radial-gradient(circle at 30% 70%, #ffffff 0%, rgba(255, 255, 255, 0) 25%), linear-gradient(135deg, #a0b4fd 0%, #93c5fd 50%, #c4b5fd 75%, #ffffff 100%)"
        }}>
          {/* Animated background elements */}
          <FloatingResumes />
          
          <div className="container relative mx-auto px-4 z-10">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-1/2 mb-12 md:mb-0">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-gradient-to-r from-blue-500/10 to-indigo-500/10 backdrop-blur-sm border border-blue-200/30 shadow-sm">
                    <span className="text-sm font-medium flex items-center text-blue-700">
                      <span className="flex h-2.5 w-2.5 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                      AI-Powered Resume Builder
                    </span>
                  </div>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-black">
                    Create an <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">ATS-Optimized</span> Resume in Minutes
                  </h1>
                  <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg">
                    Stand out from the competition with professionally designed templates and AI-powered content suggestions.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={() => setIsSignUpModalOpen(true)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-7 py-3.5 rounded-lg font-medium text-lg transition-all hover:shadow-lg hover:shadow-blue-500/30 flex items-center justify-center group"
                    >
                      Get Started Free
                      <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <a 
                      onClick={() => setIsSignUpModalOpen(true)}
                      className="border-2 border-blue-600 bg-white/50 hover:bg-blue-50 text-blue-700 px-7 py-3.5 rounded-lg font-medium text-lg transition-colors flex items-center justify-center backdrop-blur-sm shadow-sm group cursor-pointer"
                      role="button"
                    >
                      Check Your Resume Score
                      <FiActivity className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                  <div className="mt-12">
                    <div className="flex flex-col space-y-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex -space-x-3">
                          <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-md" />
                          <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-md" />
                          <img src="https://randomuser.me/api/portraits/men/46.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-md" />
                          <img src="https://randomuser.me/api/portraits/women/65.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-md" />
                          <img src="https://randomuser.me/api/portraits/men/63.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-md" />
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 border-2 border-white flex items-center justify-center text-xs font-medium text-white shadow-md">+2k</div>
                        </div>
                        <div className="flex items-center bg-white/90 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2.5 border border-blue-100/30">
                          <div className="flex text-yellow-400">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>
                          </div>
                          <span className="ml-2 text-sm font-semibold text-gray-800">4.9/5 from 2,000+ users</span>
                        </div>
                      </div>
                      <div className="bg-white/90 backdrop-blur-sm px-5 py-2.5 rounded-lg inline-block shadow-lg border border-blue-100/30">
                        <p className="text-sm font-semibold text-gray-800">Join thousands of professionals creating standout resumes</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
              <div className="md:w-1/2">
                <div className="relative" style={{ height: '500px', width: '100%' }}>
                  <div className="relative mx-auto" style={{ width: '320px', height: '450px' }}>
                    {/* Resume mockups with enhanced design */}
                    <motion.div
                      className="absolute left-0 right-0"
                      style={{ zIndex: 3 }}
                      initial={{ opacity: 0, y: 40, rotate: -5 }}
                      animate={{ 
                        opacity: [0, 1, 1, 0], 
                        y: [40, 0, 0, -40],
                        rotate: [-5, 0, 0, 5],
                        scale: [0.9, 1, 1, 0.9]
                      }}
                      transition={{ 
                        duration: 5,
                        times: [0, 0.1, 0.9, 1],
                        repeat: Infinity,
                        repeatDelay: 1
                      }}
                    >
                      <div className="bg-white rounded-xl shadow-xl p-5 border border-gray-100 backdrop-blur-sm bg-white/90" style={{ aspectRatio: '1/1.414' }}>
                        <div className="flex items-center mb-5 space-x-4">
                          <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md shadow-blue-500/20">
                            <div className="h-14 w-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-full text-white flex items-center justify-center text-lg font-bold ring-2 ring-white/30">JD</div>
                          </div>
                          <div className="flex-1">
                            <div className="h-6 bg-gradient-to-r from-gray-800 to-gray-700 rounded-md w-3/4 mb-2.5"></div>
                            <div className="h-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md w-1/2"></div>
                          </div>
                        </div>
                        <div className="space-y-3.5">
                            <div className="h-3.5 bg-gray-800 rounded-md w-1/3"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-5/6"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                        </div>
                         <div className="h-px bg-gradient-to-r from-blue-200 to-indigo-200 my-4"></div>
                        <div className="space-y-3.5">
                            <div className="h-3.5 bg-gray-800 rounded-md w-1/3"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-4/6"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Second resume mockup */}
                    <motion.div
                      className="absolute left-0 right-0"
                      style={{ zIndex: 2 }}
                      initial={{ opacity: 0, y: 40, rotate: 5 }}
                      animate={{ 
                        opacity: [0, 1, 1, 0], 
                        y: [40, 0, 0, -40],
                        rotate: [5, 0, 0, -5],
                        scale: [0.9, 1, 1, 0.9]
                      }}
                      transition={{ 
                        duration: 5,
                        times: [0, 0.1, 0.9, 1],
                        repeat: Infinity,
                        repeatDelay: 1,
                        delay: 3
                      }}
                    >
                      <div className="bg-white rounded-xl shadow-xl p-5 border border-gray-100 backdrop-blur-sm bg-white/90" style={{ aspectRatio: '1/1.414' }}>
                        <div className="flex flex-col items-center mb-5 text-center">
                          <div className="h-16 w-16 bg-gradient-to-br from-sky-500 to-blue-600 rounded-full mb-3 flex items-center justify-center shadow-md shadow-blue-500/20">
                            <div className="h-14 w-14 bg-gradient-to-br from-sky-600 to-blue-700 rounded-full text-white flex items-center justify-center text-lg font-bold ring-2 ring-white/30">AW</div>
                        </div>
                          <div className="flex-1 w-full">
                            <div className="h-6 bg-gradient-to-r from-gray-800 to-gray-700 rounded-md w-2/3 mx-auto mb-2.5"></div>
                            <div className="h-4 bg-gradient-to-r from-sky-500 to-blue-500 rounded-md w-1/3 mx-auto"></div>
                            </div>
                            </div>
                        <div className="space-y-3.5">
                            <div className="h-3.5 bg-gray-800 rounded-md w-1/3"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-5/6"></div>
                          </div>
                        <div className="h-px bg-gradient-to-r from-sky-200 to-blue-200 my-4"></div>
                        <div className="space-y-3.5">
                            <div className="h-3.5 bg-gray-800 rounded-md w-1/3"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-4/6"></div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Third resume mockup */}
                    <motion.div
                      className="absolute left-0 right-0"
                      style={{ zIndex: 1 }}
                      initial={{ opacity: 0, y: 40, rotate: -3 }}
                      animate={{ 
                        opacity: [0, 1, 1, 0], 
                        y: [40, 0, 0, -40],
                        rotate: [-3, 0, 0, 3],
                        scale: [0.9, 1, 1, 0.9]
                      }}
                      transition={{ 
                        duration: 5,
                        times: [0, 0.1, 0.9, 1],
                        repeat: Infinity,
                        repeatDelay: 1,
                        delay: 6
                      }}
                    >
                      <div className="bg-white rounded-xl shadow-xl p-5 border border-gray-100 backdrop-blur-sm bg-white/90" style={{ aspectRatio: '1/1.414' }}>
                        <div className="flex items-start mb-5">
                          <div className="flex-1">
                            <div className="h-6 bg-gradient-to-r from-gray-800 to-gray-700 rounded-md w-2/3 mb-2.5"></div>
                            <div className="h-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-md w-1/3"></div>
                        </div>
                          <div className="h-14 w-14 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-full text-white flex items-center justify-center text-lg font-bold shadow-md shadow-indigo-500/20 ring-2 ring-white/30">MK</div>
                            </div>
                        <div className="space-y-3.5">
                            <div className="h-3.5 bg-gray-800 rounded-md w-1/3"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-5/6"></div>
                            </div>
                        <div className="h-px bg-gradient-to-r from-indigo-200 to-purple-200 my-4"></div>
                        <div className="space-y-3.5">
                            <div className="h-3.5 bg-gray-800 rounded-md w-1/3"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-full"></div>
                            <div className="h-2.5 bg-gray-300 rounded-md w-4/6"></div>
                        </div>
                      </div>
                    </motion.div>
                        </div>
                            </div>
                          </div>
                          </div>
                        </div>
          
          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full h-auto">
              <path fill="#ffffff" fillOpacity="1" d="M0,128L48,144C96,160,192,192,288,186.7C384,181,480,139,576,138.7C672,139,768,181,864,186.7C960,192,1056,160,1152,138.7C1248,117,1344,107,1392,101.3L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
            </svg>
                      </div>
        </section>
                    
        {/* Trusted by Professionals Section */}
        <section className="py-12 bg-transparent">
          <div className="container mx-auto text-center">
            <h2 className="text-2xl font-bold mb-10 text-gray-700">
              Trusted by professionals worldwide
            </h2>
            <LogoCarouselDemo />
          </div>
        </section>

        {/* Template Gallery Section - New */}
        <section id="templates" className="py-24 relative bg-gradient-to-b from-blue-100 to-white">
          <MeshBackground color="#4f46e5" opacity={0.1} density={30} />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={sectionVariants}
              className="text-center mb-16"
            >
              <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700 rounded-full text-sm font-semibold mb-4 border border-blue-200/30 shadow-sm">Professional Templates</span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Choose from Beautiful Resume Designs</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">Our templates are designed by professionals to help you stand out and get noticed by hiring managers.</p>
            </motion.div>
            
            {/* Template Filter */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {jobTypes.map((jobType) => (
                  <button
                  key={jobType.id}
                  onClick={() => filterTemplatesByJobType(jobType.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeJobType === jobType.id
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-200'
                  }`}
                >
                  {jobType.icon}
                  {jobType.title}
                  </button>
                ))}
            </div>
            
            {/* Template Carousel */}
            <div className="relative">
            <motion.div
                className="overflow-hidden"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <motion.div 
                  className="flex gap-6 py-8 px-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory"
                  style={{ scrollBehavior: 'smooth' }}
            >
              {templatesData.map((template) => (
                <motion.div
                  key={template.id}
                      className="flex-shrink-0 w-72 snap-center"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5 }}
                    >
                                            <div className="bg-white rounded-xl overflow-hidden shadow-lg border border-gray-100 transition-all hover:shadow-xl hover:-translate-y-1 group">
                        <div className="relative aspect-[3/4] overflow-hidden">
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                            className="relative"
                          >
                          <img 
                              src={template.thumbnail || `https://placehold.co/300x400?text=${template.name}`}
                      alt={template.name} 
                              className="rounded-lg shadow-2xl w-full h-auto object-cover"
                              width={300}
                          />
                          {template.popular && (
                            <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">Popular</div>
                          )}
                          </motion.div>
                      </div>
                        <div className="p-6">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">{template.name}</h3>
                          <p className="text-sm text-gray-600 mb-5">{template.description}</p>
                    <div className="flex justify-between items-center">
                            <div className="flex items-center gap-1.5">
                              {template.supportedFormats?.map((format, idx) => (
                                <span key={idx} className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md font-medium">{format}</span>
                              ))}
                            </div>
                            <button 
                              onClick={() => setIsSignUpModalOpen(true)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center group-hover:bg-blue-50 px-3 py-1 rounded-md transition-colors"
                            >
                              Use Template <FiArrowRight className="ml-1.5 group-hover:translate-x-1 transition-transform" />
                      </button>
                          </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
              </motion.div>

              {/* Navigation Arrows */}
              <button 
                className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-white backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-blue-50 transition-colors z-10 border border-gray-100 hover:border-blue-200 group"
                onClick={() => {
                  const container = document.querySelector('.snap-x');
                  if (container) container.scrollBy({ left: -300, behavior: 'smooth' });
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button 
                className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-white backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-blue-50 transition-colors z-10 border border-gray-100 hover:border-blue-200 group"
                onClick={() => {
                  const container = document.querySelector('.snap-x');
                  if (container) container.scrollBy({ left: 300, behavior: 'smooth' });
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="text-center mt-16">
              <button 
                onClick={() => setIsSignUpModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3.5 rounded-lg font-medium transition-all hover:shadow-lg hover:shadow-blue-500/30 inline-flex items-center"
              >
                Browse All Templates
                <FiArrowRight className="ml-2.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </section>

        {/* Features Section - Improved */}
        <section id="features" className="py-24 relative bg-gradient-to-b from-white to-blue-100">
          <MeshBackground color="#3b82f6" opacity={0.1} density={25} />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={sectionVariants}
              className="text-center mb-16"
            >
              <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">Core Features</span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Why Veo Resume is Your Best Choice</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">Our platform combines beautiful design with powerful AI to help you create the perfect resume that gets you hired.</p>
            </motion.div>

              <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
              className="grid md:grid-cols-3 gap-8"
            >
              {features.map((feature, index) => (
                <FeatureCard
                  key={index}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                />
              ))}
              </motion.div>
                  </div>
        </section>

        {/* Pricing Section - Enhanced */}
        <section id="pricing" className="py-24 relative bg-gradient-to-b from-white to-blue-100">
          <MeshBackground color="#4f46e5" opacity={0.1} density={30} />
          <div className="container mx-auto px-4 relative z-10">
              <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={sectionVariants}
              className="text-center mb-16"
            >
              <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700 rounded-full text-sm font-semibold mb-4 border border-blue-200/30 shadow-sm">Simple Pricing</span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Choose the Perfect Plan for You</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">No hidden fees or complicated tiers. Just straightforward pricing to help you create the perfect resume.</p>
              
              {/* Billing Toggle */}
              <div className="flex items-center justify-center mt-10 mb-12">
                <span className={`text-sm font-medium ${!yearlyBilling ? 'text-blue-700' : 'text-gray-500'}`}>Monthly</span>
                <label className="relative mx-4 cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={yearlyBilling}
                    onChange={() => setYearlyBilling(!yearlyBilling)}
                  />
                  <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-7 peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-blue-600 peer-checked:to-indigo-600"></div>
                </label>
                <span className={`text-sm font-medium flex items-center ${yearlyBilling ? 'text-blue-700' : 'text-gray-500'}`}>
                  Yearly
                  <span className="ml-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs py-1 px-2 rounded-full font-bold">Save 20%</span>
                </span>
                </div>
              </motion.div>

              <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
              className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto"
            >
              {pricingPlans.map((plan: PricingPlan) => {
                const isHighlighted = plan.id === hoveredPlanId;
                const isInteractive = plan.id === 'pro' || plan.id === 'premium';

                return (
                <motion.div 
                  key={plan.id}
                  variants={cardVariants}
                    className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${isHighlighted && isInteractive ? 'transform md:-translate-y-4 shadow-xl' : 'shadow-lg'}`}
                    onMouseEnter={() => isInteractive && setHoveredPlanId(plan.id)}
                    onMouseLeave={() => isInteractive && setHoveredPlanId(pricingPlans.find((p) => p.popular)?.id || null)}
                  >
                    {/* Background Layers */}
                    <div className="absolute inset-0 bg-white rounded-2xl"></div>
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl"
                      animate={{ opacity: isHighlighted && isInteractive ? 1 : 0 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                    />
                    
                    <AnimatePresence>
                      {isHighlighted && isInteractive && (
                        <motion.div 
                          className="absolute top-0 inset-x-0 text-white text-center text-sm font-medium py-1.5 z-10"
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                      Most Popular
                        </motion.div>
                  )}
                    </AnimatePresence>
                    
                    {/* Content Layer */}
                    <div className="relative h-full flex flex-col border border-transparent">
                    <div className="p-8 flex-grow">
                        <h3 className={`text-2xl font-bold mb-2 transition-colors duration-300 ${isHighlighted && isInteractive ? 'text-white' : 'text-gray-900'}`}>{plan.name}</h3>
                  <div className="flex items-baseline mb-6">
                          <span className={`text-4xl font-extrabold transition-colors duration-300 ${isHighlighted && isInteractive ? 'text-white' : 'text-gray-900'}`}>
                          {plan.price.monthly === 0 ? 'Free' : 
                            <>
                              ${yearlyBilling 
                                ? Math.round(plan.price.yearly / 12) 
                                : plan.price.monthly}
                            </>
                          }
                        </span>
                        {plan.price.monthly > 0 && (
                            <span className={`ml-2 text-sm transition-colors duration-300 ${isHighlighted && isInteractive ? 'text-white/80' : 'text-gray-500'}`}>
                            /{yearlyBilling ? 'mo' : 'month'}
                          </span>
                        )}
                  </div>
                      {yearlyBilling && plan.price.monthly > 0 && (
                          <div className={`text-sm mb-4 transition-colors duration-300 ${isHighlighted && isInteractive ? 'text-white/90' : 'text-gray-600'}`}>
                          ${plan.price.yearly} billed yearly
                        </div>
                      )}
                        <p className={`mb-8 transition-colors duration-300 ${isHighlighted && isInteractive ? 'text-white/90' : 'text-gray-600'}`}>
                        {plan.description}
                      </p>
                      <ul className="space-y-4 mb-8">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start">
                              <span className={`mr-3 mt-1 transition-colors duration-300 ${feature.included ? (isHighlighted && isInteractive ? 'text-white' : 'text-green-500') : (isHighlighted && isInteractive ? 'text-white/50' : 'text-gray-300')}`}>
                              {feature.included 
                                ? <FiCheckCircle size={18} /> 
                                : <FiX size={18} />}
                            </span>
                              <span className={`transition-colors duration-300 ${feature.included ? (isHighlighted && isInteractive ? (feature.highlight ? 'text-white font-medium' : 'text-white/90') : (feature.highlight ? 'text-gray-900 font-medium' : 'text-gray-700')) : (isHighlighted && isInteractive ? 'text-white/50' : 'text-gray-400')}`}>
                              {feature.name}
                            </span>
                    </li>
                        ))}
                  </ul>
                    </div>
                    <div className="p-8 pt-0">
                      <button
                        onClick={() => setIsSignUpModalOpen(true)}
                        className={`w-full py-3 px-6 rounded-lg font-medium transition-all ${
                            isHighlighted && isInteractive
                            ? 'bg-white text-blue-600 hover:bg-gray-100' 
                              : plan.id === 'free' 
                                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
                        } hover:shadow-lg`}
                      >
                          {plan.buttonText}
                  </button>
                </div>
            </div>
                </motion.div>
                )
              })}
            </motion.div>

            <div className="mt-16 text-center">
              <p className="text-gray-600 mb-4">All plans include a 14-day money-back guarantee</p>
              <button
                onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
              >
                Have questions? Check our FAQ
                <FiChevronDown className="ml-1" />
              </button>
            </div>
          </div>
        </section>

        {/* Testimonials Section - Enhanced */}
        <section className="py-24 relative bg-gradient-to-b from-blue-100 to-white">
          <MeshBackground color="#6366f1" opacity={0.1} density={35} />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={sectionVariants}
              className="text-center mb-16"
            >
              <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">Success Stories</span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Loved by Professionals Worldwide</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">Don't just take our word for it. Here's what our users are saying about their success.</p>
            </motion.div>

              <div className="relative overflow-hidden" style={{ perspective: '1000px' }}>
                <div className="grid md:grid-cols-3 gap-8">
                  <AnimatePresence mode="popLayout">
                    {activeTestimonialIndices.map((index) => {
                      const testimonial = testimonials[index];
                      if (!testimonial) return null;
                      return (
              <motion.div
                          key={testimonial.id}
                          layout
                          initial={{ opacity: 0, rotateY: -90 }}
                          animate={{ opacity: 1, rotateY: 0 }}
                          exit={{ opacity: 0, rotateY: 90 }}
                          transition={{ duration: 0.4, ease: 'easeInOut' }}
                          className="testimonial-card bg-white p-8 rounded-2xl border border-gray-100 relative overflow-hidden shadow-md hover:shadow-xl"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          <FiCheckCircle className="absolute -top-4 -right-4 text-8xl text-blue-100 opacity-50" />
                          <div className="flex items-center mb-6">
                            <img src={testimonial.avatar} alt={testimonial.name} className="w-16 h-16 rounded-full mr-5 border-2 border-white shadow-md object-cover" />
                  <div>
                              <h3 className="font-bold text-lg text-gray-900">{testimonial.name}</h3>
                              <p className="text-blue-600 font-medium text-sm">{testimonial.role}</p>
                              <p className="text-gray-500 text-xs">{testimonial.company}</p>
                  </div>
                </div>
                          <div className="flex text-yellow-400 mb-3">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <svg key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                </div>
                          <p className="text-gray-700 italic relative z-10 text-base leading-relaxed">"{testimonial.quote}"</p>
              </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Navigation dots */}
                <div className="flex justify-center mt-8 space-x-2">
                  {Array.from({ length: Math.min(5, Math.ceil(testimonials.length / 3)) }).map((_, groupIndex) => {
                    const isActive = Math.floor(activeTestimonialIndices[0] / 3) === groupIndex;
                    return (
                      <button
                        key={groupIndex}
                        className={`w-2.5 h-2.5 rounded-full transition-all ${
                          isActive ? 'bg-blue-600 w-6' : 'bg-gray-300 hover:bg-blue-400'
                        }`}
                        onClick={() => {
                          const newStartIndex = groupIndex * 3;
                          setActiveTestimonialIndices(
                            Array.from({ length: 3 }, (_, i) => (newStartIndex + i) % testimonials.length)
                          );
                        }}
                        aria-label={`View testimonials group ${groupIndex + 1}`}
                      />
                    );
                  })}
                  </div>
                </div>
                </div>
        </section>

        {/* FAQ Section - Enhanced */}
        <section id="faq" className="py-24 relative bg-gradient-to-b from-blue-100 to-white">
          <MeshBackground color="#6366f1" opacity={0.1} density={20} />
          <div className="container mx-auto px-4 relative z-10">
              <motion.div
            initial="hidden"
            whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={sectionVariants}
              className="text-center mb-16"
            >
              <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">Help Center</span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">Have questions? We've got answers. If you can't find what you're looking for, feel free to contact us.</p>
              </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              className="space-y-4"
            >
              {faqItems.map((item) => (
                <motion.div variants={cardVariants} key={item.id} className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-colors ${item.isOpen ? 'bg-blue-50' : ''}`}>
                  <button
                    className="w-full flex justify-between items-center text-left p-4 font-semibold text-lg text-gray-800"
                    onClick={() => toggleFAQ(item.id)}
                  >
                    {item.question}
                    <motion.div animate={{ rotate: item.isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
                      <FiChevronDown className="text-blue-500" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {item.isOpen && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 pt-0 text-gray-600">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
          </motion.div>
          </div>
        </section>

        {/* Final CTA Section - Redesigned */}
        <section className="relative py-20 overflow-hidden text-white" style={{
          background: "radial-gradient(circle at 70% 30%, #ffffff 0%, rgba(255, 255, 255, 0) 25%), radial-gradient(circle at 30% 70%, #ffffff 0%, rgba(255, 255, 255, 0) 25%), linear-gradient(135deg, #d8b4fe 0%, #a78bfa 50%, #93c5fd 75%, #ffffff 100%)"
        }}>
          <div className="container relative mx-auto px-4 text-center z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.5 }}
              variants={sectionVariants}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-black mb-6">
                Ready to Land Your Dream Job?
              </h2>
              <p className="text-xl text-gray-700 mb-10 max-w-3xl mx-auto">
                Join thousands of successful professionals who have built their careers with a Veo Resume. Your future starts here.
              </p>
              <motion.button
                  onClick={() => setIsSignUpModalOpen(true)}
                whileHover={{ scale: 1.05, boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.1)" }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-blue-600 px-10 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg"
              >
                Create Your Resume Now
                <FiArrowRight className="inline-block ml-2" />
              </motion.button>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer - Redesigned */}
        <footer className="bg-gray-900 text-gray-400">
          <div className="container mx-auto px-4 py-16">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4">
                <div className="mb-4">
                  <LogoIcon textColor="text-white" />
                </div>
                <p className="mb-6 max-w-xs">The ultimate AI-powered tool to create professional, ATS-optimized resumes in minutes.</p>
                <div className="flex space-x-4">
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><span className="sr-only">Facebook</span><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"></path></svg></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><span className="sr-only">Twitter</span><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path></svg></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><span className="sr-only">GitHub</span><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"></path></svg></a>
                </div>
              </div>
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold text-white mb-4">Product</h3>
                <ul className="space-y-3">
                  <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                  <li><a href="#templates" className="hover:text-white transition-colors">Templates</a></li>
                  <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                  <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
                </ul>
              </div>
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold text-white mb-4">Resources</h3>
                <ul className="space-y-3">
                  <li><a href="/blog" className="hover:text-white transition-colors">Blog</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Career Guides</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Resume Examples</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                </ul>
              </div>
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold text-white mb-4">Company</h3>
                <ul className="space-y-3">
                  <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-12 pt-8 text-center">
              <p>&copy; {new Date().getFullYear()} Veo Resume. All rights reserved. A passion project for better careers.</p>
            </div>
          </div>
        </footer>

      {/* Auth Modals */}
      <AnimatePresence>
        {isSignInModalOpen && (
          <AuthModal
            isOpen={isSignInModalOpen}
            onClose={() => setIsSignInModalOpen(false)}
            onSuccess={handleAuthSuccess}
            type="signin"
            onSwitchMode={() => {
              setIsSignInModalOpen(false);
              setIsSignUpModalOpen(true);
            }}
          />
        )}
      </AnimatePresence>
        
      <AnimatePresence>
        {isSignUpModalOpen && (
          <AuthModal
            isOpen={isSignUpModalOpen}
            onClose={() => setIsSignUpModalOpen(false)}
            onSuccess={handleAuthSuccess}
            type="signup"
            onSwitchMode={() => {
              setIsSignUpModalOpen(false);
              setIsSignInModalOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {showScrollTop && (
        <motion.div
          className="scroll-to-top"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(31, 41, 55, 0.8)' }}
          whileTap={{ scale: 0.9 }}
          onClick={scrollToTop}
        >
          <FiChevronUp />
        </motion.div>
      )}
    </div>
  );
};

export default LandingPage;



