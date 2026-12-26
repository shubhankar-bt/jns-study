
'use client';

import Link from 'next/link';
import { loginHref } from '@/lib/return-to';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import {
  Loader2,
  ShieldAlert,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '@/contexts/auth-context';

/**
 * Centralised authentication and authorization guard
 * for all routes under /admin.
 *
 * This layout does not render the admin sidebar or
 * dashboard shell. Existing admin pages continue
 * to manage their presentation through AdminLayout.
 *
 * Backend authorization remains authoritative.
 */
export default function AdminRouteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const {
    status,
    isAdmin,
    error,
    reloadUser,
    isAuthActionInProgress,
  } = useAuth();

  /**
   * Redirect unauthenticated visitors to Login.
   * Replace prevents the protected route from
   * remaining as the previous history entry.
   */
  useEffect(() => {
    if (
      status === 'unauthenticated' &&
      !isAuthActionInProgress
    ) {
      router.replace(loginHref(window.location.pathname + window.location.search));
    }
  }, [status, isAuthActionInProgress, router]);

  /**
   * Do not render protected content while session
   * verification or an authentication action is pending.
   */
  if (
    status === 'loading' ||
    isAuthActionInProgress ||
    status === 'unauthenticated'
  ) {
    return (
      <div
        className="auth-page"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="auth-card text-center">
          <Loader2
            size={32}
            className="mx-auto mb-4 animate-spin"
            aria-hidden="true"
          />

          <h1>
            {status === 'unauthenticated'
              ? 'Redirecting to sign in'
              : 'Verifying your session'}
          </h1>

          <p>Please wait a moment.</p>
        </div>
      </div>
    );
  }

  /**
   * A connectivity or server failure must not be
   * treated as successful authorization.
   */
  if (status === 'error') {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">
          <AlertCircle
            size={36}
            className="mx-auto mb-4 text-amber-500"
            aria-hidden="true"
          />

          <h1>Unable to verify your session</h1>

          <p role="alert">
            {error?.status === 0
              ? 'Unable to connect to the server. Please check your connection.'
              : 'We could not verify your administrative access. Please try again.'}
          </p>

          <button
            type="button"
            className="btn btn-primary mt-6"
            onClick={() => void reloadUser()}
          >
            Try again
          </button>

          <Link
            href="/"
            className="mt-4 block text-sm underline"
          >
            Return to homepage
          </Link>
        </div>
      </div>
    );
  }

  /**
   * Fail closed: only an authenticated administrator
   * may render the protected admin route content.
   */
  if (status !== 'authenticated' || !isAdmin) {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">
          <ShieldAlert
            size={40}
            className="mx-auto mb-4 text-red-500"
            aria-hidden="true"
          />

          <h1>Access denied</h1>

          <p>
            You do not have permission to access
            the administration workspace.
          </p>

          <Link
            href="/profile"
            className="btn btn-primary mt-6"
          >
            Return to profile
          </Link>

          <Link
            href="/"
            className="mt-4 block text-sm underline"
          >
            Return to homepage
          </Link>
        </div>
      </div>
    );
  }

  /**
   * Authentication and administrator role verified.
   * Preserve the existing admin page and Bolt UI.
   */
  return <>{children}</>;
}
