'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SERVICE_LOGOS, SERVICE_TEXT_COLORS } from '@/components/service-logos';

const NIGERIA_OUTLINE = (
  <svg viewBox="0 0 200 200" className="absolute -top-20 -right-20 w-80 h-80 opacity-[0.03] pointer-events-none" fill="currentColor">
    <path d="M100 10c-25 0-46 20-50 45-3 25 6 50 26 65l10 8 10-8c20-15 29-40 26-65-4-25-25-45-50-45zm-8 33c-10 4-17 13-17 23 0 7 3 13 8 17l9 5 9-5c5-4 8-10 8-17 0-10-7-19-17-23z" />
  </svg>
);

const LOGO_LARGE = (
  <div className="relative w-10 h-10">
    <div className="otpdepot-gradient rounded-xl w-full h-full flex items-center justify-center shadow-lg shadow-primary/25">
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    </div>
    <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-accent rounded-full border-2 border-white" />
  </div>
);

const LOGO_SMALL = (
  <div className="relative w-8 h-8">
    <div className="otpdepot-gradient rounded-lg w-full h-full flex items-center justify-center shadow-md shadow-primary/20">
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    </div>
  </div>
);

const HERO_DASHBOARD = (
  <div className="relative">
    <div className="absolute -inset-6 otpdepot-gradient rounded-[2rem] opacity-10 blur-3xl" />
    <div className="relative premium-card rounded-2xl overflow-hidden shadow-2xl border border-white/40">
      <div className="otpdepot-gradient px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {LOGO_SMALL}
          <span className="text-white/90 text-sm font-medium">OTPDepot</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent" />
          <div className="w-2 h-2 rounded-full bg-white/30" />
          <div className="w-2 h-2 rounded-full bg-white/30" />
        </div>
      </div>
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[
            { service: 'Google', price: '₦533', color: 'from-blue-500 to-blue-600', icon: 'G' },
            { service: 'Binance', price: '₦4,500', color: 'from-yellow-500 to-yellow-600', icon: 'B' },
            { service: 'Telegram', price: '₦420', color: 'from-sky-500 to-sky-600', icon: 'T' },
            { service: 'WhatsApp', price: '₦890', color: 'from-green-500 to-green-600', icon: 'W' },
          ].map((item) => (
            <div key={item.service} className="bg-surface/80 rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white text-xs font-bold`}>
                  {item.icon}
                </div>
                <span className="text-xs font-medium text-muted">{item.service}</span>
              </div>
              <span className="text-sm font-bold text-secondary">{item.price}</span>
            </div>
          ))}
        </div>

        <div className="bg-success/5 border border-success/10 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-success" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span className="text-xs font-semibold text-success">Code Received</span>
          </div>
          <div className="text-2xl font-bold text-secondary tracking-[0.12em] font-mono">843 991</div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-muted pt-1">
          <span>Secure NGN Payment</span>
          <span className="flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-success" />
            Live
          </span>
        </div>
      </div>
    </div>
  </div>
);

