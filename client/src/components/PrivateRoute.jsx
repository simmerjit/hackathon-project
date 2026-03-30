import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react';

const PrivateRoute = ({ children }) => {
  const isDemo = !import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  if (isDemo) return <>{children}</>;

  return (
    <>
      <SignedIn>
        {children}
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
};

export default PrivateRoute;
