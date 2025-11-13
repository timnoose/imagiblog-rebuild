

import React, { useState, useContext } from 'react';
import { ProfileContext } from '../state/ProfileContext';
import { AuthContext } from '../contexts/AuthContext';
import { UserProfile, Format, Platform } from '../types';
import { FORMATS, PLATFORMS } from '../constants';
import Button from './common/Button';
import Spinner from './common/Spinner';
import Logo from './common/Logo';

interface SetupProfileProps {
  onComplete: () => void;
  onSkip: () => void;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

const SetupProfile: React.FC<SetupProfileProps> = ({ onComplete, onSkip }) => {
  const [step, setStep] = useState(1);
  const profileContext = useContext(ProfileContext);
  const [profileData, setProfileData] = useState<Partial<UserProfile>>(profileContext?.profile || {});
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  
  const [uploadedSampleFiles, setUploadedSampleFiles] = useState<string[]>([]);
  const [uploadedContextFiles, setUploadedContextFiles] = useState<string[]>([]);

  if (!profileContext) return null;
  const { saveProfile } = profileContext;

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'writingSamples' | 'brandTone',
    setFileNames: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const readFile = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target?.result as string);
            reader.onerror = (error) => reject(error);
            reader.readAsText(file);
        });
    };

    try {
        const contents = await Promise.all(Array.from(files).map(readFile));
        // FIX: Add an explicit `File` type to the `map` callback parameter in `handleFileUpload` to fix a TypeScript error where the file object was inferred as `unknown`.
        const newFileNames = Array.from(files).map((f: File) => f.name);

        setFileNames(prev => [...prev, ...newFileNames]);
        setProfileData(p => ({
            ...p,
            [field]: ((p[field] || '') + '\n\n' + contents.join('\n\n')).trim(),
        }));
    } catch (error) {
        console.error("Error reading files:", error);
        alert("There was an error reading one of the files.");
    }
  };

  const handleNext = () => {
    if (step === 2) { // After voice step
        setIsProcessing(true);
        setProcessingMessage("Learning your voice... (This happens in the background)");
        saveProfile(profileData);
        setTimeout(() => {
            setIsProcessing(false);
            setProcessingMessage('');
            setStep(s => s + 1);
        }, 2000);
    } else {
        setStep(s => s + 1);
    }
  };

  const handleBack = () => setStep(s => s - 1);

  const handleFinish = () => {
    saveProfile({ ...profileData, isSetupComplete: true });
    onComplete();
  };
  
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const base64 = await fileToBase64(file);
        setProfileData(prev => ({ ...prev, brandLogo: base64 }));
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Content Preferences</h2>
            <p className="text-ink-300">Tell us about the content you usually create. This helps us tailor suggestions for you.</p>
            <div>
              <label htmlFor="preferredPlatform" className="block text-sm font-semibold text-white mb-1">My Primary Platform is...</label>
              <select id="preferredPlatform" value={profileData.preferredPlatform || ''} onChange={e => setProfileData(p => ({...p, preferredPlatform: e.target.value as Platform}))} className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100">
                <option value="">Select a platform</option>
                {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="preferredFormat" className="block text-sm font-semibold text-white mb-1">I usually write...</label>
              <select id="preferredFormat" value={profileData.preferredFormat || ''} onChange={e => setProfileData(p => ({...p, preferredFormat: e.target.value as Format}))} className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100">
                <option value="">Select a format</option>
                {FORMATS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="industry" className="block text-sm font-semibold text-white mb-1">My Industry / Niche is...</label>
              <input type="text" id="industry" value={profileData.industry || ''} onChange={e => setProfileData(p => ({...p, industry: e.target.value}))} placeholder="e.g., B2B SaaS, Health & Wellness, etc." className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100" />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Your Unique Voice</h2>
             <div className="space-y-3 text-ink-300 p-4 bg-midnight-950 rounded-lg border border-comet/20">
                <p>
                    To teach the AI your unique writing style, please provide a sample of your best work. The more you provide, the better it can match your voice.
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm pl-2">
                    <li>
                        <strong>Paste your writing:</strong> Copy and paste at least 2-3 paragraphs directly into the text box below.
                    </li>
                    <li>
                        <strong>Upload files:</strong> Use the button to upload documents like previous blog posts, articles, or newsletters.
                    </li>
                    <li>
                        <strong>What works best:</strong> Clean, finished writing samples are ideal. Avoid including notes, outlines, or conversational back-and-forth.
                    </li>
                </ul>
            </div>
            
            <div className="flex justify-end">
                <input
                    type="file"
                    id="voice-file-upload"
                    multiple
                    accept=".txt,.md,.rtf"
                    onChange={(e) => handleFileUpload(e, 'writingSamples', setUploadedSampleFiles)}
                    className="hidden"
                />
                <Button
                    variant="primary"
                    size="sm"
                    onClick={() => document.getElementById('voice-file-upload')?.click()}
                >
                    Upload File(s)
                </Button>
            </div>
            
            <textarea
              value={profileData.writingSamples || ''}
              onChange={e => setProfileData(p => ({...p, writingSamples: e.target.value}))}
              rows={10}
              placeholder="Paste your writing sample here or upload files..."
              className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100 font-mono text-sm"
            />
            {uploadedSampleFiles.length > 0 && (
                <div className="text-xs text-ink-500">
                    <p className="font-semibold">Appended files:</p>
                    <ul className="list-disc list-inside">
                        {uploadedSampleFiles.map((name, i) => <li key={i}>{name}</li>)}
                    </ul>
                </div>
            )}
            {isProcessing && <div className="text-center"><Spinner size="sm" text={processingMessage} /></div>}
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Brand Identity (Optional)</h2>
            <p className="text-ink-300">Add some brand details to help us personalize content even further.</p>
            <div>
                <label htmlFor="companyName" className="block text-sm font-semibold text-white mb-1">Company Name</label>
                <input type="text" id="companyName" value={profileData.companyName || ''} onChange={e => setProfileData(p => ({...p, companyName: e.target.value}))} placeholder="Your Company Inc." className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100" />
            </div>
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="brandTone" className="block text-sm font-semibold text-white">Brand Tone / Context</label>
                     <input
                        type="file"
                        id="context-file-upload"
                        multiple
                        accept=".txt,.md,.rtf"
                        onChange={(e) => handleFileUpload(e, 'brandTone', setUploadedContextFiles)}
                        className="hidden"
                    />
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => document.getElementById('context-file-upload')?.click()}
                    >
                        Upload File(s)
                    </Button>
                </div>
                <textarea id="brandTone" value={profileData.brandTone || ''} onChange={e => setProfileData(p => ({...p, brandTone: e.target.value}))} placeholder="e.g., Professional yet friendly, innovative, trustworthy. Keywords: AI, productivity, content marketing." rows={3} className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100" />
                 {uploadedContextFiles.length > 0 && (
                    <div className="text-xs text-ink-500 mt-2">
                        <p className="font-semibold">Appended files:</p>
                        <ul className="list-disc list-inside">
                            {uploadedContextFiles.map((name, i) => <li key={i}>{name}</li>)}
                        </ul>
                    </div>
                )}
            </div>
            <div className="flex items-center gap-4">
                <div className="flex-grow">
                    <label htmlFor="brandLogo" className="block text-sm font-semibold text-white mb-1">Brand Logo</label>
                    <input type="file" id="brandLogo" accept="image/png, image/jpeg" onChange={handleLogoUpload} className="w-full text-sm text-ink-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-comet/20 file:text-white hover:file:bg-comet/30"/>
                </div>
                {profileData.brandLogo && <img src={profileData.brandLogo} alt="Brand logo preview" className="w-12 h-12 rounded-lg object-contain bg-white/10 p-1" />}
            </div>
             <div>
                <label htmlFor="brandColor" className="block text-sm font-semibold text-white mb-1">Brand Color</label>
                <input type="color" id="brandColor" value={profileData.brandColor || '#1E90FF'} onChange={e => setProfileData(p => ({...p, brandColor: e.target.value}))} className="w-20 h-10 p-1 bg-midnight-950 border border-[var(--ib-card-border)] rounded-lg cursor-pointer" />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const progress = (step / 3) * 100;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-midnight-950">
        <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
                <Logo />
                <h1 className="text-3xl font-bold text-white mt-4">Welcome to ImagiBlog!</h1>
                <p className="text-ink-300">Let's set up your profile to personalize your experience.</p>
            </div>
            
            <div className="w-full mb-6">
                <div className="h-2 rounded-full bg-midnight-800">
                    <div className="h-2 rounded-full bg-comet transition-all duration-500" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="flex justify-between text-xs text-ink-300 mt-2">
                    <span>Preferences</span>
                    <span>Your Voice</span>
                    <span>Brand</span>
                </div>
            </div>

            <div className="ib-card p-8 min-h-[400px]">
                {renderStep()}
            </div>

            <div className="flex justify-between items-center mt-6">
                <div>
                    {step > 1 && <Button variant="outline" onClick={handleBack} disabled={isProcessing}>Back</Button>}
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={onSkip} className="text-sm text-ink-300 hover:text-white">Skip for now</button>
                    {step < 3 ? (
                        <Button onClick={handleNext} disabled={isProcessing}>Next</Button>
                    ) : (
                        <Button onClick={handleFinish}>Finish Setup</Button>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default SetupProfile;