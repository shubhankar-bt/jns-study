
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { Logo } from '@/components/site-shell';
import { useAuth } from '@/contexts/auth-context';
import { safeReturnTo } from '@/lib/return-to';
import { notify } from '@/lib/notifications';
import { AlertCircle } from 'lucide-react';
import { ApiError } from '@/lib/api';

/**
 * Converts authentication failures into user-friendly messages.
 *
 * Technical backend details are not displayed directly to users.
 */
function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 0:
        return 'Unable to connect to the server. Please try again.';

      case 400:
        return 'Please enter a valid email address and password.';

      case 401:
        return 'Invalid email or password.';

      case 403:
        return 'Invalid email or password.';

      case 409:
        return 'Another authentication operation is in progress. Please wait.';

      case 429:
        return 'Too many login attempts. Please try again later.';

      default:
        if (error.status >= 500) {
          return 'The server is temporarily unavailable. Please try again later.';
        }
    }
  }

  return 'Unable to sign in. Please try again.';
}

/**
 * Login page for JNS STUDY BANGLA.
 *
 * Authentication is managed by the centralised AuthContext.
 * Access and refresh tokens are handled through HttpOnly cookies
 * issued by the backend.
 *
 * Responsibilities:
 * - Collect and validate user credentials.
 * - Prevent duplicate form submissions.
 * - Manage password visibility.
 * - Display authentication feedback.
 * - Redirect authenticated users to their profile.
 */
export default function LoginPage() {
  const router = useRouter();

  const {
    login,
    isAdmin,
    isAuthenticated,
    isLoading,
    isAuthActionInProgress,
  } = useAuth();

  // Form state.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Submission and feedback state.
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Synchronous guard against repeated submissions.
  const submissionInProgress = useRef(false);

  const isBusy =
    isLoading ||
    isSubmitting ||
    isAuthActionInProgress ||
    isRedirecting ||
    isAuthenticated;

  /**
   * Prevents authenticated users from accessing the login form.
   *
   * Also handles navigation after a successful login.
   * replace() prevents the login page from becoming an unnecessary
   * entry in the browser's navigation history.
   */
  useEffect(() => {
    if (isAuthenticated) {
      router.replace(safeReturnTo(new URLSearchParams(window.location.search).get('returnTo'), isAdmin));
    }
  }, [isAuthenticated, isAdmin, router]);

  /**
   * Handles login form submission through AuthContext.
   *
   * AuthContext authenticates the credentials, retrieves the
   * current user profile and updates the shared session state.
   */
  const submit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (submissionInProgress.current || isBusy) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    const normalizedEmail = email.trim();

    // Never trim or modify the user's password.
    if (new TextEncoder().encode(password).length > 72) {
      setErrorMessage("Invalid email or password."); return;
    }
    if (!normalizedEmail || !password) {
      setErrorMessage(
        'Please enter your email address and password.',
      );

      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      await login({
        email: normalizedEmail,
        password,
      });

      // Remove the password from local component state.
      setPassword('');
      setShowPassword(false);

      notify.success('Signed in successfully');

      setIsRedirecting(true);

      // Navigation is handled by the authentication effect.
    } catch (error) {
      setErrorMessage(getLoginErrorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  /**
   * Returns the appropriate button label for the current
   * authentication and submission state.
   */
  const getSubmitButtonLabel = (): string => {
    if (isRedirecting || isAuthenticated) {
      return 'Redirecting...';
    }

    if (isSubmitting) {
      return 'Signing in...';
    }

    if (isLoading) {
      return 'Checking session...';
    }

    if (isAuthActionInProgress) {
      return 'Please wait...';
    }

    return 'Sign in';
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Logo />

        <h1>Welcome back</h1>

        <p>
          Sign in to continue to your JNS STUDY BANGLA account.
        </p>

        <form
          className="form-grid"
          onSubmit={submit}
          aria-busy={isBusy}
        >
          {/* Email address */}
          <div className="field">
            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              disabled={isBusy}
            />
          </div>

          {/* Password with visibility control */}
          <div className="field">
            <label htmlFor="password">
              Password
            </label>

            <div className="password-field">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                maxLength={72}
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                disabled={isBusy}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                aria-pressed={showPassword}
                disabled={isBusy}
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </div>

          {/* Password recovery navigation */}
          <div className="form-row">
            <span />

            <Link href="/forgot-password">
              Forgot password?
            </Link>
          </div>

          {/* Authentication failure feedback */}
          {errorMessage && (
            <div
              className="form-message error"
              role="alert"
            >
              <AlertCircle size={20} aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Successful authentication feedback */}
          {successMessage && (
            <div
              className="form-message success"
              role="status"
              aria-live="polite"
            >
              {successMessage}
            </div>
          )}

          {/* Login submission */}
          <button
            className="button"
            type="submit"
            disabled={isBusy}
          >
            {getSubmitButtonLabel()}
          </button>
        </form>

        {/* Registration navigation */}
        <p className="auth-switch">
          Don’t have an account?{' '}
          <Link href="/signup">
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}
