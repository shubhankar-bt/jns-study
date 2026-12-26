'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Logo } from '@/components/site-shell';

export default function ForgotPasswordPage() { const [submitted, setSubmitted] = useState(false); const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSubmitted(true); }; return <main className="auth-page"><div className="auth-card"><Logo /><h1>Reset your password</h1><p>Enter your email and we’ll send instructions if an account exists.</p>{submitted ? <div className="success-panel"><div className="form-message success">If an account exists with this email, you’ll receive password reset instructions.</div><Link className="button" href="/login">Return to sign in</Link></div> : <form className="form-grid" onSubmit={submit}><div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" placeholder="you@example.com" required /></div><button className="button" type="submit">Send reset link</button><p className="auth-switch"><Link href="/login">Back to sign in</Link></p></form>}</div></main>; }
