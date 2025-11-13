import React, { useState } from 'react';
import Button from './Button';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: (plan: 'PRO' | 'STUDIO') => void;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;
  
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');

  const plans = {
      monthly: {
          pro: { price: '$19', priceSuffix: '/mo' },
          studio: { price: '$49', priceSuffix: '/mo' }
      },
      annually: {
          pro: { price: '$15', priceSuffix: '/mo' },
          studio: { price: '$39', priceSuffix: '/mo' }
      }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70"
      aria-labelledby="upgrade-modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="ib-card p-8 rounded-2xl max-w-3xl w-full m-4 text-center border-2 border-comet relative animate-slide-in-fade">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-ink-300 hover:text-white"
          aria-label="Close modal"
        >
          &times;
        </button>
        <h2 id="upgrade-modal-title" className="text-3xl font-bold font-heading text-white">Choose Your Plan</h2>
        <p className="mt-2 text-ink-300">
          Unlock more power and take your content creation to the next level.
        </p>
        
        <div className="mt-6 flex justify-center items-center gap-4">
          <span className={billingCycle === 'monthly' ? 'text-white font-semibold' : 'text-ink-300'}>Monthly</span>
          <button
            onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'annually' : 'monthly')}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${billingCycle === 'annually' ? 'bg-comet' : 'bg-midnight-800'}`}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${billingCycle === 'annually' ? 'translate-x-6' : 'translate-x-1'}`}/>
          </button>
          <span className={billingCycle === 'annually' ? 'text-white font-semibold' : 'text-ink-300'}>
            Annually <span className="text-sm text-star">(Save 20%)</span>
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8 text-left">
          {/* Pro Plan */}
          <div className="ib-card p-6 rounded-xl h-full flex flex-col border border-comet/50">
            <h3 className="text-2xl font-bold font-heading text-comet">Pro</h3>
            <div className="mt-2 flex items-baseline gap-2">
                <p className="text-4xl font-bold font-heading text-white">{plans[billingCycle].pro.price}</p>
                <span className="text-lg font-medium text-ink-300">{plans[billingCycle].pro.priceSuffix}</span>
            </div>
            <ul className="mt-6 space-y-2 text-ink-100 text-sm flex-grow">
              <li className="flex items-start gap-2">✓ <span className="flex-1"><strong>20 blog posts</strong> / month</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1"><strong>20 images</strong> (HD generation)</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1"><strong>Advanced AI model</strong></span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1">SEO Analyzer</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1">Priority email support</span></li>
            </ul>
            <Button onClick={() => onUpgrade('PRO')} variant="primary" className="w-full mt-6">Upgrade to Pro</Button>
          </div>
          {/* Studio Plan */}
           <div className="ib-card p-6 rounded-xl h-full flex flex-col border-2 border-star feature-card-highlighted">
            <h3 className="text-2xl font-bold font-heading text-star">Studio</h3>
             <div className="mt-2 flex items-baseline gap-2">
                <p className="text-4xl font-bold font-heading text-white">{plans[billingCycle].studio.price}</p>
                <span className="text-lg font-medium text-ink-300">{plans[billingCycle].studio.priceSuffix}</span>
            </div>
            <ul className="mt-6 space-y-2 text-ink-100 text-sm flex-grow">
              <li className="flex items-start gap-2">✓ <span className="flex-1"><strong>Unlimited</strong> blog posts</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1"><strong>Unlimited</strong> images</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1"><strong>10 AI Videos / month</strong> (New!)</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1">Premium Export Options</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1">Early access to new features</span></li>
              <li className="flex items-start gap-2">✓ <span className="flex-1">Priority processing queue</span></li>
            </ul>
            <Button onClick={() => onUpgrade('STUDIO')} variant="primary" className="w-full mt-6" style={{backgroundColor: 'var(--ib-gold)', borderColor: 'var(--ib-gold)'}}>Go Studio</Button>
          </div>
        </div>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-xs text-ink-500 hover:text-ink-300 mt-4 block">Billing Information</a>
      </div>
    </div>
  );
};

export default UpgradeModal;