import React, { useContext, useState, useEffect, useCallback } from 'react';
import { DraftContext } from '../state/DraftContext';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { generateIdeas } from '../services/geminiService';
import { Idea } from '../types';

interface IdeasProps {
  handleContinue: () => void;
}

const Ideas: React.FC<IdeasProps> = ({ handleContinue }) => {
    const draftContext = useContext(DraftContext);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCooldown, setIsCooldown] = useState(false);

    if (!draftContext) return <div>Loading...</div>;
    const { draft, setDraft, setLastError } = draftContext;

    const handleGenerate = async () => {
        if (!draft?.ideaTopic) {
            setError("Please enter a topic or a question to generate ideas.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setLastError(null);
        try {
            const result = await generateIdeas(draft);
            setDraft({ generatedIdeas: result });
        } catch (e) {
             const errorMessage = e instanceof Error ? e.message : String(e);
             setError(errorMessage);
             setLastError(errorMessage);
        } finally {
            setIsLoading(false);
            setIsCooldown(true);
            setTimeout(() => setIsCooldown(false), 3000); // 3-second cooldown
        }
    };
    
    const handleUseIdea = (idea: Idea) => {
        // FIX: Add a check to ensure `draft.seo` is a valid object before spreading. This prevents
        // a crash if `draft.seo` is a non-iterable type (like a number) from corrupted localStorage data.
        const currentSeo = (draft?.seo && typeof draft.seo === 'object') ? draft.seo : {};
        setDraft({
            title: idea.title,
            hook: idea.blurb,
            seo: { ...currentSeo, keywords: idea.tags }
        });
        handleContinue();
    };

    return (
        <div className="space-y-8">
            <div className="space-y-6">
                <h2 className="text-3xl font-heading text-white text-center font-bold">Title & Hook 💡</h2>
                 <p className="text-center text-ink-300 max-w-xl mx-auto">Start with a broad topic or a question. We'll explore a few creative angles to get you started.</p>
                <div className="flex flex-col sm:flex-row items-center gap-2 max-w-lg mx-auto">
                    <input
                        id="ideaTopic"
                        type="text"
                        placeholder="e.g., improving team productivity"
                        value={draft?.ideaTopic || ''}
                        onChange={(e) => setDraft({ ideaTopic: e.target.value })}
                        className="w-full p-3 border border-[var(--ib-card-border)] rounded-xl shadow-inner bg-midnight-950/50 focus:ring-2 focus:ring-comet text-white"
                    />
                     <Button onClick={handleGenerate} disabled={isLoading || isCooldown || !draft?.ideaTopic} size="lg" className="w-full sm:w-auto flex-shrink-0">
                        {isLoading ? <Spinner size="sm" /> : (isCooldown ? "Please wait..." : "Generate")}
                    </Button>
                </div>
                 {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-lg text-center whitespace-pre-wrap">{error}</p>}
            </div>

            {isLoading ? (
                <div className="text-center py-16 px-6">
                    <Spinner text="Brainstorming a few angles..." />
                </div>
            ) : draft?.generatedIdeas && draft.generatedIdeas.length > 0 ? (
                 <div className="p-6 space-y-4">
                    <h3 className="text-2xl font-heading text-white text-center mb-6">Here are a few ideas...</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {draft.generatedIdeas.map((idea, index) => (
                            <div 
                                key={index} 
                                className="ib-card p-6 space-y-3 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-300 idea-card-enter"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <div>
                                    <h4 className="font-bold font-heading text-white">{idea.title}</h4>
                                    <p className="text-sm text-ink-300 mt-2">{idea.blurb}</p>
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {idea.tags.map(tag => (
                                            <span key={tag} className="text-xs bg-comet/20 text-white px-2 py-0.5 rounded-full">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" className="w-full mt-4" onClick={() => handleUseIdea(idea)}>
                                    ✨ Use this Idea
                                </Button>
                            </div>
                        ))}
                    </div>
                 </div>
            ) : (
                 <div className="text-center py-16 px-6">
                    <svg className="mx-auto h-24 w-24 text-comet/10" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <h3 className="mt-4 text-2xl font-heading text-white">Ready for a spark?</h3>
                    <p className="mt-2 text-ink-500">Enter a topic above to brainstorm post ideas.</p>
                </div>
            )}
            
            <div className="text-center mt-8 border-t border-[var(--ib-card-border)] pt-6">
                 <Button onClick={handleContinue} variant="outline">
                    Skip and Continue to Build
                </Button>
            </div>
        </div>
    );
};
export default Ideas;