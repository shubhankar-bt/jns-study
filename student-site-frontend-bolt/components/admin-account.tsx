
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import {
  ChevronDown,
  Globe,
  LogOut,
  User,
  Loader2,
} from 'lucide-react';

import { useAuth } from '@/contexts/auth-context';

type AdminAccountProps = {
  variant?: 'sidebar' | 'topbar';
};

/**
 * Reusable administrator account control.
 *
 * Supports both the expanded sidebar account section
 * and the compact topbar avatar.
 *
 * Authentication state and logout are managed
 * exclusively by the central AuthContext.
 */
export function AdminAccount({
  variant = 'sidebar',
}: AdminAccountProps) {
  const router = useRouter();

  const {
    user,
    isAdmin,
    logout,
    isAuthActionInProgress,
  } = useAuth();

  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const logoutPending = useRef(false);

  const panelId = useId();

  /**
   * Close the account panel when the user clicks
   * outside it or presses Escape.
   *
   * Escape also restores keyboard focus to
   * the account trigger.
   */
  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (
      event: PointerEvent,
    ) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();

        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener(
      'pointerdown',
      handleOutsideClick,
    );

    document.addEventListener(
      'keydown',
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick,
      );

      document.removeEventListener(
        'keydown',
        handleEscape,
      );
    };
  }, [open]);

  /**
   * Move keyboard focus to the first available
   * account action whenever the dropdown opens.
   *
   * Native Tab and Shift+Tab navigation are preserved.
   */
  useEffect(() => {
    if (!open) return;

    const firstAction =
      panelRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled])',
      );

    firstAction?.focus();
  }, [open]);

  /**
   * Revoke the backend session through AuthContext.
   *
   * BroadcastChannel synchronisation and session
   * lifecycle management are handled by the provider.
   *
   * Redirect only after successful logout.
   */
  const handleLogout = async () => {
    if (
      logoutPending.current ||
      isAuthActionInProgress
    ) {
      return;
    }

    logoutPending.current = true;
    setLogoutError('');

    try {
      await logout();

      setOpen(false);

      router.replace('/login');
      router.refresh();
    } catch {
      setLogoutError(
        'Unable to sign out. Please try again.',
      );
    } finally {
      logoutPending.current = false;
    }
  };

  /**
   * Never display administrator account controls
   * without a verified administrator session.
   */
  if (!user || !isAdmin) {
    return null;
  }

  /**
   * Derive administrator identity from the
   * authenticated backend user profile.
   */
  const firstName = user.firstName?.trim() || '';
  const lastName = user.lastName?.trim() || '';

  const displayName =
    `${firstName} ${lastName}`.trim() ||
    'Administrator';

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`
      .toUpperCase() || 'A';

  const roleLabel =
    user.role === 'ROLE_ADMIN'
      ? 'Administrator'
      : user.role.replace(/^ROLE_/, '');

  const isSidebar = variant === 'sidebar';

  return (
    <div
      ref={containerRef}
      className={`admin-account admin-account--${variant}`}
      onBlur={(event) => {
        /**
         * Close the dropdown when keyboard focus
         * moves outside the account component.
         */
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          setOpen(false);
        }
      }}
    >
      {/* Account trigger */}
      <button
        ref={triggerRef}
        type="button"
        className="admin-account-trigger"
        aria-label={`Account options for ${displayName}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        disabled={isAuthActionInProgress}
        onClick={() => {
          setLogoutError('');
          setOpen((previous) => !previous);
        }}
      >
        <span
          className="admin-avatar"
          aria-hidden="true"
        >
          {initials}
        </span>

        {/* Expanded identity for sidebar variant */}
        {isSidebar && (
          <>
            <span className="admin-account-identity">
              <strong>{displayName}</strong>
              <small>{roleLabel}</small>
            </span>

            <ChevronDown
              size={16}
              className={`admin-account-chevron ${
                open ? 'is-open' : ''
              }`}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {/* Account dropdown panel */}
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          className="admin-account-panel"
        >
          {/* Authenticated administrator details */}
          <div className="admin-account-heading">
            <strong>{displayName}</strong>

            <span>{user.email}</span>

            <span>{roleLabel}</span>
          </div>

          <div
            className="admin-account-divider"
            aria-hidden="true"
          />

          {/* Navigate to personal profile */}
          <Link
            href="/profile"
            className="admin-account-action"
            onClick={() => setOpen(false)}
          >
            <User
              size={16}
              aria-hidden="true"
            />

            My profile
          </Link>

          {/* Navigate to public website */}
          <Link
            href="/"
            className="admin-account-action"
            onClick={() => setOpen(false)}
          >
            <Globe
              size={16}
              aria-hidden="true"
            />

            View website
          </Link>

          <div
            className="admin-account-divider"
            aria-hidden="true"
          />

          {/* Secure session logout */}
          <button
            type="button"
            className="admin-account-action admin-account-logout"
            onClick={handleLogout}
            disabled={isAuthActionInProgress}
            aria-busy={isAuthActionInProgress}
          >
            {isAuthActionInProgress ? (
              <Loader2
                size={16}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LogOut
                size={16}
                aria-hidden="true"
              />
            )}

            {isAuthActionInProgress
              ? 'Signing out...'
              : 'Sign out'}
          </button>

          {/* Recoverable logout error */}
          {logoutError && (
            <p
              className="admin-account-error"
              role="alert"
            >
              {logoutError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
