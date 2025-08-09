import React, { useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';

const RealisticResumeCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`bg-white rounded-md shadow-lg p-2 ${className}`} style={{ width: '100px', height: '140px' }}>
    <div className="h-2 bg-gray-200 rounded-sm w-1/2 mb-2"></div>
    <div className="h-1 bg-gray-200 rounded-sm w-3/4 mb-1"></div>
    <div className="h-1 bg-gray-200 rounded-sm w-full mb-1"></div>
    <div className="h-1 bg-gray-200 rounded-sm w-5/6 mb-2"></div>
    <div className="h-2 bg-gray-200 rounded-sm w-1/3 mb-2"></div>
    <div className="h-1 bg-gray-200 rounded-sm w-3/4 mb-1"></div>
    <div className="h-1 bg-gray-200 rounded-sm w-full mb-1"></div>
    <div className="h-1 bg-gray-200 rounded-sm w-5/6 mb-1"></div>
  </div>
);

const FloatingResumes: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controls = useAnimation();

  useEffect(() => {
    const animateResumes = async () => {
      await controls.start(i => {
        const xStart = Math.random() * window.innerWidth;
        const xEnd = xStart + (Math.random() - 0.5) * 400;
        const rotateStart = Math.random() * 360;
        const rotateEnd = rotateStart + (Math.random() - 0.5) * 180;
        
        return {
          opacity: [0, 0.3, 0.3, 0],
          x: [xStart, xEnd],
          y: [window.innerHeight + 200, -200],
          scale: Math.random() * 0.4 + 0.3,
          rotateX: [rotateStart, rotateEnd],
          rotateY: [rotateStart, rotateEnd],
          rotateZ: [rotateStart, rotateEnd],
          transition: {
            duration: Math.random() * 20 + 15,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'linear',
            delay: i * 1.5,
          },
        };
      });
    };

    animateResumes();
  }, [controls]);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden" style={{ perspective: '800px', zIndex: 0 }}>
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          custom={i}
          initial={{ opacity: 0 }}
          animate={controls}
          className="absolute"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <RealisticResumeCard />
        </motion.div>
      ))}
    </div>
  );
};

export default FloatingResumes;
 