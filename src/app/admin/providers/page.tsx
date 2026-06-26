'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ProviderConfig {
  name: string;
  enabled: boolean;
  profitMultiplier: number;
  minProfit: number;
}

export default function AdminProvidersPage() {
  const router = useRouter();
  const [providers, setProviders] = useState<ProviderConfig[]>([]);
  const [defaults, setDefaults] = useState({ defaultProfitMultiplier: 0.5, defaultMinProfit: 500 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user || data.user.role !== 'admin') router.push('/dashboard');
      });
  }, [router]);

  useEffect(() => {
    fetch('/api/admin/providers')
      .then((r) => r.json())
      .then((data) => {
        setProviders(data.providers || []);
        setDefaults(data.defaults || defaults);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleToggle(name: string, enabled: boolean) {
    setSaving(name); setMsg('');
    try {
      const res = await fetch('/api/admin/providers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerName: name, updates: { enabled } }),
      });
      const data = await res.json();
      if (data.providers) { setProviders(data.providers); setMsg(`${name} ${enabled ? 'enabled' : 'disabled'}`); }
    } catch { setMsg('Failed to update'); }
    finally { setSaving(null); }
  }

  async function handleUpdate(name: string, updates: Partial<ProviderConfig>) {
    setSaving(name); setMsg('');
    try {
      const res = await fetch('/api/admin/providers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerName: name, updates }),
      });
      const data = await res.json();
      if (data.providers) { setProviders(data.providers); setMsg(`${name} updated`); }
    } catch { setMsg('Failed to update'); }
    finally { setSaving(null); }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-white/80 backdrop-blur-xl border-b border-border/60 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="otpdepot-gradient rounded-xl w-9 h-9 flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-foreground leading-tight">OTPDepot</span>
                <span className="text-[10px] text-primary font-semibold tracking-[0.2em] uppercase leading-tight">Nigeria</span>
              </div>
            </Link>
            <span className="text-[10px] bg-accent/10 text-accent border border-accent/20 px-2 py-0.5 rounded-full font-bold tracking-wider uppercase shadow-sm">Admin</span>
          </div>
          <Link href="/admin" className="text-sm text-muted hover:text-primary font-medium transition-colors">&larr; Back to Admin</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center shadow-lg shadow-primary/20">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold gradient-text">Providers</h1>
        </div>
        <p className="text-muted text-sm mb-8 ml-11">Manage SMS provider settings</p>

        {msg && (
          <div className="bg-primary/5 border border-primary/10 text-primary text-sm rounded-xl px-4 py-3 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            {msg}
          </div>
        )}

        <div className="space-y-4">
          {providers.map((provider) => (
            <div key={provider.name} className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full shadow-sm ${provider.enabled ? 'bg-success' : 'bg-gray-300'}`} />
                  <div>
                    <h3 className="font-bold text-foreground capitalize">{provider.name}</h3>
                    <p className="text-xs text-muted">{provider.enabled ? 'Active' : 'Disabled'}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggle(provider.name, !provider.enabled)}
                  disabled={saving === provider.name}
                  className={`relative w-12 h-6 rounded-full transition-colors shadow-sm ${provider.enabled ? 'bg-success' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${provider.enabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted font-medium mb-1.5">Profit Multiplier</label>
                  <input
                    type="number" step="0.1" min="0"
                    value={provider.profitMultiplier}
                    onChange={(e) => { const val = parseFloat(e.target.value); if (!isNaN(val)) handleUpdate(provider.name, { profitMultiplier: val }); }}
                    className="w-full px-3 py-2 border border-border/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted font-medium mb-1.5">Minimum Profit (₦)</label>
                  <input
                    type="number" step="100" min="0"
                    value={provider.minProfit}
                    onChange={(e) => { const val = parseFloat(e.target.value); if (!isNaN(val)) handleUpdate(provider.name, { minProfit: val }); }}
                    className="w-full px-3 py-2 border border-border/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all"
                  />
                </div>
              </div>
              {saving === provider.name && <div className="mt-3 text-xs text-muted animate-pulse">Saving...</div>}
            </div>
          ))}
        </div>

        <div className="mt-8 bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="otpdepot-gradient rounded-lg w-7 h-7 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
            </div>
            <h3 className="font-bold gradient-text">Default Settings</h3>
          </div>
          <p className="text-xs text-muted mb-4">These values are used when a provider doesn't have custom settings.</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface/80 backdrop-blur-sm border border-border/40 rounded-xl px-4 py-3">
              <span className="text-xs text-muted">Default profit multiplier</span>
              <div className="text-sm font-bold text-foreground">{defaults.defaultProfitMultiplier}x</div>
            </div>
            <div className="bg-surface/80 backdrop-blur-sm border border-border/40 rounded-xl px-4 py-3">
              <span className="text-xs text-muted">Default minimum profit</span>
              <div className="text-sm font-bold text-foreground">₦{defaults.defaultMinProfit.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
