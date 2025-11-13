import React, { useContext, useState, useEffect, useMemo } from 'react';
import { DraftContext } from '../state/DraftContext';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { analyzeTone, generateVoicePreview } from '../services/geminiService';
import { VoiceSuggestion } from '../types';

interface VoiceEditProps {
  handleContinue: () => void;
}

const ToneMeter: React.FC<{ score: number }> = ({ score }) => {
    return (
        <div className="flex items-center gap-2">
            <span className="font-semibold">Voice Score:</span>
            <div className="flex">
                {[...Array(5)].map((_, i) => (
                    <span key={i} className={`text-2xl transition-opacity ${i < score ? 'opacity-100 text-comet' : 'opacity-20 text-comet'}`}>●</span>
                ))}
            </div>
            <span className="font-bold text-comet">{score}/5</span>
        </div>
    );
};

const SuggestionCard: React.FC<{
    suggestion: VoiceSuggestion;
    onApply: (suggestion: VoiceSuggestion) => void;
    isApplied: boolean;
}> = ({ suggestion, onApply, isApplied }) => (
    <div className="p-4 bg-midnight-950 border border-[var(--ib-card-border)] rounded-lg">
        <p className="text-sm font-semibold text-ink-300">{suggestion.reason}</p>
        <div className="mt-2 p-2 bg-red-500/10 text-red-200 rounded-md text-sm">
            <span className="font-bold">Original: </span>
            <span className="line-through">{suggestion.original}</span>
        </div>
        <div className="mt-2 p-2 bg-green-500/10 text-green-200 rounded-md text-sm">
            <span className="font-bold">Suggested: </span>
            <span className="font-medium">{suggestion.replacement}</span>
        </div>
        <div className="text-right mt-3">
            <Button size="sm" variant="outline" onClick={() => onApply(suggestion)} disabled={isApplied}>
                {isApplied ? '✓ Applied' : 'Apply Suggestion'}
            </Button>
        </div>
    </div>
);


