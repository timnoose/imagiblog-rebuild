import React, { useContext } from 'react';
import { DraftContext } from '../state/DraftContext';
import Button from './common/Button';
import { Tab } from '../types';

interface DraftsProps {
    setActiveTab: (tab: Tab) => void;
}

const Drafts: React.FC<DraftsProps> = ({ setActiveTab }) => {
    const draftContext = useContext(DraftContext);

    if (!draftContext) return null;

    const { listDrafts, loadDraft, newDraft, duplicateDraft, deleteDraft, currentDraftId, draft } = draftContext;

    const handleNewDraft = () => {
        if (draft && draft.html && draft.html.length > 50) { // Check for meaningful content
            if (!window.confirm('You have a draft with content. Are you sure you want to start a new one? Your current work will not be lost, but you will switch to a new blank draft.')) {
                return;
            }
        }
        const newId = newDraft();
        loadDraft(newId);
        setActiveTab(Tab.Setup); // Go to the start of the flow
    }

    return (
        <div className="ib-card p-8 space-y-4 max-w-4xl mx-auto">
            <div className="flex justify-between items-center border-b border-[var(--ib-card-border)] pb-2">
                <h2 className="text-2xl font-heading text-white font-bold">My Drafts</h2>
                <Button onClick={handleNewDraft}>New Draft</Button>
            </div>
            
            <div className="space-y-3">
                {listDrafts().length === 0 && <p className="text-ink-500">No drafts yet. Create one to get started!</p>}
                {listDrafts().map(draftItem => (
                    <div key={draftItem.id} className={`p-4 rounded-lg flex justify-between items-center transition-all ${draftItem.id === currentDraftId ? 'bg-comet/20 border-comet border' : 'bg-midnight-950 hover:bg-midnight-900'}`}>
                        <div>
                            <h3 className="font-semibold text-white">{draftItem.title || "Untitled Draft"}</h3>
                            <p className="text-sm text-ink-500">Last updated: {new Date(draftItem.updatedAt).toLocaleString()}</p>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => {loadDraft(draftItem.id); setActiveTab(Tab.TitleHook);}}>Open</Button>
                            <Button variant="outline" size="sm" onClick={() => duplicateDraft(draftItem.id)}>Duplicate</Button>
                            <Button variant="outline" size="sm" onClick={() => window.confirm("Are you sure?") && deleteDraft(draftItem.id)} className="text-red-400 border-red-500/50 hover:bg-red-500/10">Delete</Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
export default Drafts;