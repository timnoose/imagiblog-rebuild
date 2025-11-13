import React, { useState, useEffect, useContext } from 'react';
import SeoAnalyzer from './SeoAnalyzer';
import Button from './common/Button';
import { DraftContext } from '../state/DraftContext';
import { generateKeywordSuggestions } from '../services/geminiService';
import MagicSpinner from './common/MagicSpinner';
import { SEO_LOADING_MESSAGES } from '../constants';

interface SeoProps {
  handleContinue: () => void;
}

const Seo: React.FC<SeoProps> = ({ handleContinue }) => {
  const [keywordSuggestions, setKeywordSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true);
  
  const draftContext = useContext(DraftContext);
  if (!draftContext) throw new Error("DraftContext not found");
  const { draft, setLastError, plan, setIsUpgradeModalOpen } = draftContext;

  useEffect(() => {
    if ((plan === 'PRO' || plan === 'STUDIO') && draft && (draft.html || draft.markdown)) {
      setIsLoadingSuggestions(true);
      generateKeywordSuggestions(draft)
        .then(setKeywordSuggestions)
        .catch(err => {
            console.error("Failed to fetch keyword suggestions", err);
            setLastError("Could not fetch keyword suggestions.");
        })
        .finally(() => setIsLoadingSuggestions(false));
    } else {
        setIsLoadingSuggestions(false);
    }
  }, [draft?.html, draft?.markdown, plan, setLastError]);

  if (plan === 'FREE') {
    return (
        <div className="max-w-4xl mx-auto space-y-8 text-center">
            <div className="ib-card p-8">
                <span className="text-4xl" role="img" aria-label="rocket">🚀</span>
                <h2 className="text-3xl font-heading text-white font-bold mt-4">Unlock the SEO Analyzer</h2>
                <p className="text-ink-300 max-w-xl mx-auto mt-2">
                    Upgrade to Pro to get actionable SEO feedback, one-click fixes, and keyword suggestions to help your content rank higher.
                </p>
                <Button size="lg" className="mt-6" onClick={() => setIsUpgradeModalOpen(true)}>Upgrade to Pro</Button>
            </div>
            <div className="text-center pt-6 border-t border-[var(--ib-card-border)]">
                <Button onClick={handleContinue} variant="outline" size="lg">
                    Skip and Continue to Assets
                </Button>
            </div>
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <div>
            <h2 className="text-3xl font-heading text-white text-center font-bold">SEO Optimization 🔍</h2>
            <p className="text-center text-ink-300 max-w-2xl mx-auto mt-2">
                Analyze your post for on-page SEO best practices. Enter a primary keyword to get tailored feedback, then apply one-click fixes to improve your ranking potential.
            </p>
        </div>
        
        {isLoadingSuggestions ? (
            <div className="ib-card p-8 text-center">
                <MagicSpinner messages={SEO_LOADING_MESSAGES} />
            </div>
        ) : (
            <SeoAnalyzer isReadOnly={false} keywordSuggestions={keywordSuggestions} />
        )}

        <div className="text-center pt-6 border-t border-[var(--ib-card-border)]">
            <Button onClick={handleContinue} size="lg">
                Continue to Assets
            </Button>
        </div>
    </div>
  );
};

export default Seo;