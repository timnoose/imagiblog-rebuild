import React, { useContext, useState, useMemo } from 'react';
import { DraftContext } from '../state/DraftContext';
import { ProfileContext } from '../state/ProfileContext';
import Button from './common/Button';
import { Cta as CtaType } from '../types';
import { generateCtaSuggestions } from '../services/geminiService';
import Spinner from './common/Spinner';

interface CtaProps {
  handleContinue: () => void;
}

const PRESETS: Omit<CtaType, 'enabled'>[] = [
  { label: 'Subscribe to my newsletter', url: 'https://your-site.com/subscribe', subtext: 'Get tips like this directly in your inbox.' },
  { label: 'Book a free consultation', url: 'https://cal.com/your-handle/intro', subtext: 'Pick a time that works for you to chat.' },
  { label: 'Download the free guide', url: 'https://your-site.com/guide.pdf', subtext: 'Get the complete guide as an instant download.' },
];

const Cta: React.FC<CtaProps> = ({ handleContinue }) => {
    const draftContext = useContext(DraftContext);
    const profileContext = useContext(ProfileContext);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<Omit<CtaType, 'enabled'>[]>([]);

    if (!draftContext || !profileContext) return <div>Loading context...</div>;
    const { draft, setDraft, setLastError } = draftContext;
    const { profile } = profileContext;
    
    // The CTA object is guaranteed to exist and be sanitized by the DraftContext provider.
    const cta = useMemo(() => draft?.cta ?? { enabled: false, label: '', url: '', subtext: '' }, [draft?.cta]);
    const brandColor = useMemo(() => profile?.brandColor || '#1E90FF', [profile]);

    const handleCtaChange = (field: keyof Omit<CtaType, 'enabled'>, value: string) => {
        setDraft({ cta: { ...cta, [field]: value } });
    };
    
    const handleSelectPreset = (preset: Omit<CtaType, 'enabled'>) => {
        setDraft({ cta: { ...cta, ...preset, enabled: true } });
    };
    
    const handleGenerateSuggestions = async () => {
        if (!draft) return;
        setIsLoading(true);
        setError(null);
        setLastError(null);
        setSuggestions([]);
        try {
            const result = await generateCtaSuggestions(draft);
            if (result.length > 0) {
                setSuggestions(result);
            } else {
                setLastError("Couldn’t fetch CTA ideas—loaded presets instead.");
                setSuggestions(PRESETS);
            }
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : "An error occurred during generation.";
            setError(errorMessage);
            setLastError(errorMessage);
            setSuggestions(PRESETS); // Fallback on error
        } finally {
            setIsLoading(false);
        }
    };
    
    const onContinue = () => {
        console.info('NAV_ASSETS', { draftId: draft?.id, hasCTA: !!cta?.enabled, hasURL: !!cta?.url });
        try {
            // This navigation is now unconditional, preventing the blank screen bug.
            handleContinue();
        } catch (e) {
            console.error('NAV_TO_ASSETS_ERROR', e);
            setLastError('Could not proceed to Assets. Check console for details.');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="ib-card p-8 space-y-6">
                <h2 className="text-2xl font-heading text-white font-bold border-b border-[var(--ib-card-border)] pb-2">Build Your Call-to-Action 📣</h2>
                
                <div className="flex items-center justify-between p-3 bg-midnight-950 rounded-lg">
                    <label htmlFor="cta-enabled" className="font-semibold text-white cursor-pointer">Include a call-to-action in this post?</label>
                    <button
                        type="button"
                        id="cta-enabled"
                        role="switch"
                        aria-checked={cta.enabled}
                        onClick={() => setDraft({ cta: { ...cta, enabled: !cta.enabled } })}
                        className={`${
                            cta.enabled ? 'bg-comet' : 'bg-midnight-800'
                        } relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75`}
                    >
                        <span className="sr-only">Enable call-to-action</span>
                        <span
                            aria-hidden="true"
                            className={`${
                                cta.enabled ? 'translate-x-6' : 'translate-x-1'
                            } pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-300 ease-in-out`}
                        />
                    </button>
                </div>

                {cta.enabled ? (
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-semibold text-white">Presets & Suggestions</h3>
                                <Button size="sm" variant="outline" onClick={handleGenerateSuggestions} disabled={isLoading}>
                                    {isLoading ? <Spinner size="sm"/> : '✨ Generate Ideas'}
                                </Button>
                            </div>
                            {isLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 animate-pulse">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="p-3 bg-white/10 rounded-lg h-16"></div>
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    {(suggestions.length > 0 ? suggestions : PRESETS).slice(0, 3).map((p, i) => (
                                        <button key={i} onClick={() => handleSelectPreset(p)} className="p-3 bg-midnight-950 border border-[var(--ib-card-border)] rounded-lg text-left hover:border-comet hover:bg-comet/10 transition-all">
                                            <p className="font-semibold text-sm text-white">{p.label}</p>
                                            <p className="text-xs text-ink-300 mt-1 truncate">{p.subtext}</p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 border-t border-[var(--ib-card-border)] pt-4">
                            <div>
                                <label htmlFor="cta-label" className="font-semibold block mb-1 text-white">Button Label</label>
                                <input
                                    id="cta-label"
                                    type="text"
                                    placeholder="e.g., Read More, Sign Up"
                                    value={cta.label}
                                    onChange={(e) => handleCtaChange('label', e.target.value)}
                                    className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-white"
                                />
                            </div>
                            <div>
                                <label htmlFor="cta-url" className="font-semibold block mb-1 text-white">Button URL</label>
                                <input
                                    id="cta-url"
                                    type="url"
                                    placeholder="https://example.com/your-link"
                                    value={cta.url || ''}
                                    onChange={(e) => handleCtaChange('url', e.target.value)}
                                    className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-white"
                                />
                                {(!cta.url || cta.url.trim() === '') && <p className="text-xs text-ink-500 mt-1">Tip: add a URL to make this button clickable.</p>}
                            </div>
                            <div>
                                <label htmlFor="cta-subtext" className="font-semibold block mb-1 text-white">Subtext (Optional)</label>
                                <textarea
                                    id="cta-subtext"
                                    placeholder="Add a short, encouraging sentence here."
                                    value={cta.subtext || ''}
                                    onChange={(e) => handleCtaChange('subtext', e.target.value)}
                                    rows={2}
                                    className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-white"
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center p-4 bg-midnight-950 rounded-lg">
                        <p className="text-sm text-ink-500">No CTA will be added. You can turn it on anytime.</p>
                    </div>
                )}
                {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-lg mt-4">{error}</p>}
                <div className="text-center pt-4 border-t border-[var(--ib-card-border)] mt-6">
                    <Button onClick={onContinue}>
                        Continue to SEO
                    </Button>
                </div>
            </div>

            <div className="ib-card p-8 space-y-4 sticky top-24">
                <h3 className="text-xl font-heading text-white font-bold">Live Preview</h3>
                <div className="bg-midnight-950 p-6 rounded-r-lg min-h-[150px] flex flex-col justify-center" style={{ borderLeft: `4px solid ${brandColor}`}}>
                    {cta.enabled && cta.label ? (
                        <>
                            <p className="font-semibold text-ink-300">{cta.subtext || 'Ready to take the next step?'}</p>
                            {cta.url && cta.url.trim() !== '' ? (
                                <a
                                    href={cta.url || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block btn-primary mt-4"
                                    style={{ backgroundColor: brandColor, color: '#FFFFFF' }}
                                >
                                    {cta.label || 'Your Button'}
                                </a>
                            ) : (
                                <div className="inline-block bg-ink-700 text-white px-5 py-2 mt-4 rounded-lg font-bold shadow-inner cursor-not-allowed">
                                    {cta.label || 'Your Button'}
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="text-ink-500">CTA is disabled. Enable it to see a preview.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
export default Cta;