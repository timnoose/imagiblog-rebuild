import React, { useState, useEffect, useCallback, useContext } from 'react';
import { generateHeroImage, generateAltTextForAsset, generateAssetPrompt, generateQuoteOptions, generateVideo } from '../services/geminiService';
import Button from './common/Button';
import Spinner from './common/Spinner';
import MagicSpinner from './common/MagicSpinner';
import QuoteCard from './common/QuoteCard';
import { DraftContext } from '../state/DraftContext';
import { ProfileContext } from '../state/ProfileContext';
import { Asset, AssetRatio, Quote } from '../types';
import { IMAGE_LOADING_MESSAGES, VIDEO_LOADING_MESSAGES, PROMPT_LOADING_MESSAGES } from '../../constants';

const imageAspectRatios: { value: AssetRatio, label: string }[] = [
    { value: '16:9', label: '16:9 (Widescreen)' },
    { value: '4:3', label: '4:3 (Landscape)' },
    { value: '1:1', label: '1:1 (Square)' },
    { value: '3:4', label: '3:4 (Portrait)' },
    { value: '9:16', label: '9:16 (Tall)' },
];

interface AssetsProps {
  handleContinue: () => void;
}

const Assets: React.FC<AssetsProps> = ({ handleContinue }) => {
    // State for UI controls
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<AssetRatio>('16:9');
    
    // State for async operations
    const [isLoading, setIsLoading] = useState(false);
    const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
    const [isGeneratingQuotes, setIsGeneratingQuotes] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCooldown, setIsCooldown] = useState(false);

    // State for results
    const [generatedAsset, setGeneratedAsset] = useState<{ url: string; prompt: string; ratio: AssetRatio; altOptions: string[] } | null>(null);
    const [selectedAlt, setSelectedAlt] = useState<string>('');
    const [assetSaved, setAssetSaved] = useState(false);

    // New state for Video Generation
    const [videoPrompt, setVideoPrompt] = useState('');
    const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    
    // Context
    const draftContext = useContext(DraftContext);
    const profileContext = useContext(ProfileContext);

    // Defensive guard for context
    if (!draftContext || !profileContext) {
        return <div className="p-8 text-center">Error: Context is not available.</div>;
    }
    const { draft, setDraft, setLastError, incrementUsage, plan, setIsUpgradeModalOpen, usage } = draftContext;
    const { profile } = profileContext;

    const isStudioPlan = plan === 'STUDIO';

    // Set initial prompt from draft when component loads
    useEffect(() => {
        if (draft?.assets && draft.assets.length > 0) {
            setPrompt(draft.assets[0].prompt);
            setAspectRatio(draft.assets[0].ratio);
        }
    }, [draft?.assets]);
    
    // Handler to generate a prompt suggestion
    const handleGeneratePrompt = useCallback(async () => {
        const contentForPrompt = draft?.markdown;
        if (!contentForPrompt) {
            setError("The blog post draft is needed to generate a relevant prompt. Please complete the 'Draft' step first.");
            return;
        }
        setIsGeneratingPrompt(true);
        setError(null);
        setLastError(null);
        try {
          const newPrompt = await generateAssetPrompt(contentForPrompt);
          setPrompt(newPrompt);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
          setError(errorMessage);
          setLastError(errorMessage);
        } finally {
          setIsGeneratingPrompt(false);
        }
    }, [draft?.markdown, setLastError]);

    // Handler to generate the image
    const handleGenerateImage = async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt for the image.");
            return;
        }
        if (!draft) {
            setError("Draft is not loaded.");
            return;
        }
        if (!incrementUsage('images')) return;

        setIsLoading(true);
        setError(null);
        setLastError(null);
        setGeneratedAsset(null);
        setAssetSaved(false);

        try {
            const result = await generateHeroImage(prompt, aspectRatio);
            const dataUrl = `data:image/png;base64,${result.base64}`;
            
            const generatedAlts = await generateAltTextForAsset(prompt, draft.title || 'Untitled Blog Post');
            setGeneratedAsset({
                url: dataUrl,
                prompt: prompt,
                ratio: aspectRatio,
                altOptions: generatedAlts,
            });
            if (generatedAlts.length > 0) {
                setSelectedAlt(generatedAlts[0]);
            }

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
            setLastError(errorMessage);
        } finally {
            setIsLoading(false);
            setIsCooldown(true);
            setTimeout(() => setIsCooldown(false), 3000);
        }
    };
    
    // Handler to save the generated asset to the draft
    const handleSaveAsset = () => {
        if (!generatedAsset || !selectedAlt || !draft) {
            setError("Cannot save asset. Please generate an image and select alt text first.");
            return;
        }
        const newAsset: Asset = {
            id: `asset_${Date.now()}`,
            type: 'image',
            prompt: generatedAsset.prompt,
            url: generatedAsset.url,
            alt: selectedAlt,
            ratio: generatedAsset.ratio,
        };
        // Always replace the hero image for simplicity in this version
        setDraft({ assets: [newAsset] });
        setAssetSaved(true);
    };

    const handleGenerateQuotes = async () => {
        if (!draft) return;
        setIsGeneratingQuotes(true);
        setError(null);
        setLastError(null);
        try {
            const quotes = await generateQuoteOptions(draft);
            setDraft({ generatedQuotes: quotes });
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'An error occurred';
            setError(msg);
            setLastError(msg);
        } finally {
            setIsGeneratingQuotes(false);
        }
    };

    const handleSelectQuote = (quote: { text: string; author: string; }) => {
        const newQuote: Quote = {
            ...quote,
            useLogo: draft?.quote?.useLogo ?? false,
            accentColor: profile?.brandColor,
            logoUrl: profile?.brandLogo,
        };
        setDraft({ quote: newQuote });
    };

    const handleToggleLogo = (useLogo: boolean) => {
        if (draft?.quote) {
            setDraft({ quote: { ...draft.quote, useLogo } });
        }
    };

    const handleGenerateVideo = async () => {
        if (!incrementUsage('videos')) return;

        setIsGeneratingVideo(true);
        setError(null);
        setLastError(null);
        setGeneratedVideoUrl(null);
        
        try {
            const videoUrl = await generateVideo(videoPrompt);
            setGeneratedVideoUrl(videoUrl);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
            setLastError(errorMessage);
        } finally {
            setIsGeneratingVideo(false);
        }
    };

    // Failsafe for draft loading
    if (!draft) {
        return (
            <div className="p-8 text-center">
                <Spinner text="Loading draft data..." />
            </div>
        );
    }
    
    const canGeneratePrompt = !!(draft.markdown);

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* --- HERO IMAGE SECTION --- */}
            <div className="space-y-6">
                <h2 className="text-2xl font-heading text-white font-bold border-b border-[var(--ib-card-border)] pb-2">Create a Hero Image 🎨</h2>
                <p className="text-sm text-ink-300">A great hero image can dramatically increase engagement. Describe the image you want, or let us suggest a prompt for you.</p>

                {/* --- CONTROLS --- */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <label htmlFor="prompt" className="font-semibold text-white">Image Prompt</label>
                        <Button 
                            onClick={handleGeneratePrompt} 
                            disabled={isGeneratingPrompt || !canGeneratePrompt} 
                            size="sm" 
                            variant="outline"
                            title={!canGeneratePrompt ? "Complete the 'Draft' step first to enable suggestions." : "Suggest a new prompt based on your article"}
                        >
                            {isGeneratingPrompt ? 'Suggesting...' : '✨ Suggest Prompt'}
                        </Button>
                    </div>
                    <textarea
                        id="prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        rows={3}
                        placeholder="e.g., A minimalist desk with a laptop, a notebook, and a steaming cup of coffee, soft morning light."
                        className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
                    />
                     {isGeneratingPrompt && (
                        <div className="text-center p-4 bg-comet/10 rounded-lg">
                            <MagicSpinner messages={PROMPT_LOADING_MESSAGES} />
                        </div>
                    )}
                    <div>
                        <label htmlFor="aspectRatio" className="font-semibold text-white block mb-2">Aspect Ratio</label>
                        <select
                            id="aspectRatio"
                            value={aspectRatio}
                            onChange={(e) => setAspectRatio(e.target.value as AssetRatio)}
                            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
                        >
                            {imageAspectRatios.map(ratio => (
                                <option key={ratio.value} value={ratio.value}>{ratio.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <Button onClick={handleGenerateImage} disabled={isLoading || isCooldown || !prompt}>
                    {isLoading ? "Generating..." : isCooldown ? "Please wait..." : "Create Hero Image"}
                </Button>

                {/* --- DYNAMIC CONTENT (Loading, Error, Result) --- */}
                {isLoading && (
                    <div className="mt-6 text-center p-4 bg-comet/10 rounded-lg">
                        <MagicSpinner messages={IMAGE_LOADING_MESSAGES} />
                    </div>
                )}
                
                {generatedAsset && (
                    <div className="mt-6 space-y-4 p-4 border border-green-500/20 rounded-2xl bg-green-500/10">
                        <h3 className="text-xl font-heading">Your Image is Ready!</h3>
                        <img src={generatedAsset.url} alt="Generated hero asset" className="w-full rounded-lg shadow-md" />

                        <div className="space-y-2">
                            <h4 className="font-semibold">Suggested ALT Text (for SEO & Accessibility):</h4>
                            <fieldset className="space-y-1">
                                <legend className="sr-only">ALT text options</legend>
                                {generatedAsset.altOptions.map((alt, index) => (
                                    <label key={index} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="alt-text-selection" 
                                            value={alt}
                                            checked={selectedAlt === alt}
                                            onChange={() => setSelectedAlt(alt)}
                                            className="h-4 w-4 text-comet focus:ring-comet bg-transparent border-ink-500"
                                        />
                                        <span>{alt}</span>
                                    </label>
                                ))}
                            </fieldset>
                        </div>

                        <Button onClick={handleSaveAsset} disabled={!selectedAlt || assetSaved}>
                            {assetSaved ? "✓ Saved to Draft" : "Use This Image"}
                        </Button>
                    </div>
                )}
            </div>
            
             {/* --- QUOTE CARD BUILDER --- */}
            <div className="space-y-6 pt-6 border-t border-[var(--ib-card-border)]">
                <h2 className="text-2xl font-heading text-white font-bold">Quote Card Builder 💬</h2>
                <p className="text-sm text-ink-300">Add a visually appealing quote to your post to break up text and highlight key messages.</p>
                
                <div className="text-center">
                    <Button onClick={handleGenerateQuotes} disabled={isGeneratingQuotes} variant="outline">
                        {isGeneratingQuotes ? <Spinner size="sm" /> : '✨ Generate Quote Ideas'}
                    </Button>
                </div>

                {isGeneratingQuotes && (
                    <div className="text-center p-4"><Spinner text="Finding insightful quotes..." /></div>
                )}
                
                {draft.generatedQuotes && draft.generatedQuotes.length > 0 && (
                     <fieldset className="space-y-3">
                        <legend className="font-semibold text-white mb-2">Choose a quote:</legend>
                        {draft.generatedQuotes.map((q, index) => (
                             <label key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/10 cursor-pointer border border-[var(--ib-card-border)] has-[:checked]:bg-comet/10 has-[:checked]:border-comet">
                                <input 
                                    type="radio" 
                                    name="quote-selection" 
                                    checked={draft.quote?.text === q.text}
                                    onChange={() => handleSelectQuote(q)}
                                    className="h-5 w-5 text-comet focus:ring-comet bg-transparent border-ink-500 mt-1"
                                />
                                <div>
                                    <p className="font-medium text-ink-100">&ldquo;{q.text}&rdquo;</p>
                                    <p className="text-sm text-ink-300 text-right mt-1">&mdash; {q.author}</p>
                                </div>
                            </label>
                        ))}
                    </fieldset>
                )}
                
                {draft.quote && (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-white">Quote Card Preview & Options</h3>
                        {profile?.brandLogo && (
                            <div className="flex items-center gap-3 p-3 bg-midnight-950 rounded-lg">
                                <input 
                                    type="checkbox" 
                                    id="useLogoCheckbox"
                                    checked={draft.quote.useLogo}
                                    onChange={(e) => handleToggleLogo(e.target.checked)}
                                    className="h-5 w-5 text-comet rounded focus:ring-comet bg-transparent border-ink-500"
                                />
                                <label htmlFor="useLogoCheckbox" className="cursor-pointer text-sm text-ink-100">Include brand logo</label>
                            </div>
                        )}
                        <QuoteCard 
                            text={draft.quote.text}
                            author={draft.quote.author}
                            accentColor={profile?.brandColor}
                            logoUrl={draft.quote.useLogo ? profile?.brandLogo : undefined}
                        />
                         <Button onClick={() => setDraft({ quote: undefined, generatedQuotes: [] })} variant="outline" size="sm">
                            Don't use a quote
                        </Button>
                    </div>
                )}
            </div>

             {/* --- VIDEO GENERATION (STUDIO) --- */}
            <div className="space-y-6 pt-6 border-t border-[var(--ib-card-border)]">
                 <h2 className="text-2xl font-heading text-white font-bold">AI Video Generation (Studio) 🎥</h2>
                <div className="relative">
                    {!isStudioPlan && (
                        <div className="absolute inset-0 bg-midnight-900/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-lg p-4">
                            <p className="text-white font-bold text-lg mb-2">This is a Studio Plan feature.</p>
                             <p className="text-sm text-ink-100 mb-4 text-center">Upgrade to generate short videos for your articles.</p>
                            <Button onClick={() => setIsUpgradeModalOpen(true)}>Upgrade to Studio</Button>
                        </div>
                    )}
                    <div className={`space-y-4 ${!isStudioPlan ? 'opacity-30' : ''}`}>
                        <p className="text-sm text-ink-300">Generate a short, engaging video clip based on your article. Great for social media! (Daily limit: {usage.videos.limit} videos)</p>
                        <div className="flex justify-between items-center">
                            <label htmlFor="video-prompt" className="font-semibold text-white">Video Prompt</label>
                                <span className="text-sm font-semibold text-ink-300">
                                {usage.videos.used} / {usage.videos.limit} videos used today
                            </span>
                        </div>
                        <textarea
                            id="video-prompt"
                            value={videoPrompt}
                            onChange={(e) => setVideoPrompt(e.target.value)}
                            rows={3}
                            placeholder="e.g., An animated explainer video showing the Pomodoro Technique with a timer and checklist."
                            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
                            disabled={!isStudioPlan}
                        />
                            <Button onClick={handleGenerateVideo} disabled={!isStudioPlan || isGeneratingVideo || !videoPrompt.trim()}>
                            {isGeneratingVideo ? "Generating Video..." : 'Generate Video'}
                        </Button>
                        
                         {isGeneratingVideo && (
                            <div className="mt-6 text-center p-4 bg-comet/10 rounded-lg">
                                <MagicSpinner messages={VIDEO_LOADING_MESSAGES} />
                            </div>
                        )}

                        {generatedVideoUrl && (
                             <div className="mt-6 space-y-4 p-4 border border-green-500/20 rounded-2xl bg-green-500/10">
                                <h3 className="text-xl font-heading">Your Video is Ready!</h3>
                                <video src={generatedVideoUrl} controls className="w-full rounded-lg shadow-md"></video>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-lg mt-4">{error}</p>}

            {/* --- NAVIGATION --- */}
            <div className="text-center pt-8 border-t border-[var(--ib-card-border)] mt-6">
                <Button onClick={handleContinue} size="lg">
                    Continue to Export
                </Button>
            </div>
        </div>
    );
};

export default Assets;