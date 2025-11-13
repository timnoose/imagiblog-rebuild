import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User } from '../types';
import { createClient, SupabaseClient, Session } from '@supabase/supabase-js';

// --- Supabase Client Initialization ---

// This will be a module-level variable to hold the client or null.
let supabaseInstance: SupabaseClient | null = null;
// This will hold the initialization error message.
let initializationError: string | null = null;

try {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Supabase URL and Anon Key are required environment variables.");
  }
  supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (e) {
  initializationError = e instanceof Error ? e.message : 'An unknown error occurred during Supabase initialization.';
  console.error("Supabase initialization failed:", initializationError);
}

// Due to project constraints, the Supabase client is initialized here.
// In a larger application, this would typically be in its own module (e.g., 'services/supabaseClient.ts').
export const supabase: SupabaseClient = supabaseInstance!;


interface AuthContextType {
  currentUser: User | null;
  logout: () => void;
  isInitialized: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // If initialization failed at the module level, render an error screen and stop.
  // This prevents children from rendering and trying to use a null/uninitialized supabase client.
  if (initializationError) {
    return (
      <div className="flex h-screen items-center justify-center p-8 bg-midnight-950 font-sans">
        <div className="ib-card p-8 max-w-3xl text-left">
            <h1 className="text-2xl font-bold font-heading text-red-400">Backend Configuration Needed</h1>
            <p className="mt-4 text-ink-100">
                This application requires a connection to a Supabase project to function, but the necessary credentials were not found.
            </p>

            <div className="mt-6 text-ink-100 space-y-4">
                <h2 className="text-lg font-semibold text-white">How to fix this:</h2>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>
                        <strong>Download the code:</strong> If you haven't already, download the project code to your local computer. Environment variables are set locally, not in this web editor.
                    </li>
                    <li>
                        <strong>Create a <code className="bg-midnight-950 p-1 rounded">.env</code> file:</strong> In the main (root) folder of the project on your computer, create a new file named exactly <code className="bg-midnight-950 p-1 rounded">.env</code>.
                    </li>
                    <li>
                        <strong>Add your Supabase keys:</strong> Open the <code className="bg-midnight-950 p-1 rounded">.env</code> file and add your Project URL and Anon Key from your Supabase project's API settings.
                    </li>
                </ol>
            </div>

            <p className="mt-4 text-sm text-ink-300">Your <code className="bg-midnight-950 p-1 rounded">.env</code> file should look exactly like this, but with your actual keys:</p>
            <pre className="mt-2 p-4 bg-midnight-1000 text-left text-green-300 rounded-lg text-sm whitespace-pre-wrap">
                {`SUPABASE_URL=https://your-project-url.supabase.co
SUPABASE_ANON_KEY=your-long-public-anon-key`}
            </pre>
            
            <p className="mt-4 text-sm text-ink-300">After creating the file and adding your keys, you must <strong className="text-white">restart your development server</strong> for the changes to apply.</p>

            <div className="mt-6 border-t border-[var(--ib-card-border)] pt-4">
                <p className="text-xs text-ink-500"><strong>Original Error:</strong> {initializationError}</p>
            </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    // At this point, supabaseInstance is guaranteed to be non-null.
    const { data: { subscription } } = supabaseInstance!.auth.onAuthStateChange((_event, session: Session | null) => {
      const supabaseUser = session?.user;
      if (supabaseUser) {
        // User is signed in.
        setCurrentUser({
          id: supabaseUser.id,
          email: supabaseUser.email || null,
        });
      } else {
        // User is signed out.
        setCurrentUser(null);
      }
      setIsInitialized(true);
    });

    // Cleanup subscription on unmount
    return () => subscription.unsubscribe();
  }, []);

  const logout = useCallback(async () => {
    try {
      await supabaseInstance!.auth.signOut();
      // The onAuthStateChange listener will handle setting currentUser to null
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  }, []);

  const value = {
    currentUser,
    logout,
    isInitialized,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};