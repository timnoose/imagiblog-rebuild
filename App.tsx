

import React, { useState, useMemo, useContext, useEffect } from 'react';
import { Tab, User } from './types';
import { STEPS, StepName, stepToTabMapping, nextStep as getNextStep } from './utils/nav';
import { DraftProvider, DraftContext } from './state/DraftContext';
import { ProfileProvider, ProfileContext } from './state/ProfileContext';
import { AuthProvider, AuthContext } from './contexts/AuthContext';

import LandingPageComponent from './components/PassphraseGate';
import AuthPage from './components/AuthPage';
import SetupProfile from './components/SetupProfile';
import Stepper from './components/common/Stepper';
import Spinner from './components/common/Spinner';
import Header from './components/common/Header';
import ReminderBanner from './components/common/ReminderBanner';
import UpgradeModal from './components/common/UpgradeModal';
import HelpWidget from './components/common/HelpWidget';
import Button from './components/common/Button';

// Import tab components
import Setup from './components/common/ModeToggle';
import Ideas from './components/IdeasLab';
import Draft from './components/Writer';
import VoiceEdit from './components/VoiceGuard';
import Cta from './components/CtaBuilder';
import Seo from './components/Seo';
import Assets from './components/Assets';
import Drafts from './components/Drafts';
import Export from './components/Export';
import Analytics from './components/Analytics';

interface AppContentProps {
  onShowProfile: () => void;
  user: User; // Pass user to header
}

const AppContent: React.FC<AppContentProps> = ({ onShowProfile, user }) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Setup);
  const [currentStep, setCurrentStep] = useState<StepName>('Setup');
  
  const draftContext = useContext(DraftContext);
  if (!draftContext) throw new Error("DraftContext not found");
  const { isInitialized, currentDraftId, newDraft, loadDraft, lastError, plan, usage, setIsUpgradeModalOpen } = draftContext;
  
  const profileContext = useContext(ProfileContext);
  const profileSkipped = (profileContext?.isInitialized && user.id) ? localStorage.getItem(`imagiblog_profile_skipped_${user.id}`) === 'true' && !profileContext?.profile?.isSetupComplete : false;
  
  const authContext = useContext(AuthContext);
  if (!authContext) throw new Error("AuthContext not found");
  const { logout } = authContext;

  useEffect(() => {
    if (isInitialized && !currentDraftId) {
        newDraft().then(newId => {
            if (newId) {
                loadDraft(newId);
                setActiveTab(Tab.Setup);
                setCurrentStep('Setup');
            }
        });
    }
  }, [isInitialized, currentDraftId, newDraft, loadDraft]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentStep]);

  const handleStepChange = (step: StepName) => {
    setCurrentStep(step);
    setActiveTab(stepToTabMapping[step]);
  };
  
  const handleContinue = () => {
      const next = getNextStep(currentStep);
      if (next) {
          handleStepChange(next);
      }
  };
  
  const handleNewDraft = () => {
    newDraft().then(newId => {
        if (newId) {
            loadDraft(newId);
            handleStepChange('Setup');
        }
    });
  };

  const renderContent = () => {
    const props = { handleContinue };
    switch (activeTab) {
      case Tab.Setup: return <Setup {...props} />;
      case Tab.Ideas: return <Ideas {...props} />;
      case Tab.TitleHook: return <Draft {...props} />;
      case Tab.KeepMyVoice: return <VoiceEdit {...props} />;
      case Tab.CTA: return <Cta {...props} />;
      case Tab.Seo: return <Seo {...props} />;
      case Tab.Assets: return <Assets {...props} />;
      case Tab.Export: return <Export handleNewDraft={handleNewDraft} />;
      case Tab.Analytics: return <Analytics handleNewDraft={handleNewDraft} />;
      case Tab.Drafts: return <Drafts setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== Tab.Drafts) {
              handleStepChange('Build');
          }
      }} />;
      default: return <Setup {...props} />;
    }
  };
  
  return (
      <div className="min-h-screen font-sans transition-colors duration-500">
        <header className="sticky top-0 z-10 bg-midnight-1000/80 backdrop-blur-lg">
          <Header plan={plan} usage={usage} onMyDraftsClick={() => setActiveTab(Tab.Drafts)} onShowProfile={onShowProfile} onUpgradeClick={() => setIsUpgradeModalOpen(true)} onLogout={logout} user={user} />
            {profileSkipped && <ReminderBanner onSetupClick={onShowProfile} />}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <Stepper steps={STEPS} currentStep={currentStep} onStepClick={handleStepChange} />
            </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="px-4 py-6 sm:px-0">
                {isInitialized ? (
                  activeTab === Tab.Drafts ? renderContent() : <div className="ib-card p-5 md:p-8 rounded-2xl md:rounded-3xl">{renderContent()}</div>
                ) : <div className="text-center"><Spinner text="Loading your studio..."/></div>}
            </div>
        </main>
        <footer className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center text-sm text-ink-500">
            <p>Imagiblog AI Studio</p>
            <p className="mt-2 text-xs">AI provided by Gemini</p>
            {lastError && <p className="text-red-400 text-xs mt-2">Last Error: {lastError}</p>}
        </footer>
      </div>
  );
};

