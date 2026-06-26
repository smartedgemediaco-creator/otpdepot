'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface AdminStats {
  overview: {
    totalActivations: number;
    completedActivations: number;
    failedActivations: number;
    todayActivations: number;
    monthActivations: number;
    successRate: number;
  };
  revenue: { total: number; thisMonth: number };
  profit: { total: number; thisMonth: number };
  users: { total: number; newToday: number };
  providerStats: Array<{ _id: string; count: number; revenue: number; profit: number }>;
  serviceStats: Array<{ _id: string; count: number }>;
  avgDeliveryTimeMs: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user || data.user.role !== 'admin') {
          router.push('/dashboard');
          return;
        }
      });

    fetch('/api/admin/stats')
      .then((r) => {
        if (r.status === 403) router.push('/dashboard');
        return r.json();
      })
      .then((data) => {
        if (data.error) setError(data.error);
        else setStats(data);
      })
      .catch(() => setError('Failed to load stats'))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-error">{error}</div>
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
            <span className="ml-2 text-[10px] bg-accent/10 text-accent border border-accent/20 px-2 py-0.5 rounded-full font-bold tracking-wider uppercase shadow-sm">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm text-muted hover:text-primary font-medium transition-colors">
              Dashboard
            </Link>
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                router.push('/');
              }}
              className="text-sm text-muted hover:text-error font-medium transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center shadow-lg shadow-primary/20">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20V10M18 20V4M6 20v-4"/>
              </svg>
            </div>
            <h1 className="text-2xl font-bold gradient-text">Admin Overview</h1>
          </div>
          <p className="text-muted text-sm ml-11">Platform analytics and management</p>
        </div>

        {stats && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Revenue', value: `₦${(stats.revenue.total || 0).toLocaleString()}`, sub: `₦${(stats.revenue.thisMonth || 0).toLocaleString()} this month`, color: 'gradient-text' },
                { label: 'Total Profit', value: `₦${(stats.profit.total || 0).toLocaleString()}`, sub: `₦${(stats.profit.thisMonth || 0).toLocaleString()} this month`, color: 'text-success' },
                { label: 'Activations', value: `${stats.overview.totalActivations}`, sub: `${stats.overview.completedActivations} completed (${stats.overview.successRate}% success)`, color: 'gradient-text' },
                { label: 'Users', value: `${stats.users.total}`, sub: `${stats.users.newToday} new today`, color: 'gradient-text' },
              ].map((card) => (
                <div key={card.label} className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-primary/20 transition-all">
                  <div className="text-xs text-muted font-medium mb-1">{card.label}</div>
                  <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
                  <div className="text-xs text-muted mt-1">{card.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                      </svg>
                    </div>
                    <h2 className="font-bold gradient-text">Provider Performance</h2>
                  </div>
                  <div className="space-y-3">
                    {stats.providerStats.map((p) => (
                      <div key={p._id} className="flex items-center justify-between bg-surface/80 backdrop-blur-sm rounded-xl px-4 py-3 hover:bg-primary/[0.02] transition-all border border-transparent hover:border-primary/10">
                        <span className="text-sm font-semibold text-foreground capitalize flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${p._id === 'smspool' ? 'bg-primary' : p._id === 'fivesim' ? 'bg-accent' : 'bg-blue-500'}`} />
                          {p._id}
                        </span>
                        <div className="text-right">
                          <div className="text-sm font-bold text-foreground">{p.count} activations</div>
                          <div className="text-xs text-muted">₦{p.revenue.toLocaleString()} rev · ₦{p.profit.toLocaleString()} profit</div>
                        </div>
                      </div>
                    ))}
                    {stats.providerStats.length === 0 && (
                      <p className="text-sm text-muted text-center py-4">No provider data yet</p>
                    )}
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                      </svg>
                    </div>
                    <h2 className="font-bold gradient-text">Top Services</h2>
                  </div>
                  <div className="space-y-2">
                    {stats.serviceStats.map((s) => (
                      <div key={s._id} className="flex items-center justify-between bg-surface/80 backdrop-blur-sm rounded-xl px-4 py-2.5 hover:bg-primary/[0.02] transition-all border border-transparent hover:border-primary/10">
                        <span className="text-sm font-medium text-foreground capitalize">{s._id}</span>
                        <span className="text-xs text-muted bg-white border border-border/40 px-3 py-0.5 rounded-full">{s.count} activations</span>
                      </div>
                    ))}
                    {stats.serviceStats.length === 0 && (
                      <p className="text-sm text-muted text-center py-4">No service data yet</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="otpdepot-gradient rounded-lg w-7 h-7 flex items-center justify-center">
                      <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
                      </svg>
                    </div>
                    <h2 className="font-bold gradient-text">Quick Actions</h2>
                  </div>
                  <div className="space-y-3">
                    <Link href="/admin/activations" className="block w-full text-center bg-surface/80 border border-border/60 rounded-xl px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary/5 hover:border-primary/20 transition-all">
                      View All Activations
                    </Link>
                    <Link href="/admin/providers" className="block w-full text-center bg-surface/80 border border-border/60 rounded-xl px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary/5 hover:border-primary/20 transition-all">
                      Manage Providers
                    </Link>
                    <Link href="/admin/users" className="block w-full text-center bg-surface/80 border border-border/60 rounded-xl px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary/5 hover:border-primary/20 transition-all">
                      Manage Users
                    </Link>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="otpdepot-gradient rounded-lg w-7 h-7 flex items-center justify-center">
                      <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    </div>
                    <h2 className="font-bold gradient-text">Performance</h2>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <div className="text-xs text-muted mb-1">Average OTP delivery</div>
                      <div className="text-2xl font-bold gradient-text">
                        {stats.avgDeliveryTimeMs > 0 ? `${(stats.avgDeliveryTimeMs / 1000).toFixed(1)}s` : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted mb-1">Today</div>
                      <div className="text-2xl font-bold text-foreground">{stats.overview.todayActivations}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted mb-1">This month</div>
                      <div className="text-2xl font-bold text-foreground">{stats.overview.monthActivations}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
