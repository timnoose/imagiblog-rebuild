
import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', text }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className={`${sizeClasses[size]} border-comet border-t-transparent rounded-full animate-spin`}
      ></div>
      {text && (
        <div className="flex items-center gap-2">
           <span className="ib-spark" aria-hidden="true" />
           <p className="animate-pulse">{text}</p>
        </div>
      )}
    </div>
  );
};

export default Spinner;