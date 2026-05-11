/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

interface ProgressBarProps {
  currentStep: number;
  onStepClick: (step: number) => void;
}

const steps = [
  { n: 1, label: 'Client' },
  { n: 2, label: 'Effectifs' },
  { n: 3, label: 'Commercial' },
  { n: 4, label: 'Calculs' },
  { n: 5, label: 'Résultats' },
];

export function ProgressBar({ currentStep, onStepClick }: ProgressBarProps) {
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="flex items-center justify-between mb-6 px-2 relative">
      <div className="absolute top-1/2 left-10 right-10 h-[3px] bg-gray-200 -translate-y-1/2 z-0 rounded-full" />
      <motion.div 
        className="absolute top-1/2 left-10 h-[3px] bg-green-500 -translate-y-1/2 z-[1] rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `calc(${progress}% - ${currentStep === 1 ? 0 : 0}px)` }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
      
      {steps.map((step) => {
        const isActive = currentStep === step.n;
        const isDone = currentStep > step.n;
        
        return (
          <button 
            key={step.n} 
            onClick={() => onStepClick(step.n)}
            className="relative z-[2] flex flex-col items-center group outline-none"
          >
            <div 
              className={`w-10 h-10 rounded-full border-4 flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                isDone 
                  ? 'bg-green-500 border-green-500 text-white' 
                  : isActive 
                    ? 'bg-white border-[#0178d4] text-[#0178d4] shadow-[0_0_0_4px_rgba(1,120,212,0.15)]' 
                    : 'bg-white border-gray-200 text-gray-400 group-hover:border-gray-300'
              }`}
            >
              {step.n}
            </div>
            <span className={`absolute top-12 text-[10px] whitespace-nowrap font-medium transition-colors ${
              isActive ? 'text-[#0178d4] font-bold' : isDone ? 'text-green-600' : 'text-gray-400 group-hover:text-gray-600'
            }`}>
              {step.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
