"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface MeshBackgroundProps {
  color?: string;
  opacity?: number;
  density?: number;
  speed?: number;
  className?: string;
}

const MeshBackground: React.FC<MeshBackgroundProps> = ({
  color = "#4f46e5",
  opacity = 0.2,
  density = 20,
  speed = 15,
  className = "",
}) => {
  const [lines, setLines] = useState<Array<{ id: number; points: string }>>([]);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 1000 });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: Math.max(500, window.innerHeight * 0.6),
      });
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return;

    const gridSize = Math.max(10, Math.floor(dimensions.width / density));
    const horizontalLines = Math.floor(dimensions.height / gridSize);
    const verticalLines = Math.floor(dimensions.width / gridSize);
    
    const newLines = [];
    
    // Horizontal lines
    for (let i = 0; i <= horizontalLines; i++) {
      const y = i * gridSize;
      const points = `M0,${y} L${dimensions.width},${y}`;
      newLines.push({ id: i, points });
    }
    
    // Vertical lines
    for (let i = 0; i <= verticalLines; i++) {
      const x = i * gridSize;
      const points = `M${x},0 L${x},${dimensions.height}`;
      newLines.push({ id: horizontalLines + i + 1, points });
    }
    
    setLines(newLines);
  }, [dimensions, density]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <motion.svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0"
        animate={{
          x: [-density, density, -density],
          y: [-density, density, -density],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "mirror",
            duration: speed,
            ease: "easeInOut",
          },
          y: {
            repeat: Infinity,
            repeatType: "mirror",
            duration: speed * 1.5,
            ease: "easeInOut",
          },
        }}
      >
        {lines.map((line) => (
          <motion.path
            key={line.id}
            d={line.points}
            stroke={color}
            strokeWidth="0.5"
            strokeOpacity={opacity}
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ 
              pathLength: 1, 
              opacity: 1,
            }}
            transition={{ 
              pathLength: { duration: 1.5, ease: "easeInOut" },
              opacity: { duration: 1 },
            }}
          />
        ))}
      </motion.svg>
    </div>
  );
};

export default MeshBackground; 