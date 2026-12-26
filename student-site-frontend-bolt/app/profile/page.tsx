'use client';

import { AccountSecurity } from '@/components/account-security';
import { ProfileEditor } from '@/components/profile-editor';
import { useEffect, useState } from 'react';
import { loginHref } from '@/lib/return-to';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock3, FileText, UserRound } from 'lucide-react';
import { PageIntro } from '@/components/site-shell';
import { useAuth } from '@/contexts/auth-context';
import type { UserProfile } from '@/lib/api';

/** Formats the account creation date for display. */
function formatJoinedDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    month: 'long', year: 'numeric',
  });
}

/** Builds the profile avatar initials. */
function getInitials(user: UserProfile): string {
  return `${user.firstName?.charAt(0) ?? ''}${user.lastName?.charAt(0) ?? ''}`.toUpperCase() || 'U';
}

/** Protected profile view. AuthProvider owns session verification and user data. */
export default function ProfilePage() {
  const router = useRouter();
  const { user, status, error, reloadUser, isAuthActionInProgress } = useAuth();
  const [retrying, setRetrying] = useState(false);

  // Redirect only after the provider confirms the session is unauthenticated.
  useEffect(() => {
    if (status === 'unauthenticated' && !isAuthActionInProgress) {
      router.replace(loginHref(window.location.pathname + window.location.search));
    }
  }, [status, isAuthActionInProgress, router]);

  // Retry through the shared provider, without reloading the browser.
  const retry = async () => {
    setRetrying(true);
    try { await reloadUser(); } finally { setRetrying(false); }
  };

  if (status === 'loading' || retrying || isAuthActionInProgress) {
    return <main className="container"><PageIntro eyebrow="Your account" title="Loading your profile..." description="Please wait while we verify your session." /></main>;
  }

  if (status === 'unauthenticated') {
    return <main className="container"><PageIntro eyebrow="Your account" title="Redirecting to sign in..." description="Please sign in to access your personal learning space." /></main>;
  }

  // Never display cached personal information when verification has failed.
  if (status !== 'authenticated' || !user) {
    const message = error?.status === 0
      ? 'Unable to connect to the server. Please check your connection and try again.'
      : error?.status === 403
        ? 'You do not have permission to access this page.'
        : 'Your profile information could not be retrieved. Please try again later.';
    return (
      <main className="container">
        <PageIntro eyebrow="Your account" title="Unable to load your profile" description={message} />
        <div className="profile-card">
          <button type="button" className="button button-small" onClick={() => void retry()} disabled={retrying}>Try again</button>
        </div>
      </main>
    );
  }

  // Render the existing profile layout using verified shared user data.
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  return (
    <main className="container">
      <PageIntro
        eyebrow="Your account"
        title="My Profile"
        description="Manage your personal information and account details."
      />
      <div className="profile-grid account-profile-grid">
        <section className="profile-card">
          <h3>Personal information</h3>
          <div className="profile-person">
            <div className="profile-avatar">
              {getInitials(user)}
            </div>
            <div>
              <strong>{fullName || 'Student'}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <ProfileEditor key={user.id} user={user} onSaved={reloadUser}/>
          <div className={user.isEmailVerified?"verification":"verification pending"}>
            {user.isEmailVerified ? (
              <>
                <CheckCircle2 size={16} />
                Email verified
              </>
            ) : (
              <>
                <UserRound size={16} />
                Email not verified
              </>
            )}
          </div>
        </section>
        <section className="profile-card">
          <h3>Account</h3>
          <div className="metric-row">
            <span>Account type</span>
            <strong>{user.role === 'ROLE_ADMIN' ? 'Administrator' : 'Student'}</strong>
          </div>
          <div className="metric-row">
            <span>Joined</span>
            <strong>
              {formatJoinedDate(user.createdAt)}
            </strong>
          </div>
          <div className="metric-row">
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>
        </section>
        <AccountSecurity/>
      </div>
    </main>
  );
}