const FEATURES_DATA = [
  {
    number: '01',
    title: 'Choose Your Service',
    description: 'Browse 50+ global platforms — from Google and Binance to WhatsApp and Tinder. Select the one you need to verify.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
        <line x1="8" y1="11" x2="14" y2="11" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Pay in Naira',
    description: 'Checkout in Naira using your preferred payment method. No foreign cards, no crypto, no hidden charges.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="4" width="22" height="16" rx="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
        <line x1="6" y1="14" x2="10" y2="14" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Receive OTP Instantly',
    description: 'Your verification code appears in real-time on your dashboard. Copy and complete your verification in seconds.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
];

const SERVICES = [
  { id: 'google', name: 'Google' },
  { id: 'telegram', name: 'Telegram' },
  { id: 'whatsapp', name: 'WhatsApp' },
  { id: 'binance', name: 'Binance' },
  { id: 'tinder', name: 'Tinder' },
  { id: 'discord', name: 'Discord' },
  { id: 'amazon', name: 'Amazon' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'uber', name: 'Uber' },
  { id: 'paypal', name: 'PayPal' },
  { id: 'microsoft', name: 'Microsoft' },
  { id: 'apple', name: 'Apple' },
  { id: 'netflix', name: 'Netflix' },
  { id: 'spotify', name: 'Spotify' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'snapchat', name: 'Snapchat' },
];

const WHY_US = [
  {
    title: 'Pay in Naira',
    description: 'Forget foreign currency hassles. Pay seamlessly in Naira using your Nigerian bank account or card.',
    icon: '₦',
    gradient: 'from-primary to-primary-dark',
  },
  {
    title: 'Lightning Fast',
    description: 'Average OTP delivery in under 30 seconds. Real-time dashboard with live polling every 5 seconds.',
    icon: '⚡',
    gradient: 'from-accent to-accent-dark',
  },
  {
    title: 'Auto Failover',
    description: 'If a provider fails, we instantly switch to the next best option. If all fail, you get a full refund — automatically.',
    icon: '🔄',
    gradient: 'from-blue-500 to-blue-700',
  },
  {
    title: 'Nigerian Support',
    description: 'Lagos-based team ready to help. Email support with same-day response. Built for Nigerians, by Nigerians.',
    icon: '🇳🇬',
    gradient: 'from-green-600 to-green-800',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => { if (data.user) setIsLoggedIn(true); })
      .catch(() => {})
      .finally(() => setIsLoading(false));

    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'bg-white/80 backdrop-blur-xl shadow-[0_1px_0_rgba(0,0,0,0.05)]' : 'bg-transparent'
      }`}>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative transition-transform duration-300 group-hover:scale-105">
              <div className="otpdepot-gradient rounded-xl w-9 h-9 flex items-center justify-center shadow-lg shadow-primary/20">
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-accent rounded-full border-2 border-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-foreground leading-tight tracking-tight">OTPDepot</span>
              <span className="text-[9px] text-primary font-semibold tracking-[0.2em] uppercase leading-tight">Nigeria</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {[
              { label: 'Services', href: '#services' },
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'Pricing', href: '#pricing' },
              { label: 'FAQ', href: '#faq' },
              { label: 'Support', href: '#support' },
            ].map(({ label, href }) => (
              <a key={label} href={href}
                className="text-sm text-muted hover:text-primary font-medium transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all hover:after:w-full">
                {label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {!isLoading && (
              isLoggedIn ? (
                <button onClick={() => router.push('/dashboard')}
                  className="otpdepot-gradient text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:shadow-xl hover:shadow-primary/25 transition-all duration-300">
                  Dashboard
                </button>
              ) : (
                <>
                  <Link href="/login"
                    className="text-muted hover:text-primary font-medium text-sm transition-colors px-4 py-2">
                    Sign In
                  </Link>
                  <Link href="/register"
                    className="otpdepot-gradient text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:shadow-xl hover:shadow-primary/25 transition-all duration-300">
                    Get Started
                  </Link>
                </>
              )
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative min-h-screen flex items-center overflow-hidden bg-white">
          <div className="absolute inset-0 nigeria-pattern" />
          <div className="absolute top-0 -right-1/3 w-2/3 h-full bg-gradient-to-l from-primary/[0.03] via-primary/[0.01] to-transparent" />
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/[0.03] rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/[0.02] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-white to-transparent" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40 lg:pb-28 relative z-10 w-full">
            <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
              <div>
                <div className="inline-flex items-center gap-2.5 bg-primary-light border border-primary/10 text-primary text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                  Licensed & Regulated in Nigeria
                </div>

                <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-foreground tracking-tight leading-[0.95]">
                  Verify
                  <br />
                  <span className="text-gradient">Anything.</span>
                  <br />
                  <span className="text-foreground">Anywhere.</span>
                </h1>

                <p className="mt-6 text-lg text-muted max-w-lg leading-relaxed">
                  Nigeria's most elegant SMS verification platform. Get temporary phone numbers for OTP codes from 50+ global services.
                  <span className="block mt-2 font-semibold text-foreground">No foreign card. No crypto. Just Naira.</span>
                </p>

                <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Link href="/register"
                    className="otpdepot-gradient text-white px-8 py-4 rounded-xl font-bold text-base hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 text-center group">
                    <span className="inline-flex items-center gap-2">
                      Create Free Account
                      <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </span>
                  </Link>
                  <Link href="/register"
                    className="border-2 border-border text-foreground px-8 py-4 rounded-xl font-semibold text-base hover:bg-primary-light hover:border-primary/20 transition-all duration-300 text-center">
                    Explore Services
                  </Link>
                </div>

                <div className="mt-12 flex flex-wrap items-center gap-8">
                  <div className="flex -space-x-2">
                    {[['#008751', 'V'], ['#d4a017', 'P'], ['#2563eb', 'G'], ['#ea580c', 'B']].map(([color, letter], i) => (
                      <div key={i} className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}>
                        <span className="text-[10px] font-bold text-white">{letter}</span>
                      </div>
                    ))}
                    <div className="w-9 h-9 bg-surface rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                      <span className="text-[10px] font-bold text-muted">+</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-xs text-muted">
                    <span><strong className="text-foreground font-semibold">50+</strong> platforms</span>
                    <span className="w-px h-4 bg-border" />
                    <span><strong className="text-foreground font-semibold">₦0</strong> setup fee</span>
                    <span className="w-px h-4 bg-border" />
                    <span><strong className="text-foreground font-semibold">99.9%</strong> uptime</span>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block">
                <div className="relative">
                  <div className="absolute -inset-8 otpdepot-gradient rounded-[2.5rem] opacity-[0.08] blur-3xl" />
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-accent/10 rounded-full blur-2xl" />
                  <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
                  {HERO_DASHBOARD}

                  <div className="absolute -bottom-5 -right-5 bg-white rounded-2xl shadow-xl border border-border/50 p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 otpdepot-gradient rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/>
                        </svg>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted font-medium">Trusted by</div>
                        <div className="text-sm font-bold text-foreground">2,400+ Nigerians</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-y border-border/50 bg-surface/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-x-14 gap-y-4">
              {[
                { icon: '🛡️', label: 'Secure Payments' },
                { icon: '🔒', label: '256-bit SSL' },
                { icon: '🏦', label: 'NIBSS Compliant' },
                { icon: '🇳🇬', label: 'NGN Payments' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs text-muted">
                  <span className="text-sm">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="py-24 lg:py-32 bg-white relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60rem] h-[30rem] bg-primary/[0.02] rounded-full blur-3xl" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary tracking-[0.15em] uppercase bg-primary-light px-4 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Supported Platforms
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
                Verify on{' '}
                <span className="text-gradient">Any Platform</span>
              </h2>
              <p className="mt-4 text-muted text-lg">
                From global tech giants to Nigerian banks — we've got you covered.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {SERVICES.map((service) => {
                const Logo = SERVICE_LOGOS[service.id];
                return (
                  <div key={service.name}
                    className="group relative bg-surface hover:bg-white border border-border hover:border-primary/20 rounded-xl p-4 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2.5 p-2 group-hover:scale-110 transition-transform duration-300 bg-white border border-border/40 ${SERVICE_TEXT_COLORS[service.id] || 'text-foreground'}`}>
                      {Logo ? <Logo className="w-full h-full" /> : <span className="text-xs font-bold text-muted">{service.name[0]}</span>}
                    </div>
                    <span className="text-xs font-medium text-muted group-hover:text-foreground transition-colors">
                      {service.name}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 text-center">
              <p className="text-xs text-muted">
                <span className="font-semibold text-foreground">50+ platforms</span> and growing. Request a platform via support if you don't see it.
              </p>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-24 lg:py-32 bg-surface/30 relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/[0.02] rounded-full blur-3xl" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary tracking-[0.15em] uppercase bg-primary-light px-4 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Three Simple Steps
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
                How{' '}
                <span className="text-gradient">OTPDepot</span>{' '}
                Works
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8 relative">
              <div className="hidden md:block absolute top-1/2 left-[16.66%] right-[16.66%] h-px bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 -translate-y-1/2" />

              {FEATURES_DATA.map((feature, i) => (
                <div key={feature.number}
                  className="group relative bg-white border border-border/60 rounded-2xl p-8 lg:p-10 hover:border-primary/20 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                  <div className="absolute top-0 right-0 text-8xl font-bold text-primary/[0.03] leading-none select-none pointer-events-none">
                    {feature.number}
                  </div>

                  <div className="relative">
                    <div className="w-14 h-14 otpdepot-gradient rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-500 shadow-lg shadow-primary/20">
                      {feature.icon}
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs font-bold text-primary tracking-wider">STEP {feature.number}</span>
                      <div className="h-px flex-1 bg-gradient-to-r from-primary/20 to-transparent" />
                    </div>

                    <h3 className="text-xl font-bold text-foreground mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {feature.description}
                    </p>

                    <div className="mt-6 w-12 h-1 rounded-full otpdepot-gradient group-hover:w-20 transition-all duration-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="why-otpdepot" className="py-24 lg:py-32 bg-white relative overflow-hidden">
          <div className="absolute top-1/4 left-0 w-72 h-72 bg-primary/[0.02] rounded-full blur-3xl" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary tracking-[0.15em] uppercase bg-primary-light px-4 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Why OTPDepot
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
                Built for{' '}
                <span className="text-gradient">Nigeria</span>
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_US.map((item) => (
                <div key={item.title}
                  className="group bg-surface border border-border/60 rounded-2xl p-6 hover:border-primary/20 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <div className={`w-12 h-12 bg-gradient-to-br ${item.gradient} rounded-2xl flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform duration-300 shadow-md`}>
                    {item.icon}
                  </div>
                  <h3 className="font-bold text-foreground text-sm mb-2">{item.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="py-24 lg:py-32 bg-surface/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/[0.02] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/[0.02] rounded-full blur-3xl" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary tracking-[0.15em] uppercase bg-primary-light px-4 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Simple Pricing
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
                Pay Only{' '}
                <span className="text-gradient">What You Need</span>
              </h2>
              <p className="mt-4 text-muted text-lg">
                Verification from just ₦500. Most services covered — no surprises.
              </p>
            </div>

            <div className="max-w-lg mx-auto text-center">
              <div className="bg-white border border-border/60 rounded-3xl p-10 lg:p-12 hover:border-primary/20 transition-all duration-500 hover:shadow-2xl">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Starting at</span>
                <div className="mt-2">
                  <span className="text-6xl lg:text-7xl font-bold text-foreground tracking-tight">₦500</span>
                  <span className="text-sm text-muted ml-2">/ verification</span>
                </div>
                <p className="mt-4 text-sm text-muted max-w-sm mx-auto leading-relaxed">
                  One price for 90% of services. If a platform costs more, we'll show the exact price before you pay.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                    Pay in Naira
                  </span>
                  <span className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                    No subscription
                  </span>
                  <span className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                    Auto refund if failed
                  </span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2">
                <Link href="/register"
                  className="otpdepot-gradient text-white px-8 py-3.5 rounded-xl font-bold text-sm hover:shadow-xl hover:shadow-primary/25 transition-all duration-300">
                  Start Verifying
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="py-24 lg:py-32 bg-white relative overflow-hidden">
          <div className="absolute top-1/4 right-0 w-80 h-80 bg-primary/[0.02] rounded-full blur-3xl" />
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary tracking-[0.15em] uppercase bg-primary-light px-4 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Got Questions?
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
                Frequently Asked{' '}
                <span className="text-gradient">Questions</span>
              </h2>
            </div>

            <div className="space-y-3">
              {[
                {
                  q: 'What is OTPDepot?',
                  a: 'OTPDepot is a Nigerian SMS verification platform that provides temporary phone numbers to receive OTP codes from global services. No foreign card or cryptocurrency required — pay in Naira.',
                },
                {
                  q: 'How does it work?',
                  a: 'Choose a service, select a country, pay in Naira, and receive your OTP code on your dashboard in real-time. The entire process takes under 30 seconds for most services.',
                },
                {
                  q: 'What payment methods do you accept?',
                  a: 'We accept all major Nigerian payment methods — bank transfers, USSD, debit cards, and QR payments. All transactions are in Naira (NGN).',
                },
                {
                  q: 'What if the OTP does not arrive?',
                  a: 'We automatically try alternative providers if the first one fails. If all providers fail to deliver your code, you receive a full refund — no questions asked.',
                },
                {
                  q: 'Which services do you support?',
                  a: 'We support 50+ platforms including Google, Binance, Telegram, WhatsApp, Tinder, Amazon, Facebook, Instagram, TikTok, Uber, PayPal, Microsoft, Apple, Netflix, Spotify, LinkedIn, Snapchat, and more.',
                },
                {
                  q: 'Is my information safe?',
                  a: 'Absolutely. We use 256-bit SSL encryption, and all payments are processed securely. We never store your payment details. OTPDepot is a registered business in Nigeria.',
                },
              ].map((faq) => (
                <details key={faq.q}
                  className="group bg-surface border border-border/60 rounded-xl overflow-hidden transition-all duration-300 hover:border-primary/20 hover:shadow-md [&[open]]:border-primary/20 [&[open]]:shadow-lg">
                  <summary className="flex items-center justify-between px-6 py-4 cursor-pointer text-sm font-semibold text-foreground hover:text-primary transition-colors [&::-webkit-details-marker]:hidden list-none">
                    {faq.q}
                    <svg className="w-4 h-4 text-muted group-open:rotate-180 transition-transform duration-300 shrink-0 ml-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </summary>
                  <div className="px-6 pb-4 pt-0">
                    <p className="text-sm text-muted leading-relaxed">{faq.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="support" className="py-24 lg:py-32 bg-surface/30 relative overflow-hidden">
          <div className="absolute top-1/2 left-0 w-64 h-64 bg-accent/[0.02] rounded-full blur-3xl" />
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary tracking-[0.15em] uppercase bg-primary-light px-4 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                We're Here to Help
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
                Get in{' '}
                <span className="text-gradient">Touch</span>
              </h2>
              <p className="mt-4 text-muted text-lg">
                Have a question or issue? Our Nigerian support team is ready to help.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <a href="mailto:contact@afara.tech"
                className="group bg-white border border-border/60 rounded-2xl p-6 hover:border-primary/20 hover:shadow-xl transition-all duration-300">
                <div className="w-10 h-10 otpdepot-gradient rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">Email Us</h3>
                <p className="text-xs text-muted">contact@afara.tech</p>
              </a>

              <div className="group bg-white border border-border/60 rounded-2xl p-6 hover:border-primary/20 hover:shadow-xl transition-all duration-300">
                <div className="w-10 h-10 otpdepot-gradient rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">Location</h3>
                <p className="text-xs text-muted">Lagos, Nigeria</p>
              </div>

              <div className="group bg-white border border-border/60 rounded-2xl p-6 hover:border-primary/20 hover:shadow-xl transition-all duration-300">
                <div className="w-10 h-10 otpdepot-gradient rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">Response Time</h3>
                <p className="text-xs text-muted">Same business day</p>
              </div>
            </div>
          </div>
        </section>

        <section className="relative py-24 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 otpdepot-gradient" />
          <div className="absolute inset-0 nigeria-pattern opacity-[0.07]" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-white/[0.03] rounded-full blur-3xl" />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <div className="inline-flex items-center gap-2 glass text-white/90 text-sm font-medium px-5 py-2 rounded-full mb-8">
              <svg className="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/>
              </svg>
              Trusted by thousands of Nigerians
            </div>

            <h2 className="text-4xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
              Ready to Verify?
            </h2>
            <p className="mt-4 text-white/70 text-lg max-w-lg mx-auto">
              Join thousands of Nigerians who trust OTPDepot for their SMS verification needs.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register"
                className="bg-white text-primary px-8 py-4 rounded-xl font-bold text-base hover:shadow-2xl hover:shadow-black/20 transition-all duration-300 group">
                <span className="inline-flex items-center gap-2">
                  Create Free Account
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </span>
              </Link>
              <Link href="/login"
                className="glass text-white px-8 py-4 rounded-xl font-semibold text-base hover:bg-white/20 transition-all duration-300">
                Sign In
              </Link>
            </div>

            <div className="mt-14 flex flex-wrap items-center justify-center gap-10 text-white/40 text-xs">
              {['No hidden charges', 'Pay only when you need', 'Instant refund if failed', '24/7 Nigerian support'].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-foreground text-white/60 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-3 mb-5">
                <div className="otpdepot-gradient rounded-xl w-10 h-10 flex items-center justify-center shadow-lg shadow-primary/30">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div>
                  <span className="font-bold text-lg text-white leading-tight">OTPDepot</span>
                  <span className="text-[9px] text-accent font-semibold tracking-[0.2em] uppercase block leading-tight">Nigeria</span>
                </div>
              </Link>
              <p className="text-white/40 text-sm max-w-md leading-relaxed">
                Nigeria's premier SMS verification platform. We help Nigerians receive OTP codes from global services without foreign cards or cryptocurrency.
              </p>
              <div className="flex items-center gap-5 mt-6">
                {['🛡️', '🔒'].map((icon, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-white/30">
                    <span>{icon}</span>
                    <span>{['SSL Secure', 'NIBSS Compliant'][i]}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-white mb-5">Platform</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Services', href: '#services' },
                  { label: 'How It Works', href: '#how-it-works' },
                  { label: 'Pricing', href: '#pricing' },
                  { label: 'FAQ', href: '#faq' },
                  { label: 'Support', href: '#support' },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <a href={href} className="text-white/40 hover:text-accent text-sm transition-colors">{label}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-white mb-5">Contact</h4>
              <ul className="space-y-3">
                <li className="text-white/40 text-sm">contact@afara.tech</li>
                <li className="text-white/40 text-sm">Lagos, Nigeria</li>
              </ul>
            </div>
          </div>

          <div className="mt-14 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/20">
              &copy; {new Date().getFullYear()} OTPDepot. A product of Àfárà Digital Solutions. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-xs text-white/20">
              <a href="#" className="hover:text-white/40 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white/40 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