const VoiceEdit: React.FC<VoiceEditProps> = ({ handleContinue }) => {
    const draftContext = useContext(DraftContext);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editedText, setEditedText] = useState('');
    const [appliedSuggestionIds, setAppliedSuggestionIds] = useState<string[]>([]);
    
    // State for voice preview
    const [isPreviewing, setIsPreviewing] = useState(false);
    const [previewError, setPreviewError] = useState<string | null>(null);
    const [voicePreview, setVoicePreview] = useState<string | null>(null);
    
    if (!draftContext) return <div>Loading context...</div>;
    const { draft, setDraft, setLastError } = draftContext;

    useEffect(() => {
        setEditedText(draft?.markdown || '');
    }, [draft?.markdown]);

    const handleAnalyze = async (textToAnalyze: string) => {
        if (!textToAnalyze) {
            setError("There's no text to analyze.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setLastError(null);
        setAppliedSuggestionIds([]);

        try {
            const result = await analyzeTone(textToAnalyze, draft?.voiceSamples || '');
            setDraft({ voiceResult: result });
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : "An error occurred during analysis.";
            setError(errorMessage);
            setLastError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGeneratePreview = async () => {
        if (!draft?.voiceSamples) return;
        setIsPreviewing(true);
        setPreviewError(null);
        setVoicePreview(null);
        try {
            const preview = await generateVoicePreview(draft.voiceSamples);
            setVoicePreview(preview);
        } catch (err) {
            setPreviewError(err instanceof Error ? err.message : "Failed to generate preview.");
        } finally {
            setIsPreviewing(false);
        }
    };

    const handleApplySuggestion = (suggestion: VoiceSuggestion) => {
        setEditedText(prev => prev.replace(suggestion.original, suggestion.replacement));
        setAppliedSuggestionIds(prev => [...prev, suggestion.id]);
    };
    
    const handleAcceptAll = () => {
        if (!draft?.voiceResult?.suggestions) return;

        let currentText = editedText;
        const allSuggestionIds: string[] = [];
        
        draft.voiceResult.suggestions.forEach(suggestion => {
            allSuggestionIds.push(suggestion.id);
            // Use a global replace to handle multiple occurrences of the same text
            const regex = new RegExp(suggestion.original.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
            currentText = currentText.replace(regex, suggestion.replacement);
        });

        setEditedText(currentText);
        setAppliedSuggestionIds(allSuggestionIds);
    };

    const handleApplyAndContinue = () => {
        setDraft({ markdown: editedText });
        handleContinue();
    };

    const hasContent = !!draft?.markdown;
    const results = draft?.voiceResult;

    const allSuggestionsApplied = useMemo(() => {
        if (!results?.suggestions || results.suggestions.length === 0) {
            return false;
        }
        return appliedSuggestionIds.length === results.suggestions.length;
    }, [results?.suggestions, appliedSuggestionIds]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="ib-card p-8 space-y-4">
                <h2 className="text-2xl font-heading text-white font-bold border-b border-[var(--ib-card-border)] pb-2">Keep My Voice ✅</h2>
                <p className="text-sm text-ink-300">Refine your draft here. Use the analysis on the right to guide you, then re-check your voice or save and continue.</p>
                <textarea
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    rows={20}
                    className="w-full p-3 border border-[var(--ib-card-border)] rounded-xl font-mono text-sm bg-midnight-950 focus:ring-2 focus:ring-comet text-ink-100"
                    placeholder="Your draft content will appear here..."
                    disabled={!hasContent}
                />
                 {/* Voice Preview Section */}
                <div className="space-y-2 pt-4">
                    <Button onClick={handleGeneratePreview} disabled={!draft?.voiceSamples || isPreviewing} variant="outline">
                        {isPreviewing ? <Spinner size="sm" /> : "🎤 Preview My Voice"}
                    </Button>
                    {!draft?.voiceSamples && <p className="text-xs text-ink-500">Add a voice sample in the 'Setup' or 'Profile' sections to enable this feature.</p>}
                    {isPreviewing && <p className="text-sm text-ink-300 animate-pulse">Generating a sample of your voice...</p>}
                    {previewError && <p className="text-red-400 text-sm">{previewError}</p>}
                    {voicePreview && (
                        <div className="p-4 bg-comet/10 rounded-lg border border-comet/20">
                            <p className="text-sm italic text-ink-100">"{voicePreview}"</p>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-4 items-center border-t border-[var(--ib-card-border)] pt-4">
                    <Button onClick={() => handleAnalyze(editedText)} disabled={isLoading || !editedText}>
                        {isLoading ? <Spinner size="sm" /> : "Check Voice Alignment"}
                    </Button>
                    <Button onClick={handleApplyAndContinue}>
                        Save & Continue to CTA
                    </Button>
                </div>
                 {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-lg mt-2">{error}</p>}
            </div>

            <div className="ib-card p-8 space-y-6">
                 <div className="p-4 rounded-lg bg-comet/10">
                    <h3 className="text-xl font-heading text-white font-bold">Voice Alignment</h3>
                    <p className="text-sm text-ink-100">Ensure your post sounds authentic and aligns with your voice.</p>
                </div>
                
                {!results && !isLoading && (
                    <div className="text-center py-10 px-4 border-2 border-dashed border-[var(--ib-card-border)] rounded-lg">
                        <p className="text-ink-500">Click "Check Voice Alignment" to get feedback on your draft.</p>
                    </div>
                )}
                
                {isLoading && (
                     <div className="text-center py-10 px-4">
                        <Spinner text="Analyzing your voice..." />
                    </div>
                )}

                {results && !isLoading && (
                    <div className="space-y-6">
                        <div className="flex flex-wrap gap-2">
                            {Array.isArray(results.badges) && results.badges.map(badge => (
                                <span key={badge} className="px-3 py-1 text-sm font-semibold rounded-full bg-comet/20 text-white">{badge}</span>
                            ))}
                        </div>
                        
                        {results.score && <ToneMeter score={results.score} />}

                        <div className="p-4 bg-midnight-950 rounded-lg">
                            <h4 className="font-bold font-heading">Summary</h4>
                            <p className="mt-1 text-ink-100">{results.toneSummary}</p>
                        </div>
                        
                         {results.suggestions && results.suggestions.length > 0 && (
                             <div>
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-bold font-heading text-star">Actionable Suggestions</h4>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={handleAcceptAll}
                                        disabled={allSuggestionsApplied}
                                        className={allSuggestionsApplied ? 'border-green-500/50 text-green-300' : ''}
                                    >
                                        {allSuggestionsApplied ? '✓ All Applied' : 'Accept All'}
                                    </Button>
                                </div>
                                <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
                                    {results.suggestions.map(suggestion => (
                                        <SuggestionCard 
                                            key={suggestion.id} 
                                            suggestion={suggestion}
                                            onApply={handleApplySuggestion}
                                            isApplied={appliedSuggestionIds.includes(suggestion.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="text-center pt-4 border-t border-[var(--ib-card-border)]">
                            <Button onClick={handleApplyAndContinue}>Continue to CTA</Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
export default VoiceEdit;