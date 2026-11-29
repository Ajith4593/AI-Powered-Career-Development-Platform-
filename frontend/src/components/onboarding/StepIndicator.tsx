import React from 'react';
import { Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  steps: string[];
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, steps }) => {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center justify-between">
        {steps.map((label, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < currentStep;
          const isActive = stepNum === currentStep;
          return (
            <div key={label} className="flex-1 flex flex-col items-center relative">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold z-10 transition-colors ${
                  isDone
                    ? 'bg-success text-white'
                    : isActive
                    ? 'bg-orange-500 text-white shadow-orange'
                    : 'bg-white text-gray-400 border border-gray-200'
                }`}
              >
                {isDone ? <Check size={16} /> : stepNum}
              </div>
              <span
                className={`text-xs mt-2 font-medium text-center ${
                  isActive ? 'text-navy font-semibold' : 'text-text-secondary'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="w-full h-1.5 bg-gray-200 rounded-full mt-4 overflow-hidden">
        <div
          className="h-full bg-orange-500 transition-all duration-300"
          style={{ width: `${(currentStep / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
};
