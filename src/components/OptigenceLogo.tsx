'use client';

import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface OptigenceLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animate?: boolean;
  variant?: 'default' | 'white';
  completionPercentage?: number; // 0-100
  colorfulBg?: boolean; // yeni param
}

const sizeClasses = {
  sm: 'w-6 h-6',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

export default function OptigenceLogo({ 
  size = 'md', 
  className = '', 
  animate = true,
  variant = 'default',
  completionPercentage = 0,
  colorfulBg = true,
}: OptigenceLogoProps) {
  const sizeClass = sizeClasses[size];

  const modernGradientId = useId();
  const whiteGradientId = useId();
  const bgGradientId = useId();

  const radius = 12;
  const circumference = 2 * Math.PI * radius;
  const completedLength = (completionPercentage / 100) * circumference;

  return (
    <div 
      className={`${sizeClass} ${className} relative flex items-center justify-center rounded-full overflow-hidden`}
      aria-label="Optigence"
      role="img"
    >
      {/* Colorful animated background */}
      {colorfulBg && (
        <motion.div
          className="absolute inset-0"
          style={{ filter: 'blur(24px)' }}
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <linearGradient id={bgGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="50%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="50" fill={`url(#${bgGradientId})`} />
          </svg>
        </motion.div>
      )}

      {/* Logo */}
      <motion.svg
        viewBox="0 0 32 32"
        className="w-full h-full relative"
        xmlns="http://www.w3.org/2000/svg"
        animate={animate ? { rotate: [0, 360] } : {}}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <linearGradient id={modernGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id={whiteGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
        </defs>

        <motion.circle
          cx="16"
          cy="16"
          r={radius}
          fill="none"
          stroke={variant === 'white' ? `url(#${whiteGradientId})` : `url(#${modernGradientId})`}
          strokeWidth={2.5}
          strokeLinecap="round"
          animate={
            animate && completionPercentage === 0
              ? {
                  strokeDasharray: ['0 75', '37.5 37.5', '75 0', '37.5 37.5', '0 75'],
                  opacity: [0.8, 1, 1, 1, 0.8],
                }
              : completionPercentage > 0
              ? {
                  strokeDasharray: `${completedLength} ${circumference - completedLength}`,
                  opacity: completionPercentage === 100 ? 1 : [0.8, 1, 0.8],
                }
              : {}
          }
          transition={
            animate && completionPercentage === 0
              ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
              : completionPercentage > 0
              ? {
                  duration: 0.5,
                  ease: 'easeInOut',
                  opacity: {
                    duration: 2,
                    repeat: completionPercentage === 100 ? 0 : Infinity,
                    ease: 'easeInOut',
                  },
                }
              : {}
          }
        />
      </motion.svg>
    </div>
  );
}
