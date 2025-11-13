
// This file has been repurposed to create the new Setup.tsx component.
import React, { useContext, useEffect } from 'react';
import { DraftContext } from '../../state/DraftContext';
import { ProfileContext } from '../../state/ProfileContext';
import { PLATFORMS, LANGUAGES } from '../../constants';
import Button from './Button';
import { Platform } from '../../types';

interface SetupProps {
  handleContinue: () => void;
}

const Setup: React.FC<SetupProps> = ({ handleContinue }) => {
  const draftContext = useContext(DraftContext);
  const profileContext = useContext(ProfileContext);

  if (!draftContext) throw new Error("DraftContext not found");
  const { draft, setDraft, currentDraftId } = draftContext;
  const { profile } = profileContext || {};

  // Apply profile defaults to a new draft
  useEffect(() => {
    // This effect runs when a new draft is created (ID changes)
    if (draft && profile && draft.createdAt === draft.updatedAt) { // Heuristic for a new draft
      setDraft({
        platform: profile.preferredPlatform,
        format: profile.preferredFormat,
        voiceSamples: profile.writingSamples,
        industry: profile.industry,
        companyName: profile.companyName,
        brandTone: profile.brandTone,
      });
    }
  }, [currentDraftId, profile, setDraft]); // Rerun only when draft ID changes


  if (!draft) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-heading text-white text-center font-bold">Start Your Post</h2>
        <p className="text-center text-ink-300 max-w-xl mx-auto mt-2">Define your content's foundation. You can change these settings later.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="platform" className="block text-sm font-semibold text-white mb-1">Where will you publish this content?</label>
          <select
            id="platform"
            value={draft.platform || ''}
            onChange={(e) => setDraft({ platform: e.target.value as Platform })}
            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
          >
            <option value="" disabled>Select a platform...</option>
            {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
         <div className="space-y-2">
          <label htmlFor="language" className="block text-sm font-semibold text-white mb-1">Language for Generated Post</label>
          <select
            id="language"
            value={draft.language || 'English'}
            onChange={(e) => setDraft({ language: e.target.value })}
            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
          >
            {LANGUAGES.map(lang => <option key={lang.value} value={lang.value}>{lang.label}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-6 border-t border-[var(--ib-card-border)] pt-6">
        <h3 className="text-lg font-semibold text-white">Personalize (Optional)</h3>
        <p className="text-sm text-ink-300 -mt-4">Provide context to generate content that's uniquely yours. This is only used for your account.</p>
        
        <div>
          <label htmlFor="voiceSamples" className="block text-sm font-semibold text-white mb-1">Voice Sample</label>
          <textarea
            id="voiceSamples"
            value={draft.voiceSamples || ''}
            onChange={(e) => setDraft({ voiceSamples: e.target.value })}
            rows={4}
            placeholder="Paste 1-2 paragraphs of your writing so I can learn your style..."
            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
          />
        </div>

        <div>
          <label htmlFor="knowledgeFacts" className="block text-sm font-semibold text-white mb-1">Key Facts / Knowledge</label>
          <textarea
            id="knowledgeFacts"
            value={draft.knowledgeFacts || ''}
            onChange={(e) => setDraft({ knowledgeFacts: e.target.value })}
            rows={4}
            placeholder="Enter key facts, product names, or URLs (one per line) to ground the content in reality."
            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
          />
        </div>
      </div>

      <div className="text-center pt-6 border-t border-[var(--ib-card-border)]">
        <Button onClick={handleContinue} size="lg">
          Continue to Title & Hook
        </Button>
      </div>
    </div>
  );
};

export default Setup;
