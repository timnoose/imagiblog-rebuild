import React from "react";
import Button from "./Button";
import Logo from "./Logo";
import { User } from "../../types";

interface HeaderProps {
  plan: "FREE" | "PRO" | "STUDIO";
  usage: {
    posts: { used: number; limit: number };
    images: { used: number; limit: number };
    videos: { used: number; limit: number };
  };
  onMyDraftsClick: () => void;
  onShowProfile: () => void;
  onUpgradeClick: () => void;
  onLogout: () => void;
  user: User;
}

const Header: React.FC<HeaderProps> = ({ plan, usage, onMyDraftsClick, onShowProfile, onUpgradeClick, onLogout, user }) => {
  const planName = {
      FREE: 'Free Plan',
      PRO: 'Pro Plan',
      STUDIO: 'Studio Plan'
  }[plan];
  
  const usageText = plan === 'STUDIO'
    ? `${usage.videos.used}/${usage.videos.limit} videos`
    : `${usage.posts.used}/${usage.posts.limit} posts • ${usage.images.used}/${usage.images.limit} images`;
    
  const tooltipText = plan === 'STUDIO'
    ? `You have ${usage.videos.limit - usage.videos.used} videos remaining this month. Posts and images are unlimited.`
    : `You have ${usage.posts.limit - usage.posts.used} posts and ${usage.images.limit - usage.images.used} images remaining this month.`;


  return (
    <nav
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20 border-b border-[var(--ib-card-border)]"
      aria-label="Primary"
    >
      <div className="flex items-center">
        <Logo />
      </div>

      <div className="flex items-center gap-4">
        {/* Plan & Usage Info */}
        <div className="relative group">
          <div
            className="text-sm text-ink-300 cursor-pointer p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <span className="font-semibold">{planName}</span> |{" "}
            {usageText}
          </div>
          {plan !== 'STUDIO' && (
            <div className="absolute top-full right-0 mt-2 p-4 ib-card w-64 rounded-xl shadow-lg hidden group-hover:block z-20">
              <p className="text-sm text-white font-semibold">{tooltipText}</p>
              <Button onClick={onUpgradeClick} size="sm" className="w-full mt-3">Upgrade Now</Button>
            </div>
          )}
           {plan === 'STUDIO' && (
            <div className="absolute top-full right-0 mt-2 p-4 ib-card w-64 rounded-xl shadow-lg hidden group-hover:block z-20">
              <p className="text-sm text-white font-semibold">{tooltipText}</p>
            </div>
          )}
        </div>

        {/* User Dropdown Menu */}
        <div className="relative group">
            <button className="flex items-center gap-2 text-sm text-ink-300 p-2 rounded-lg hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-comet">
                <span className="truncate max-w-[150px] sm:max-w-[200px]">{user.email || 'Welcome'}</span>
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
            <div className="absolute top-full right-0 mt-2 p-2 ib-card w-48 rounded-xl shadow-lg hidden group-hover:block z-50">
                <button onClick={onShowProfile} className="w-full text-left p-2 text-sm text-ink-100 hover:bg-white/10 rounded transition-colors">Profile</button>
                <button onClick={onLogout} className="w-full text-left p-2 text-sm text-ink-100 hover:bg-white/10 rounded transition-colors">Logout</button>
            </div>
        </div>
        
        {/* My Drafts Button */}
        <Button onClick={onMyDraftsClick} variant="outline" size="sm">
          My Drafts
        </Button>
      </div>
    </nav>
  );
};

export default Header;
