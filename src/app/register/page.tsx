'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Registration failed'); return; }
      router.push('/dashboard');
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-white">
      <div className="hidden lg:flex lg:w-1/2 otpdepot-gradient relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 nigeria-pattern opacity-[0.07]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-white/[0.03] rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

        <div className="relative z-10 max-w-md text-center">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-8 border border-white/20 shadow-2xl">
            <svg viewBox="0 0 24 24" className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>

          <h2 className="text-3xl font-bold text-white mb-3">Join OTPDepot</h2>
          <p className="text-white/60 text-lg">Start receiving verifications in minutes.</p>

          <div className="mt-14 space-y-5 text-left max-w-xs mx-auto">
            {[
              { icon: '🇳🇬', text: 'No foreign card required' },
              { icon: '⚡', text: 'Real-time OTP delivery' },
              { icon: '🔄', text: 'Auto failover & refund guarantee' },
              { icon: '🎧', text: 'Nigeria-based support' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3.5 text-white/70">
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>

          <div className="mt-14 glass rounded-2xl p-5 inline-block">
            <div className="text-white/60 text-xs font-medium mb-1">Trusted by</div>
            <div className="text-white font-bold text-3xl">2,400+</div>
            <div className="text-white/40 text-[10px]">Nigerian users and growing</div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-surface">
        <div className="w-full max-w-sm">
          <div className="text-center mb-10">
            <Link href="/" className="inline-flex items-center gap-3 mb-8 group">
              <div className="otpdepot-gradient rounded-xl w-10 h-10 flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-foreground leading-tight">OTPDepot</span>
                <span className="text-[9px] text-primary font-semibold tracking-[0.2em] uppercase leading-tight">Nigeria</span>
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Create account</h1>
            <p className="text-muted text-sm mt-1">Start receiving SMS verifications instantly</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white border border-border/60 rounded-2xl p-8 space-y-5 shadow-sm">
            {error && (
              <div className="bg-error/[0.04] border border-error/[0.12] text-error text-sm rounded-xl px-4 py-3 flex items-center gap-2.5">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                Full name
              </label>
              <input id="name" type="text" value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-white"
                placeholder="John Doe" required />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Email address
              </label>
              <input id="email" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-white"
                placeholder="you@example.com" required />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <input id="password" type="password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-white"
                placeholder="At least 8 characters" minLength={8} required />
            </div>

            <button type="submit" disabled={loading}
              className="w-full otpdepot-gradient text-white py-2.5 rounded-xl font-semibold text-sm hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 disabled:opacity-50">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : 'Create account'}
            </button>

            <p className="text-xs text-muted text-center">
              By creating an account, you agree to our{' '}
              <a href="#" className="text-primary hover:underline">Terms of Service</a> and{' '}
              <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
            </p>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
