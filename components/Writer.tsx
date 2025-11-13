import React, { useContext, useState } from 'react';
import { DraftContext } from '../state/DraftContext';
import Button from './common/Button';
import Spinner from './common/Spinner';
import MagicSpinner from './common/MagicSpinner';
import { generateOutline, generateFullDraft } from '../services/geminiService';
import { Draft as DraftType, Format } from '../types';
import { FORMATS, PLATFORMS, DRAFT_LOADING_MESSAGES } from '../constants';

interface DraftProps {
  handleContinue: () => void;
}


const Draft: React.FC<DraftProps> = ({ handleContinue }) => {
    const draftContext = useContext(DraftContext);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCooldown, setIsCooldown] = useState(false);

    if (!draftContext) return <div>Loading context...</div>;
    const { draft, setDraft, setLastError, plan, incrementUsage } = draftContext;

    const handleGenerateOutline = async () => {
        if (!draft) return;
        if (draft.outline && draft.outline.length > 0) {
            if (!window.confirm('This will replace your current outline. Are you sure?')) {
                return;
            }
        }
        setIsLoading(true);
        setError(null);
        setLastError(null);
        try {
            const newOutline = await generateOutline(draft);
            setDraft({ outline: newOutline, isOutlineConfirmed: false });
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
            setError(errorMessage);
            setLastError(errorMessage);
        } finally {
            setIsLoading(false);
            setIsCooldown(true);
            setTimeout(() => setIsCooldown(false), 3000);
        }
    };

    const handleGenerateFullDraft = async () => {
        if (!draft?.outline) return;
        if (draft.html) {
            if (!window.confirm('This will replace your current draft. Are you sure?')) {
                return;
            }
        }
        if (!incrementUsage('posts')) return;
        
        setIsLoading(true);
        setError(null);
        setLastError(null);
        try {
            const { html, markdown, seo } = await generateFullDraft(draft, plan);
            setDraft({ html, markdown, seo, isOutlineConfirmed: true });
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
            setError(errorMessage);
            setLastError(errorMessage);
        } finally {
            setIsLoading(false);
            setIsCooldown(true);
            setTimeout(() => setIsCooldown(false), 3000);
        }
    };
    
    // Handlers for the new outline editor
    const handleOutlineChange = (index: number, newText: string) => {
        if (!draft?.outline) return;
        const newOutline = [...draft.outline];
        const originalItem = newOutline[index];
        const match = originalItem.match(/^(H[23]):\s*/);
        const prefix = match ? match[0] : (originalItem.startsWith('H3') ? 'H3: ' : 'H2: ');
        newOutline[index] = `${prefix}${newText}`;
        setDraft({ outline: newOutline });
    };

    const handleToggleHeading = (index: number) => {
        if (!draft?.outline) return;
        const newOutline = [...draft.outline];
        const originalItem = newOutline[index];
        const match = originalItem.match(/^(H[23]):\s*(.*)$/s);
        if (match) {
            const currentPrefix = match[1];
            const text = match[2];
            const newPrefix = currentPrefix === 'H2' ? 'H3' : 'H2';
            newOutline[index] = `${newPrefix}: ${text}`;
            setDraft({ outline: newOutline });
        }
    };

    const handleDeleteItem = (index: number) => {
        if (!draft?.outline) return;
        const newOutline = draft.outline.filter((_, i) => i !== index);
        setDraft({ outline: newOutline });
    };
    
    const handleAddItem = (index: number) => {
        if (!draft?.outline) return;
        const newOutline = [...draft.outline];
        newOutline.splice(index + 1, 0, 'H3: New Sub-Point');
        setDraft({ outline: newOutline });
    };

    const handleAddLastItem = () => {
        if (!draft) return;
        const currentOutline = draft.outline || [];
        const newOutline = [...currentOutline, 'H2: New Section'];
        setDraft({ outline: newOutline });
    };

    if (!draft) return <div className="text-center"><Spinner text="Loading draft..." /></div>;

    const renderControls = () => (
        <div className="space-y-4">
            <div>
                <label htmlFor="title" className="font-semibold block mb-1">Title</label>
                <input
                    type="text"
                    id="title"
                    placeholder="Your Catchy Blog Post Title"
                    value={draft.title || ''}
                    onChange={e => setDraft({ title: e.target.value })}
                    className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-white font-bold text-lg"
                />
            </div>
             <div>
                <label htmlFor="hook" className="font-semibold block mb-1">Hook / Opening Paragraph</label>
                <textarea
                    id="hook"
                    placeholder="A compelling opening to grab your reader's attention..."
                    value={draft.hook || ''}
                    onChange={e => setDraft({ hook: e.target.value })}
                    rows={3}
                    className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100"
                />
            </div>

            <div className="mb-6 p-4 bg-midnight-950 rounded-xl border border-[var(--ib-card-border)] space-y-4">
                <div className="flex justify-between items-center">
                    <span className="font-semibold text-white">Platform:</span>
                    <span className="px-3 py-1 bg-comet/20 text-white rounded-full text-sm font-medium">
                        {draft.platform ? PLATFORMS.find(p => p.value === draft.platform)?.label : 'Not selected'}
                    </span>
                </div>
                 <div className="flex justify-between items-center">
                    <span className="font-semibold text-white">Format:</span>
                     <span className="px-3 py-1 bg-comet/20 text-white rounded-full text-sm font-medium">
                        {draft.format ? FORMATS.find(f => f.value === draft.format)?.label : 'Auto-selecting for you'}
                    </span>
                </div>
                
                <div>
                    <label htmlFor="format" className="block text-sm font-semibold text-white mb-2">Choose a content format (optional)</label>
                    <select
                        id="format"
                        value={draft.format || ''}
                        onChange={(e) => setDraft({ format: e.target.value === '' ? undefined : e.target.value as Format })}
                        className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-ink-100"
                    >
                        <option value="">Skip (Not Sure Yet)</option>
                        {FORMATS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                </div>
            </div>

            <div>
                 <label htmlFor="wordCountTarget" className="font-semibold flex justify-between items-center mb-1">
                    <span>Word Count</span>
                    <input 
                        type="number"
                        value={draft.wordCountTarget || 1000}
                        onChange={e => setDraft({ wordCountTarget: parseInt(e.target.value, 10) || 1000 })}
                        className="w-24 p-1 text-right border border-[var(--ib-card-border)] rounded-md bg-midnight-950 text-white"
                        min="600"
                        max="1500"
                        step="100"
                    />
                </label>
                <input 
                    type="range" 
                    id="wordCountTarget" 
                    name="wordCountTarget" 
                    min="600" 
                    max="1500" 
                    step="100" 
                    value={draft.wordCountTarget || 1000} 
                    onChange={e => setDraft({ wordCountTarget: parseInt(e.target.value, 10) })} 
                    className="w-full" 
                />
            </div>
            <div>
                <label htmlFor="anecdote" className="font-semibold block mb-1">Personal Anecdote (Optional)</label>
                <textarea 
                    id="anecdote"
                    placeholder="Add a short personal story or example to make the content more relatable..." 
                    value={draft.anecdote || ''} 
                    onChange={e => setDraft({ anecdote: e.target.value })} 
                    rows={4} 
                    className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100" 
                />
            </div>
        </div>
    );

    const renderOutlineGenerator = () => (
        <div className="border-t-2 border-comet/20 pt-6 text-center">
            <h2 className="text-xl font-bold font-heading text-white">Step 1: Create Outline</h2>
            <p className="text-sm text-ink-300 my-4">First, let's generate a clear outline for your article.</p>
            <Button onClick={handleGenerateOutline} disabled={isLoading || isCooldown} className="text-lg">
                {isLoading ? <Spinner size="sm" /> : isCooldown ? 'Please wait...' : 'Generate Outline'}
            </Button>
        </div>
    );
    
    const renderOutlineView = () => (
        <div className="space-y-4">
            <label className="text-lg font-bold font-heading">Generated Outline</label>
            <div id="outline-editor" className="outline-editor-container space-y-1">
                {draft.outline?.map((item, index) => {
                    const match = item.match(/^(H[23]):\s*(.*)$/s);
                    const heading = match ? match[1] : (item.startsWith('H3') ? 'H3' : 'H2');
                    const text = match ? match[2] : item.replace(/^(H[23]):\s*/, '');
                    const isH3 = heading === 'H3';

                    return (
                        <div key={index} className={`outline-item ${isH3 ? 'is-h3' : ''}`}>
                            <button
                                onClick={() => handleToggleHeading(index)}
                                className="heading-toggle"
                                title="Toggle between H2 and H3"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M5 12a1 1 0 102 0V6.414l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L5 6.414V12zM15 8a1 1 0 10-2 0v5.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L15 13.586V8z" />
                                </svg>
                            </button>
                            <input
                                type="text"
                                value={text}
                                onChange={(e) => handleOutlineChange(index, e.target.value)}
                                className={`outline-item-input ${isH3 ? 'is-h3' : 'is-h2'}`}
                            />
                            <div className="outline-controls">
                                <button onClick={() => handleAddItem(index)} className="outline-control-btn" title="Add item below">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                                </button>
                                <button onClick={() => handleDeleteItem(index)} className="outline-control-btn" title="Delete item">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                </button>
                            </div>
                        </div>
                    );
                })}
                <Button variant="outline" size="sm" onClick={handleAddLastItem} className="w-full !mt-3">
                    + Add Section
                </Button>
            </div>
            <div className="flex gap-4">
                <Button onClick={handleGenerateFullDraft} disabled={isLoading || isCooldown} className="flex-1">
                    {isLoading ? <Spinner size="sm" /> : isCooldown ? 'Please wait...' : '✓ Looks Good, Write Draft'}
                </Button>
                <Button onClick={handleGenerateOutline} disabled={isLoading || isCooldown} variant="outline" className="flex-1">
                    {isLoading ? <Spinner size="sm" /> : isCooldown ? 'Please wait...' : 'Generate New Outline'}
                </Button>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="ib-card p-8 space-y-8">
                    <h2 className="text-2xl font-bold font-heading text-white border-b-2 border-comet/20 pb-2 mb-4">Build ✍️</h2>
                    {renderControls()}
                    <hr className="border-[var(--ib-card-border)]"/>
                    {!draft.outline && !isLoading && renderOutlineGenerator()}
                    {draft.outline && !draft.isOutlineConfirmed && !isLoading && renderOutlineView()}
                    {isLoading && (
                        <div className="text-center py-6">
                            <MagicSpinner messages={DRAFT_LOADING_MESSAGES} />
                        </div>
                    )}
                    {draft.isOutlineConfirmed && !isLoading && (
                        <div className="text-center p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                            <p className="font-semibold text-green-200">Your draft is ready!</p>
                            <p className="text-sm text-green-300">Review it on the right and proceed to the next step.</p>
                        </div>
                    )}
                     {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-lg mt-4">{error}</p>}
                     <div className="text-center pt-4 border-t border-[var(--ib-card-border)]">
                        <Button onClick={handleContinue} disabled={!draft.html} size="lg">Continue to Keep My Voice</Button>
                    </div>
                </div>

                <div className="space-y-6 sticky top-24">
                     <div className="ib-card p-8 space-y-6">
                        <h2 className="text-xl font-bold font-heading text-white border-b-2 border-comet/20 pb-2">Live Preview</h2>
                        <div className="p-4 bg-midnight-1000 rounded-lg">
                            <div 
                                className="prose max-w-none h-[60vh] overflow-y-auto border border-[var(--ib-card-border)] p-4 rounded bg-midnight-950" 
                                dangerouslySetInnerHTML={{ 
                                    __html: 
                                        (draft.title ? `<h1>${draft.title}</h1>` : '') + 
                                        (draft.hook ? `<p><em>${draft.hook}</em></p>` : '') + 
                                        (draft.html || (!draft.title && !draft.hook ? '<p class="text-ink-700">Your generated post will appear here...</p>' : '')) 
                                }}>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="text-center pt-6 border-t border-[var(--ib-card-border)]">
                <Button onClick={handleContinue} disabled={!draft.html} size="lg">Continue to Keep My Voice</Button>
            </div>
        </div>
    );
}
export default Draft;