const MainApp: React.FC<{ user: User }> = ({ user }) => {
    const profileContext = useContext(ProfileContext);
    const draftContext = useContext(DraftContext);
    const [showProfileSetup, setShowProfileSetup] = useState(false);
    const [isProfileSkipped, setIsProfileSkipped] = useState(() => {
        return user.id ? localStorage.getItem(`imagiblog_profile_skipped_${user.id}`) === 'true' : false;
    });
    
    if (!profileContext || !draftContext) return <div className="flex h-screen items-center justify-center"><Spinner text="Initializing..." /></div>;

    const { isUpgradeModalOpen, setIsUpgradeModalOpen, upgradePlan } = draftContext;

    const handleSkipProfile = () => {
        if (user.id) {
            localStorage.setItem(`imagiblog_profile_skipped_${user.id}`, 'true');
            setIsProfileSkipped(true);
        }
        setShowProfileSetup(false);
    };

    const needsProfileSetup = (() => {
        if (!profileContext.isInitialized) return false;
        const hasProfile = profileContext.profile && profileContext.profile.isSetupComplete;
        return !(hasProfile || isProfileSkipped);
    })();

    if (!profileContext.isInitialized) {
        return <div className="flex h-screen items-center justify-center"><Spinner text="Initializing user profile..." /></div>;
    }

    if (needsProfileSetup || showProfileSetup) {
        return <SetupProfile onComplete={() => setShowProfileSetup(false)} onSkip={handleSkipProfile} />;
    }

    return (
        <>
            <AppContent onShowProfile={() => setShowProfileSetup(true)} user={user} />
            <UpgradeModal 
                isOpen={isUpgradeModalOpen} 
                onClose={() => setIsUpgradeModalOpen(false)} 
                onUpgrade={upgradePlan}
            />
            <HelpWidget />
        </>
    );
};

const AppController: React.FC = () => {
    const auth = useContext(AuthContext);
    const [authView, setAuthView] = useState<'landing' | 'auth'>('landing');

    if (!auth || !auth.isInitialized) {
        return <div className="flex h-screen items-center justify-center"><Spinner text="Initializing ImagiBlog..." /></div>;
    }
    
    if (auth.currentUser) {
        return (
            <ProfileProvider>
                <DraftProvider>
                    <MainApp user={auth.currentUser} />
                </DraftProvider>
            </ProfileProvider>
        );
    }

    if (authView === 'auth') {
        return <AuthPage onBackToLanding={() => setAuthView('landing')} />;
    }
    
    return <LandingPageComponent onSuccess={() => setAuthView('auth')} />;
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppController />
        </AuthProvider>
    );
};

export default App;