import { Format, Platform } from './types';

export const PLATFORMS: { value: Platform; label: string }[] = [
    { value: 'blog', label: 'Blog (Personal or Business Website)' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'medium', label: 'Medium' },
    { value: 'substack', label: 'Substack / Email Newsletter' },
    { value: 'social-post', label: 'Social Post (Facebook or Instagram)' },
];

export const FORMATS: { value: Format; label: string }[] = [
    { value: 'how-to', label: 'How-To / Tutorial' },
    { value: 'personal-story', label: 'Personal Story' },
    { value: 'opinion', label: 'Opinion / Thought Leadership' },
    { value: 'listicle', label: 'Listicle' },
    { value: 'case-study', label: 'Case Study' },
    { value: 'product-review', label: 'Product Review' },
    { value: 'announcement', label: 'Announcement / News Update' },
    { value: 'newsletter', label: 'Email Newsletter' },
    { value: 'seo-landing-page', label: 'SEO Landing Page' },
];

export const LANGUAGES: { value: string; label: string }[] = [
    { value: 'English', label: 'English' },
    { value: 'Spanish', label: 'Spanish' },
    { value: 'French', label: 'French' },
    { value: 'German', label: 'German' },
    { value: 'Mandarin Chinese', label: 'Mandarin Chinese' },
    { value: 'Japanese', label: 'Japanese' },
    { value: 'Portuguese', label: 'Portuguese' },
];

export const DRAFT_LOADING_MESSAGES: string[] = [
    "Brewing a double espresso for my inner author…",
    "Searching the cosmos for clever metaphors…",
    "Untangling a plot twist in the multiverse…",
    "Sharpening my quill on a moonbeam…",
    "Summoning blog spirits from the cloud…",
    "Translating unicorn thoughts into English…",
    "Polishing your sentences until they sparkle…",
    "Bargaining with the algorithm gods…",
    "Downloading inspiration from the stars…",
    "Casting a spell for viral headlines…",
    "Waking up the muses… they're not morning people.",
    "Finding the perfect adjective… it's probably 'ineffable'.",
    "Re-calibrating the story-o-meter…",
    "Consulting ancient texts for a better hook…",
    "Juggling paragraphs and semicolons…",
    "Ensuring subheadings are sufficiently sassy…",
    "Asking the AI if this is its best work. It said yes.",
];

export const IMAGE_LOADING_MESSAGES: string[] = [
    "Blending pixels with stardust…",
    "Teaching the AI about 'the rule of thirds'…",
    "Painting with light and pure imagination…",
    "Finding the perfect color palette in a nebula…",
    "Asking a friendly ghost for art direction…",
    "Developing a photograph in a bottle of moonlight…",
    "Adding a touch of magic… and maybe a cat.",
    "Making sure all the pixels are facing the right way…",
    "Rendering a masterpiece… please hold.",
    "Converting caffeine into a visual concept…",
];

export const PROMPT_LOADING_MESSAGES: string[] = [
    "Reading your draft for inspiration...",
    "Distilling your article into a single vision...",
    "Consulting the muse of visual arts...",
    "Crafting the perfect words for the AI artist...",
    "Translating your prose into a picture prompt...",
    "Finding the artistic soul of your article...",
];

export const SEO_LOADING_MESSAGES: string[] = [
    "Decoding Google's secret handshake…",
    "Checking for keywords in all the right places…",
    "Making sure your meta-description is magnetic…",
    "Building a ladder to the top of the search results…",
    "Optimizing for clicks, reads, and human joy…",
    "Consulting the oracle of algorithm updates…",
    "Finding backlinks in a haystack…",
    "Sprinkling a little SEO magic…",
    "Asking the spiders to please crawl responsibly…",
];

export const VIDEO_LOADING_MESSAGES: string[] = [
    "Directing the digital actors...",
    "Rendering the first few frames...",
    "Syncing audio and video...",
    "This can take a few minutes, time for a coffee break!",
    "The AI is storyboarding your scene...",
    "Applying cinematic color grading...",
    "Exporting your video masterpiece...",
];