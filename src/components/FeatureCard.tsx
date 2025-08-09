import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { FiTool, FiFileText, FiCheckCircle, FiMessageSquare, FiTrendingUp, FiTarget, FiAward, FiBriefcase } from 'react-icons/fi';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const cardVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cardRef.current.style.setProperty('--mouse-x', `${x}px`);
      cardRef.current.style.setProperty('--mouse-y', `${y}px`);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      variants={cardVariants}
      className="feature-card relative overflow-hidden rounded-2xl bg-white bg-opacity-50 p-8 shadow-lg backdrop-blur-md border border-white/20"
      style={{
        transformStyle: 'preserve-3d',
      }}
      whileHover={{
        scale: 1.05,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        transition: { duration: 0.3 },
      }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-purple-100/20 via-blue-100/20 to-white/20"
        style={{
          transform: 'translateZ(-50px)',
        }}
      ></motion.div>
      <div className="relative z-10">
        <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-white/80 text-blue-600 mb-6 shadow-md">
          {icon}
        </div>
        <h3 className="text-2xl font-bold mb-3 text-gray-900">{title}</h3>
        <p className="text-gray-700">{description}</p>
      </div>
    </motion.div>
  );
};

export const features = [
  {
    icon: <FiTool size={32} />,
    title: 'AI-Powered Suggestions',
    description: 'Get expert advice on your resume content, from skills to summary, tailored to your target job, ensuring you stand out.',
  },
  {
    icon: <FiFileText size={32} />,
    title: 'Professional Templates',
    description: 'Choose from a library of professionally designed and ATS-friendly templates that are proven to get results.',
  },
  {
    icon: <FiCheckCircle size={32} />,
    title: 'ATS Optimization',
    description: 'Ensure your resume gets past applicant tracking systems and into the hands of hiring managers.',
  },
  {
    icon: <FiMessageSquare size={32} />,
    title: 'AI-Powered Interview Coach',
    description: 'Practice for your interviews with an AI coach that gives you feedback and helps you improve your answers.',
  },
  {
    icon: <FiTrendingUp size={32} />,
    title: 'Salary & Skill Insights',
    description: 'Understand your market value and identify skill gaps with our salary and skill analysis tools.',
  },
  {
    icon: <FiTarget size={32} />,
    title: 'Career Pathing',
    description: 'Discover potential career paths and get suggestions on how to achieve your career goals.',
  },
];

export default FeatureCard; 