import React from 'react';

export const ClerkProvider = ({ children }) => <>{children}</>;
export const SignedIn = ({ children }) => <>{children}</>;
export const SignedOut = ({ children }) => null;
export const useAuth = () => ({ isLoaded: true, isSignedIn: true, getToken: () => Promise.resolve("mock_token") });
export const useUser = () => ({ isLoaded: true, isSignedIn: true, user: { firstName: 'Scholar' } });
export const UserButton = () => <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center text-gold text-xs">S</div>;
export const SignInButton = ({ children }) => <>{children}</>;
export const RedirectToSignIn = () => <div>Redirecting to sign in (Mock)</div>;
