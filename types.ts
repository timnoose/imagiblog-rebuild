

export interface User {
  id: string;
  email: string | null;
}

export enum Tab {
  Setup = 'Setup',
  Ideas = 'Ideas',
  TitleHook = 'Title & Hook',
  KeepMyVoice = 'Keep My Voice',
  CTA = 'CTA',
  Assets = 'Assets',
  Export = 'Export',
  Drafts = 'Drafts',
  Analytics = 'Analytics',
  Seo = 'SEO',
}

export type Format = 'how-to' | 'personal-story' | 'opinion' | 'listicle' | 'case-study' | 'product-review' | 'announcement' | 'newsletter' | 'seo-landing-page';
export type Platform = 'blog' | 'linkedin' | 'medium' | 'substack' | 'social-post';
export type AssetRatio = '16:9' | '1:1' | '9:16' | '4:3' | '3:4';

export interface UserProfile {
  isSetupComplete: boolean;
  preferredFormat?: Format;
  preferredPlatform?: Platform;
  industry?: string;
  writingSamples?: string;
  companyName?: string;
  brandTone?: string;
  brandLogo?: string; // base64 data URL
  brandColor?: string; // hex code #RRGGBB
}

export interface Asset {
  id: string;
  type: 'image';
  prompt: string;
  url: string;
  alt: string;
  ratio: AssetRatio;
}

export interface SEO {
  title?: string;
  description?: string;
  slug?: string;
  keywords?: string[];
  canonicalUrl?: string;
  index?: boolean; // true for index, false for noindex
  schemaJsonLd?: string;
}

export interface Cta {
  enabled: boolean;
  label: string;
  url?: string;
  subtext?: string;
}

export interface Idea {
  title: string;
  blurb: string;
  tags: string[];
}

export interface VoiceSuggestion {
    id: string;
    original: string;
    replacement: string;
    reason: string;
}

export interface VoiceResult {
    toneSummary: string;
    strengths: string[];
    improvementAreas: string[];
    score: number;
    badges: string[];
    suggestions?: VoiceSuggestion[];
}

export interface SeoIssue {
    id: string;
    type: 'meta' | 'content' | 'structure' | 'links' | 'technical';
    severity: 'high' | 'medium' | 'low';
    message: string;
    suggestion: string;
}

export interface SeoProposedChanges {
    title?: string;
    metaDescription?: string;
    slug?: string;
    snippetBox?: string;
    h2Suggestions?: { old: string, new: string }[];
    faqSuggestions?: { question: string; answer: string }[];
    imageAltFixes?: { currentAlt: string, suggestedAlt: string }[];
    schemaJsonLd?: string;
}

export interface SeoReport {
    score: number;
    primaryKeyword: string;
    secondaryKeywords: string[];
    suggestedPrimaryKeywords?: string[];
    issues: SeoIssue[];
    proposed: SeoProposedChanges;
}

export interface ReachTips {
    hookStrength: {
        score: number;
        feedback: string;
    };
    idealLength: string;
    lineBreakSuggestion: string;
    hashtags: string[];
}

export interface Quote {
  text: string;
  author: string;
  useLogo?: boolean;
  accentColor?: string; // Stored at time of creation for export consistency
  logoUrl?: string;     // Stored at time of creation
}

export interface Draft {
  id: string;
  createdAt: number;
  updatedAt: number;

  // Setup
  platform?: Platform;
  format?: Format;
  voiceSamples?: string;
  knowledgeUrl?: string;
  knowledgeFacts?: string;
  useVoiceProfile?: boolean;
  useKnowledgeIndex?: boolean;
  language?: string;
  industry?: string;
  brandTone?: string;
  companyName?: string;

  // Ideas
  ideaTopic?: string;
  generatedIdeas?: Idea[];
  
  // Title & Hook (previously Draft)
  title?: string;
  hook?: string;
  wordCountTarget?: number;
  anecdote?: string;
  outline?: string[];
  isOutlineConfirmed?: boolean;
  html?: string;
  markdown?: string;
  
  // Voice & Edit
  voiceResult?: VoiceResult;

  // CTA
  cta?: Cta;

  // Assets
  assets?: Asset[];
  
  // SEO
  seo?: SEO;
  
  // Quote
  quote?: Quote;
  generatedQuotes?: { text: string; author: string; }[];
  
  // Analytics
  analytics?: {
    views: number;
    shares: number;
  };
}