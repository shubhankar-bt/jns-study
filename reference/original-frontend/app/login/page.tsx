'use client';

import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Logo } from '@/components/site-shell';

export default function LoginPage() { const [showPassword, setShowPassword] = useState(false); const [submitted, setSubmitted] = useState(false); const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSubmitted(true); }; return <main className="auth-page"><div className="auth-card"><Logo /><h1>Welcome back</h1><p>Sign in to continue to your JNS STUDY account.</p><form className="form-grid" onSubmit={submit}><div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" placeholder="you@example.com" required /></div><div className="field"><label htmlFor="password">Password</label><div className="password-field"><input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div><div className="form-row"><span /><Link href="/forgot-password">Forgot password?</Link></div>{submitted && <div className="form-message success">Welcome back. Your account is ready to connect.</div>}<button className="button" type="submit">Sign in</button></form><p className="auth-switch">Don’t have an account? <Link href="/signup">Create one</Link></p></div></main>; }
