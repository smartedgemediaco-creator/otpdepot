'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SERVICE_LOGOS, SERVICE_COLORS, SERVICE_TEXT_COLORS } from '@/components/service-logos';

interface Service {
  id: string;
  name: string;
  icon: string;
}

interface Country {
  code: string;
  name: string;
}

interface PriceOption {
  provider: string;
  providerCostUSD: number;
  exchangeRate: number;
  providerCostNGN: number;
  profit: number;
  sellingPrice: number;
}

interface Activation {
  _id: string;
  service: string;
  country: string;
  provider: string;
  phoneNumber: string | null;
  providerCostUSD: number;
  sellingPrice: number;
  profit: number;
  status: string;
  otpCode: string | null;
  paymentReference: string;
  expiresAt: string;
  createdAt: string;
}

interface UserData {
  id: string;
  email: string;
  name: string;
  role: string;
}

const PAYSTACK_PUBLIC_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '';

function ServiceIcon({ id }: { id: string }) {
  const Logo = SERVICE_LOGOS[id];
  return Logo ? <Logo className={`w-full h-full ${SERVICE_TEXT_COLORS[id] || 'text-foreground'}`} /> : null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<Service[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedService, setSelectedService] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [searchResults, setSearchResults] = useState<{
    available: boolean;
    bestOption: PriceOption | null;
    allOptions: PriceOption[];
  } | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [activations, setActivations] = useState<Activation[]>([]);
  const [activeActivation, setActiveActivation] = useState<Activation | null>(null);
  const [activating, setActivating] = useState(false);
  const [otpPolling, setOtpPolling] = useState(false);
  const [paystackLoaded, setPaystackLoaded] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push('/login');
          return;
        }
        setUser(data.user);
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));

    Promise.all([
      fetch('/api/services').then((r) => r.json()),
      fetch('/api/countries').then((r) => r.json()),
      fetch('/api/activations?limit=10').then((r) => r.json()),
    ])
      .then(([servicesData, countriesData, activationsData]) => {
        setServices(servicesData.services);
        setCountries(countriesData.countries);
        setActivations(activationsData.activations || []);
      })
      .catch(() => {});

    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.onload = () => setPaystackLoaded(true);
    document.body.appendChild(script);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [router]);

  const handleSearch = useCallback(async () => {
    if (!selectedService || !selectedCountry) return;
    setSearching(true);
    setSearchError('');
    setSearchResults(null);

    try {
      const res = await fetch(
        `/api/activations/search?service=${selectedService}&country=${selectedCountry}`
      );
      const data = await res.json();
      if (!res.ok) { setSearchError(data.error || 'Search failed'); return; }
      setSearchResults(data);
    } catch {
      setSearchError('Failed to search. Please try again.');
    } finally {
      setSearching(false);
    }
  }, [selectedService, selectedCountry]);

  const handleBuy = useCallback(async () => {
    if (!searchResults?.bestOption || !user) return;
    setActivating(true);

    try {
      const res = await fetch('/api/activations/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service: selectedService, country: selectedCountry }),
      });

      const data = await res.json();
      if (!res.ok) { setSearchError(data.error || 'Purchase failed'); return; }

      if (typeof window !== 'undefined' && (window as any).PaystackPop && paystackLoaded) {
        const popup = new (window as any).PaystackPop();
        popup.newTransaction({
          key: PAYSTACK_PUBLIC_KEY,
          email: user.email,
          amount: data.sellingPrice * 100,
          reference: data.paymentReference,
          onSuccess: async () => {
            setActiveActivation({
              _id: data.activationId,
              service: selectedService,
              country: selectedCountry,
              provider: '',
              phoneNumber: null,
              providerCostUSD: data.providerCostUSD,
              sellingPrice: data.sellingPrice,
              profit: data.profit,
              status: 'WAITING_FOR_CODE',
              otpCode: null,
              paymentReference: data.paymentReference,
              expiresAt: '',
              createdAt: new Date().toISOString(),
            });
            startOtpPolling(data.activationId);
            refreshActivations();
          },
          onCancel: () => {
            setSearchError('Payment was cancelled');
            setActivating(false);
          },
        });
      } else {
        window.location.href = data.paymentUrl;
      }
    } catch {
      setSearchError('Failed to initiate purchase');
    } finally {
      setActivating(false);
    }
  }, [searchResults, user, selectedService, selectedCountry, paystackLoaded]);

  const startOtpPolling = useCallback((activationId: string) => {
    setOtpPolling(true);
    if (pollRef.current) clearInterval(pollRef.current);

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch('/api/activations/check-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activationId }),
        });
        const data = await res.json();

        setActiveActivation((prev) => {
          if (!prev) return prev;
          return { ...prev, status: data.status, otpCode: data.otpCode };
        });

        if (['COMPLETED', 'FAILED', 'EXPIRED'].includes(data.status)) {
          if (pollRef.current) clearInterval(pollRef.current);
          setOtpPolling(false);
          refreshActivations();
        }
      } catch {
        if (pollRef.current) clearInterval(pollRef.current);
        setOtpPolling(false);
      }
    }, 5000);
  }, []);

  const refreshActivations = useCallback(async () => {
    try {
      const res = await fetch('/api/activations?limit=10');
      const data = await res.json();
      setActivations(data.activations || []);
    } catch {}
  }, []);

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted text-sm mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-white/80 backdrop-blur-xl border-b border-border/60 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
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

          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="text-xs text-muted hover:text-primary font-medium bg-surface border border-border/60 px-3 py-1.5 rounded-xl transition-all hover:border-primary/30 hover:shadow-sm"
              >
                Admin Panel
              </Link>
            )}
            <span className="text-sm text-muted hidden sm:block">{user?.name}</span>
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                router.push('/');
              }}
              className="text-sm text-muted hover:text-error font-medium transition-colors px-3 py-1.5"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                </div>
                <h2 className="text-lg font-bold gradient-text">New Activation</h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Select Service
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {services.slice(0, 18).map((service) => (
                      <button
                        key={service.id}
                        onClick={() => setSelectedService(service.id)}
                        className={`p-2.5 rounded-xl border text-center text-xs font-medium transition-all ${
                          selectedService === service.id
                            ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary/20 shadow-sm'
                            : 'border-border/60 text-muted hover:border-primary/30 hover:bg-white hover:shadow-sm'
                        }`}
                      >
                        <div className="w-7 h-7 mx-auto mb-0.5 flex items-center justify-center">
                          {SERVICE_LOGOS[service.id] ? (
                            <ServiceIcon id={service.id} />
                          ) : (
                            <span className="text-lg">{service.icon}</span>
                          )}
                        </div>
                        {service.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Country
                  </label>
                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="w-full px-4 py-2.5 border border-border/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all"
                  >
                    <option value="">Select a country</option>
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleSearch}
                  disabled={!selectedService || !selectedCountry || searching}
                  className="w-full otpdepot-gradient text-white py-3 rounded-xl font-semibold text-sm hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 disabled:opacity-50"
                >
                  {searching ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Searching...
                    </span>
                  ) : 'Check Price'}
                </button>
              </div>

              {searchError && (
                <div className="mt-4 bg-error/[0.04] border border-error/[0.12] text-error text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                  </svg>
                  {searchError}
                </div>
              )}

              {searchResults && (
                <div className="mt-6 border-t border-border/40 pt-6">
                  {searchResults.available && searchResults.bestOption ? (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-primary/[0.04] to-primary/[0.02] border border-primary/10 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-primary flex items-center gap-1.5">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/>
                            </svg>
                            Best price available
                          </span>
                          <span className="text-xs bg-primary text-white px-2 py-0.5 rounded-full font-medium shadow-sm">
                            Cheapest provider
                          </span>
                        </div>
                        <div className="text-3xl font-bold gradient-text">
                          ₦{searchResults.bestOption.sellingPrice.toLocaleString()}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                          <span>Provider: <strong className="text-foreground capitalize">{searchResults.bestOption.provider}</strong></span>
                          <span>Rate: ₦{searchResults.bestOption.exchangeRate.toFixed(2)}/$</span>
                          <span>Profit: ₦{searchResults.bestOption.profit.toLocaleString()}</span>
                        </div>
                      </div>

                      {searchResults.allOptions.length > 1 && (
                        <div className="space-y-2">
                          <p className="text-xs text-muted font-medium uppercase tracking-wider">All Providers</p>
                          {searchResults.allOptions.map((opt, i) => (
                            <div
                              key={opt.provider}
                              className={`flex items-center justify-between bg-white border rounded-xl px-4 py-3 transition-all ${
                                i === 0 ? 'border-primary/30 bg-primary/[0.02] ring-1 ring-primary/10' : 'border-border/60 hover:border-primary/20 hover:bg-white/50'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {i === 0 && (
                                  <svg className="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/>
                                  </svg>
                                )}
                                <span className="text-sm font-medium text-foreground capitalize">{opt.provider}</span>
                              </div>
                              <span className="text-sm font-bold gradient-text">₦{opt.sellingPrice.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={handleBuy}
                        disabled={activating}
                        className="w-full otpdepot-gradient text-white py-3.5 rounded-xl font-bold text-base hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 disabled:opacity-50 shadow-lg shadow-primary/20"
                      >
                        {activating ? (
                          <span className="flex items-center justify-center gap-2">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Processing...
                          </span>
                        ) : (
                          `Buy Now — ₦${searchResults.bestOption.sellingPrice.toLocaleString()}`
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-3 opacity-50">📭</div>
                      <p className="text-muted text-sm">No providers available for this service and country combination.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {activeActivation && (
              <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
                    </svg>
                  </div>
                  <h2 className="text-lg font-bold gradient-text">Current Activation</h2>
                </div>

                <div className={`rounded-xl p-8 text-center ${
                  activeActivation.otpCode
                    ? 'bg-gradient-to-br from-accent/5 to-yellow-50 border border-accent/20'
                    : 'bg-gradient-to-br from-primary/[0.04] to-primary/[0.02] border border-primary/10'
                }`}>
                  {activeActivation.otpCode ? (
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 bg-success text-white px-3 py-1 rounded-full text-sm font-medium shadow-sm">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                        </svg>
                        Code Received
                      </div>
                      <div className="text-5xl font-bold gradient-text tracking-[0.15em] font-mono bg-white/80 backdrop-blur-sm rounded-xl py-4 px-6 inline-block shadow-sm border border-border/40">
                        {activeActivation.otpCode}
                      </div>
                      <p className="text-sm text-muted">
                        for {services.find((s) => s.id === activeActivation.service)?.name || activeActivation.service}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 bg-primary text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-sm">
                        {activeActivation.status === 'WAITING_PAYMENT' ? (
                          'Awaiting payment...'
                        ) : (
                          <>
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            Waiting for SMS...
                          </>
                        )}
                      </div>
                      <div className="text-2xl font-bold text-foreground font-mono tracking-wider">
                        {activeActivation.phoneNumber || '--- --- ----'}
                      </div>
                      {otpPolling && (
                        <div className="flex items-center justify-center gap-2 text-sm text-muted">
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          Checking for incoming SMS...
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="otpdepot-gradient rounded-lg w-8 h-8 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                  </div>
                  <h2 className="text-lg font-bold gradient-text">Recent Activations</h2>
                </div>
                <span className="text-xs text-muted bg-surface border border-border/40 px-2 py-1 rounded-lg">
                  {activations.length} total
                </span>
              </div>

              {activations.length === 0 ? (
                <div className="text-center py-10">
                  <div className="text-4xl mb-3 opacity-50">📱</div>
                  <p className="text-muted text-sm">No activations yet. Search for a service above to get started.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {activations.map((act) => {
                    const srv = services.find((s) => s.id === act.service);
                    const LogoComponent = SERVICE_LOGOS[act.service];
                    const colorClass = SERVICE_COLORS[act.service] || 'bg-gray-50 text-gray-600';

                    const statusStyles: Record<string, string> = {
                      COMPLETED: 'bg-success/10 text-success',
                      WAITING_FOR_CODE: 'bg-primary/5 text-primary',
                      WAITING_PAYMENT: 'bg-yellow-50 text-yellow-700',
                      FAILED: 'bg-error/5 text-error',
                      EXPIRED: 'bg-gray-50 text-gray-600',
                      REFUNDED: 'bg-purple-50 text-purple-700',
                    };

                    return (
                      <div key={act._id} className="flex items-center justify-between bg-surface/80 backdrop-blur-sm rounded-xl px-4 py-3 hover:bg-primary/[0.02] hover:border hover:border-primary/10 transition-all">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${colorClass} rounded-xl flex items-center justify-center p-2 shadow-sm`}>
                            {LogoComponent ? <LogoComponent className="w-full h-full" /> : <span className="text-lg">{srv?.icon || '📱'}</span>}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-foreground capitalize">{act.service}</div>
                            <div className="text-xs text-muted">
                              {act.country} &middot; <span className="capitalize">{act.provider}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold gradient-text">₦{act.sellingPrice.toLocaleString()}</div>
                          <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold ${statusStyles[act.status] || 'bg-gray-50 text-gray-600'}`}>
                            {act.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="otpdepot-gradient rounded-lg w-7 h-7 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <h3 className="font-bold text-foreground text-sm">Quick Guide</h3>
              </div>
              <div className="space-y-4 text-sm">
                {[
                  { step: '1', title: 'Select a service & country', desc: 'Choose from 50+ platforms and your preferred country.' },
                  { step: '2', title: 'Pay with Paystack', desc: 'Pay in Naira — no foreign cards or crypto needed.' },
                  { step: '3', title: 'Receive OTP instantly', desc: 'Your code appears here in real-time. Just copy and use it.' },
                ].map((item) => (
                  <div key={item.step} className="flex gap-3">
                    <span className="w-6 h-6 otpdepot-gradient text-white rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-sm">
                      {item.step}
                    </span>
                    <div>
                      <p className="font-medium text-foreground text-xs">{item.title}</p>
                      <p className="text-muted text-xs mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="otpdepot-gradient rounded-lg w-7 h-7 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <h3 className="font-bold text-foreground text-sm">Nigeria Trust</h3>
              </div>
              <div className="space-y-3">
                {[
                  'Paystack secure payments',
                  'SSL encrypted connection',
                  'RC registered company',
                  'Auto refund on failure',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-muted">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="otpdepot-gradient rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute inset-0 nigeria-pattern opacity-[0.06]" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                  <h3 className="font-bold text-sm">Need help?</h3>
                </div>
                <p className="text-white/80 text-xs mb-4 leading-relaxed">
                  If an activation fails, we automatically attempt other providers. If all fail, you get a full refund.
                </p>
                <a
                  href="mailto:contact@afara.tech"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl hover:bg-white/30 transition-all shadow-sm"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  Contact support
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
