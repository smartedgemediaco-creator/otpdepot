'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Activation {
  _id: string;
  userId: { _id: string; name: string; email: string } | null;
  service: string;
  country: string;
  provider: string;
  phoneNumber: string | null;
  sellingPrice: number;
  profit: number;
  status: string;
  otpCode: string | null;
  paymentReference: string;
  createdAt: string;
}

const STATUS_OPTIONS = ['', 'WAITING_PAYMENT', 'WAITING_FOR_CODE', 'COMPLETED', 'FAILED', 'EXPIRED', 'REFUNDED'];

export default function AdminActivationsPage() {
  const router = useRouter();
  const [activations, setActivations] = useState<Activation[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user || data.user.role !== 'admin') router.push('/dashboard');
      });
  }, [router]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (statusFilter) params.set('status', statusFilter);

    fetch(`/api/admin/activations?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setActivations(data.activations || []);
        setTotalPages(data.pagination?.totalPages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, statusFilter]);

  async function handleRefund(activationId: string) {
    if (!confirm('Refund this activation?')) return;
    setActionMsg('');
    try {
      const res = await fetch('/api/admin/activations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activationId, action: 'refund' }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMsg('Refund initiated successfully');
        setActivations((prev) => prev.map((a) => a._id === activationId ? { ...a, status: 'REFUNDED' } : a));
      } else {
        setActionMsg(data.error || 'Refund failed');
      }
    } catch {
      setActionMsg('Refund failed');
    }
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center shadow-lg shadow-primary/20">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold gradient-text">Activations</h1>
        </div>
        <p className="text-muted text-sm mb-6 ml-11">Manage all activation sessions</p>

        {actionMsg && (
          <div className="bg-primary/5 border border-primary/10 text-primary text-sm rounded-xl px-4 py-3 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            {actionMsg}
          </div>
        )}

        <div className="flex gap-2 mb-6 flex-wrap">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                statusFilter === s
                  ? 'otpdepot-gradient text-white border-transparent shadow-sm'
                  : 'bg-white text-muted border-border/60 hover:border-primary/30 hover:text-primary'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-surface/50">
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">User</th>
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Service</th>
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Provider</th>
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Price</th>
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Profit</th>
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Date</th>
                    <th className="text-right px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activations.map((a) => (
                    <tr key={a._id} className="border-b border-border/40 last:border-0 hover:bg-primary/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground text-sm">{a.userId?.name || 'Unknown'}</div>
                        <div className="text-xs text-muted">{a.userId?.email || ''}</div>
                      </td>
                      <td className="px-4 py-3 capitalize font-medium text-foreground">{a.service}</td>
                      <td className="px-4 py-3 capitalize text-muted">{a.provider}</td>
                      <td className="px-4 py-3 font-bold gradient-text">₦{a.sellingPrice.toLocaleString()}</td>
                      <td className="px-4 py-3 text-success font-semibold">₦{a.profit.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          a.status === 'COMPLETED' ? 'bg-success/10 text-success border border-success/10' :
                          a.status === 'WAITING_FOR_CODE' ? 'bg-primary/5 text-primary border border-primary/10' :
                          a.status === 'WAITING_PAYMENT' ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' :
                          a.status === 'REFUNDED' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                          'bg-error/5 text-error border border-error/10'
                        }`}>{a.status.replace(/_/g, ' ')}</span>
                      </td>
                      <td className="px-4 py-3 text-muted text-xs">{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        {!['REFUNDED', 'COMPLETED'].includes(a.status) && (
                          <button onClick={() => handleRefund(a._id)} className="text-xs text-error font-semibold hover:underline">Refund</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {activations.length === 0 && (
                    <tr><td colSpan={8} className="text-center py-8 text-muted text-sm">No activations found</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border/60 bg-surface/30">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="text-sm text-muted hover:text-primary disabled:opacity-50 font-medium transition-colors">
                  Previous
                </button>
                <span className="text-xs text-muted">Page {page} of {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="text-sm text-muted hover:text-primary disabled:opacity-50 font-medium transition-colors">
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
