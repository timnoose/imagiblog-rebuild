import React, { useState } from 'react';

const HelpWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="ib-card p-4 rounded-xl shadow-lg w-64 mb-2 animate-slide-in-fade" style={{ animationName: 'slide-in-fade-from-bottom' }}>
          <h3 className="font-bold text-white text-sm mb-2">Help & Resources</h3>
          <ul className="space-y-1">
            <li>
              <a href="#" onClick={(e) => { e.preventDefault(); alert('Link to Getting Started Guide'); }} className="block text-sm text-ink-300 hover:text-comet">
                Getting Started Guide
              </a>
            </li>
            <li>
              <a href="mailto:feedback@imagiblog.ai" className="block text-sm text-ink-300 hover:text-comet">
                Provide Feedback
              </a>
            </li>
            <li>
              <a href="mailto:support@imagiblog.ai" className="block text-sm text-ink-300 hover:text-comet">
                Contact Support
              </a>
            </li>
          </ul>
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-full bg-comet text-midnight-950 flex items-center justify-center text-3xl font-bold shadow-lg hover:scale-105 transition-transform"
        aria-label="Help and support"
        aria-expanded={isOpen}
      >
        ?
      </button>
    </div>
  );
};

export default HelpWidget;
