

import React, { useState } from 'react';
import { supabase } from '../contexts/AuthContext';
import Button from './common/Button';
import Logo from './common/Logo';
import Spinner from './common/Spinner';

interface AuthPageProps {
  onBackToLanding: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onBackToLanding }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });
      if (error) throw error;
      // On success, AuthContext listener handles the rest.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred during Google Sign-In.');
      setIsLoading(false);
    }
  };
  
  const handleEmailLinkSignIn = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError(null);
      
      try {
          const { error } = await supabase.auth.signInWithOtp({
              email,
              options: {
                  // URL to redirect to after sign in.
                  emailRedirectTo: window.location.href,
              }
          });
          if (error) throw error;
          setEmailSent(true);
      } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to send sign-in link.');
      } finally {
          setIsLoading(false);
      }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center"><Spinner text="Authenticating..." /></div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-midnight-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Logo />
        </div>
        <div className="ib-card p-8">
          {emailSent ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-4">Check your email</h2>
              <p className="text-ink-300">A sign-in link has been sent to <span className="font-semibold text-white">{email}</span>. Click the link to complete your login.</p>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white text-center mb-6">
                Sign In or Sign Up
              </h2>
              <div className="space-y-4">
                <Button onClick={handleGoogleSignIn} variant="outline" className="w-full">
                  Sign in with Google
                </Button>
                
                <div className="relative flex py-5 items-center">
                  <div className="flex-grow border-t border-[var(--ib-card-border)]"></div>
                  <span className="flex-shrink mx-4 text-ink-300 text-sm">Or with email</span>
                  <div className="flex-grow border-t border-[var(--ib-card-border)]"></div>
                </div>

                <form onSubmit={handleEmailLinkSignIn} className="space-y-4">
                   <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-white mb-1">Email</label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg bg-midnight-950 text-ink-100"
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Send Sign-In Link
                  </Button>
                </form>
              </div>
            </>
          )}

          {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}
        </div>
         <div className="text-center mt-6">
            <button onClick={onBackToLanding} className="text-sm text-ink-300 hover:text-white">&larr; Back to Home</button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;