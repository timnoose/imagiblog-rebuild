import React from 'react';
import { StepName } from '../../utils/nav';

interface StepperProps {
  steps: readonly StepName[];
  currentStep: StepName;
  onStepClick: (step: StepName) => void;
}

const stepToEmoji: Record<StepName, string> = {
    'Setup': '⚙️',
    'Title & Hook': '💡',
    'Build': '✍️',
    'Keep My Voice': '✅',
    'CTA': '📣',
    'SEO': '🔍',
    'Assets': '🎨',
    'Export': '🚀',
    'Analytics': '📊',
};

const Stepper: React.FC<StepperProps> = ({ steps, currentStep, onStepClick }) => {
  const currentIndex = steps.indexOf(currentStep);
  const progressPercentage = currentIndex >= 0 ? (currentIndex / (steps.length - 1)) * 100 : 0;
  
  return (
    <div className="ib-stepper relative w-full py-4">
      <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-1 bg-gray-200/20 rounded-full" />
      <div 
        className="absolute top-1/2 -translate-y-1/2 left-0 h-1 bg-comet rounded-full transition-all duration-500 ease-out" 
        style={{ width: `${progressPercentage}%` }}
      />
      
      <ol role="list" className="relative flex justify-between items-center">
        {steps.map((step, stepIdx) => {
          const isCompleted = stepIdx < currentIndex;
          const isCurrent = stepIdx === currentIndex;
          
          return (
            <li 
              key={step} 
              className="ib-step flex flex-col items-center text-center w-20"
              aria-current={isCurrent ? 'step' : undefined}
            >
              <button
                onClick={() => onStepClick(step)}
                className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                  isCurrent ? 'bg-white border-comet shadow-lg scale-110' :
                  isCompleted ? 'bg-comet border-comet/50 text-white' : 'bg-midnight-900 border-gray-600 hover:border-comet/50'
                }`}
              >
                <span className={`text-2xl ${isCurrent ? 'stepper-icon-pop' : ''}`}>{stepToEmoji[step]}</span>
              </button>
              <span className={`mt-2 text-xs font-semibold transition-colors ${
                  isCurrent ? 'text-white' : 'text-ink-500'
              }`}>{step}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default Stepper;