/**
 * @file This service acts as the primary interface between the application UI and a backend AI service.
 * All functions now call a backend endpoint which is expected to be a Supabase Edge Function.
 */
import { Draft, Idea, VoiceResult, AssetRatio, SEO, Cta, SeoReport, ReachTips } from "../types";

const API_BASE = '/functions/v1'; // The base path for all Supabase functions.
const PROXY_ENDPOINT = 'openai-proxy'; // The name of the Edge Function.

/**
 * A generic helper for making POST requests to the backend API and parsing the JSON response.
 * @param path - The API path relative to /api/.
 * @param data - The data payload to be sent in the request body.
 * @returns The JSON response from the backend.
 */
async function postToApi<T>(path: string, data: any): Promise<T> {
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    try {
        const apiUrl = `${API_BASE}/${path}`;
        console.log(`[API Request START] ID: ${requestId}, Method: POST, Path: ${apiUrl}`);

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            console.log(`[API Request SUCCESS] ID: ${requestId}, Status: ${response.status}`);
            return await response.json();
        }

        // --- NEW, MORE ROBUST ERROR HANDLING FOR SUPABASE ---
        if (response.status === 404) {
            const configError = new Error(
                "API Not Found (404). Your Supabase Edge Function may not be deployed or is named incorrectly.\n\n" +
                "ACTION REQUIRED: Please check the following:\n\n" +
                "1. **Function Name:** Ensure your Edge Function is named exactly 'openai-proxy'.\n" +
                "2. **Deployment:** Verify that you have successfully deployed the function using the Supabase CLI: `supabase functions deploy openai-proxy`.\n" +
                "3. **Supabase Logs:** Go to your Supabase project dashboard, navigate to the 'Edge Functions' section, and check the logs for the 'openai-proxy' function for any errors."
            );
            configError.name = 'ConfigurationError';
            throw configError;
        }

        // For all other errors (500, 400, 403, etc.), try to get a meaningful message.
        const errorBody = await response.text();
        console.error(`[API Request FAILED] ID: ${requestId}, Status: ${response.status}, Body: ${errorBody.substring(0, 500)}`);
        
        let detailedMessage = `API request failed with status ${response.status} ${response.statusText}.`;
        
        try {
            const errorJson = JSON.parse(errorBody);
            if (errorJson.message) {
                detailedMessage += `\nBackend Message: ${errorJson.message}`;
            } else {
                detailedMessage += `\nBackend Response: ${errorBody}`;
            }
        } catch (e) {
            detailedMessage += `\nResponse: ${errorBody.substring(0, 500)}`; // Truncate long HTML errors
        }
        
        throw new Error(detailedMessage);

    } catch (error) {
        console.error(`[API Request CRITICAL] ID: ${requestId}, Critical error in postToApi for path "${path}":`, error);
        // Re-throw the original, more detailed error to be caught by the UI component
        throw error;
    }
}


export async function generateIdeas(draft: Draft): Promise<Idea[]> {
    const data = await postToApi<{ ideas: Idea[] }>(PROXY_ENDPOINT, { task: 'generateIdeas', payload: { draft } });
    return data.ideas || [];
}

export async function generateOutline(draft: Draft): Promise<string[]> {
    const data = await postToApi<{ outline: string[] }>(PROXY_ENDPOINT, { task: 'generateOutline', payload: { draft } });
    return data.outline || [];
}

export async function generateFullDraft(draft: Draft, plan: 'FREE' | 'PRO' | 'STUDIO'): Promise<{ html: string; markdown: string; seo: SEO; }> {
    return postToApi<{ html: string; markdown: string; seo: SEO }>(PROXY_ENDPOINT, { task: 'generateFullDraft', payload: { draft, plan } });
}

export async function analyzeTone(markdown: string, voiceSample: string): Promise<VoiceResult> {
    return postToApi<VoiceResult>(PROXY_ENDPOINT, { task: 'analyzeTone', payload: { markdown, voiceSample } });
}

export async function generateHeroImage(prompt: string, aspectRatio: AssetRatio): Promise<{ base64: string }> {
    // Assumes the backend returns a base64 encoded image string.
    return postToApi<{ base64: string }>(PROXY_ENDPOINT, { task: 'generateHeroImage', payload: { prompt, aspectRatio } });
}

export async function generateVideo(prompt: string): Promise<string> {
    // Assumes the backend handles the potentially long-running video generation,
    // stores the result, and returns a URL from which the video can be fetched.
    const { videoUrl } = await postToApi<{ videoUrl: string }>(PROXY_ENDPOINT, { task: 'generateVideo', payload: { prompt } });
    if (!videoUrl) {
        throw new Error('Video generation failed: The backend did not provide a valid video URL.');
    }

    // Fetch the video from the URL provided by our backend
    const response = await fetch(videoUrl);
    if (!response.ok) {
        throw new Error(`Failed to download video from the provided URL: ${response.statusText}`);
    }
    const blob = await response.blob();
    return URL.createObjectURL(blob);
}

export async function generateAltTextForAsset(imagePrompt: string, articleTitle: string): Promise<string[]> {
    const data = await postToApi<{ alt_texts: string[] }>(PROXY_ENDPOINT, { task: 'generateAltTextForAsset', payload: { imagePrompt, articleTitle } });
    return data.alt_texts || [];
}

export async function generateAssetPrompt(content: string): Promise<string> {
    const data = await postToApi<{ prompt: string }>(PROXY_ENDPOINT, { task: 'generateAssetPrompt', payload: { content } });
    return data.prompt;
}

export async function generateCtaSuggestions(draft: Draft): Promise<Omit<Cta, 'enabled'>[]> {
    const data = await postToApi<{ ctas: Omit<Cta, 'enabled'>[] }>(PROXY_ENDPOINT, { task: 'generateCtaSuggestions', payload: { draft } });
    return data.ctas || [];
}

export async function generateKeywordSuggestions(draft: Draft): Promise<string[]> {
    const data = await postToApi<{ keywords: string[] }>(PROXY_ENDPOINT, { task: 'generateKeywordSuggestions', payload: { draft } });
    return data.keywords || [];
}

export async function analyzeSeo(draft: Draft, primaryKeyword?: string): Promise<SeoReport> {
    return postToApi<SeoReport>(PROXY_ENDPOINT, { task: 'analyzeSeo', payload: { draft, primaryKeyword } });
}

export async function generateReachTips(draft: Draft): Promise<ReachTips> {
    return postToApi<ReachTips>(PROXY_ENDPOINT, { task: 'generateReachTips', payload: { draft } });
}

export async function generateVoicePreview(voiceSample: string): Promise<string> {
    const data = await postToApi<{ preview: string }>(PROXY_ENDPOINT, { task: 'generateVoicePreview', payload: { voiceSample } });
    return data.preview;
}

export async function generateQuoteOptions(draft: Draft): Promise<{ text: string; author: string; }[]> {
    const data = await postToApi<{ quotes: { text: string; author: string; }[] }>(PROXY_ENDPOINT, { task: 'generateQuoteOptions', payload: { draft } });
    return data.quotes || [];
}