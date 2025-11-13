import React, { useState, useEffect } from 'react';

interface MagicSpinnerProps {
  messages: string[];
  size?: 'sm' | 'md' | 'lg';
}

const MagicSpinner: React.FC<MagicSpinnerProps> = ({ messages, size = 'md' }) => {
  const [currentMessage, setCurrentMessage] = useState(messages[0]);

  useEffect(() => {
    if (messages.length > 1) {
      const intervalId = setInterval(() => {
        setCurrentMessage(prev => {
          const currentIndex = messages.indexOf(prev);
          const nextIndex = (currentIndex + 1) % messages.length;
          return messages[nextIndex];
        });
      }, 2500); // Cycle every 2.5 seconds
      return () => clearInterval(intervalId);
    }
  }, [messages]);

  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className={`${sizeClasses[size]} border-comet border-t-transparent rounded-full animate-spin`}
        aria-hidden="true"
      ></div>
      <p className="font-magic text-lg text-comet animate-pulse text-center">
        {currentMessage}
      </p>
    </div>
  );
};

export default MagicSpinner;