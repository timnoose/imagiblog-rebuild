
import React from 'react';
import Button from './Button';

interface ReminderBannerProps {
  onSetupClick: () => void;
}

const ReminderBanner: React.FC<ReminderBannerProps> = ({ onSetupClick }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
      <div className="ib-card p-4 flex items-center justify-between bg-comet/10 border-comet/20">
        <p className="text-sm text-ink-100">
          <span className="font-bold">Tip:</span> Set up your profile (voice & brand) to get more tailored posts!
        </p>
        <Button size="sm" variant="outline" onClick={onSetupClick}>
          Setup Profile
        </Button>
      </div>
    </div>
  );
};

export default ReminderBanner;
