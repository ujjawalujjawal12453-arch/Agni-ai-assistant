import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Coins, Info, Play, Sparkles, X } from 'lucide-react';

const adContent = {
  login: {
    eyebrow: 'A LITTLE PAUSE BEFORE THE FUN',
    title: 'Welcome to your mind’s happy place.',
    description: 'A small break, then your next bright idea.',
    button: 'Continue to Mindmint',
    reward: null,
  },
  daily: {
    eyebrow: 'YOUR DAILY REWARDED AD',
    title: 'A little treat for showing up.',
    description: 'Watch one short ad to collect 50 Mint coins. You can claim this once a day.',
    button: 'Claim 50 Mint coins',
    reward: '50 coins',
  },
  hint: {
    eyebrow: 'REWARDED HINT',
    title: 'A little nudge is on the way.',
    description: 'Watch a short ad to reveal one clue for this puzzle.',
    button: 'Unlock my hint',
    reward: '1 clue',
  },
};

export function AdSpace({ variant = 'banner' }) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT?.trim();
  const slot = import.meta.env.VITE_ADSENSE_HOME_SLOT?.trim();
  const canRender = Boolean(client && slot);
  const className = `ad-space ad-space-${variant}`;

  useEffect(() => {
    if (!canRender) return;
    const scriptId = 'mindmint-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      document.head.appendChild(script);
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* Ad blockers and unapproved inventory are expected in preview. */ }
  }, [canRender, client]);

  if (canRender) {
    return (
      <div className={className} aria-label="Advertisement">
        <ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
      </div>
    );
  }

  return (
    <div className={`${className} ad-space-preview`} aria-label="Advertisement preview">
      <span className="ad-space-label">AD SPACE</span>
      <span className="ad-space-message">Google ad placement preview</span>
      <span className="ad-space-setup"><Info size={12} /> Add a publisher ID to serve real ads</span>
    </div>
  );
}

export function WelcomeModal({ onGuest, onGoogle, cloudConfigured }) {
  return (
    <div className="welcome-scrim" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="welcome-card">
        <div className="welcome-decoration welcome-decoration-a" /><div className="welcome-decoration welcome-decoration-b" />
        <div className="welcome-brand"><span className="brand-mark"><Sparkles size={19} strokeWidth={2.4} /></span><span className="brand-wordmark">mindmint<span>PUZZLE CLUB</span></span></div>
        <div className="welcome-illustration"><div className="welcome-glow" /><div className="welcome-puzzle-tile welcome-tile-a"><Sparkles size={21} /></div><div className="welcome-puzzle-tile welcome-tile-b">?</div><div className="welcome-coin"><Coins size={19} /></div><span className="welcome-art-star">✦</span></div>
        <span className="welcome-eyebrow">YOUR LITTLE DAILY MIND RESET</span>
        <h1 id="welcome-title">A little play.<br />A lot of <em>aha.</em></h1>
        <p>Fifty bite-sized puzzles, a brighter brain, and a few Mint coins along the way.</p>
        <button className="google-signin-button" onClick={onGoogle}>
          <span className="google-g" aria-hidden="true">G</span>
          <span>Continue with Google</span>
          {!cloudConfigured && <small>Setup needed</small>}
        </button>
        <div className="welcome-divider"><span /> OR <span /></div>
        <button className="button button-dark welcome-guest-button" onClick={onGuest}>Explore as a guest <ArrowRight size={17} /></button>
        <div className="welcome-privacy"><span><Check size={13} /> Progress saves on this device</span><span><Check size={13} /> Coins have no cash value</span></div>
      </div>
    </div>
  );
}

export function AdPreview({ mode, onComplete, onClose }) {
  const [seconds, setSeconds] = useState(mode === 'login' ? 2 : 3);
  const content = useMemo(() => adContent[mode] ?? adContent.login, [mode]);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = window.setInterval(() => setSeconds((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [seconds]);

  return (
    <div className="ad-modal-scrim" role="dialog" aria-modal="true" aria-labelledby="ad-modal-title">
      <div className="ad-modal-card">
        <div className="ad-modal-topline"><span><span className="ad-modal-dot" /> {mode === 'login' ? 'WELCOME BREAK' : 'REWARDED AD'}</span><button onClick={onClose} aria-label="Close ad preview"><X size={18} /></button></div>
        <div className="ad-creative">
          <span className="ad-creative-stamp">AD PREVIEW</span>
          <div className="ad-creative-orb"><div className="ad-creative-orb-inner"><Sparkles size={26} /></div></div>
          <div className="ad-creative-copy"><span>TAKE A BRAIN BREAK</span><strong>Make your next<br />minute a bright one.</strong><small>A sample Google ad placement</small></div>
          <span className="ad-creative-shine">✦</span>
          <span className="ad-creative-dot ad-creative-dot-a" /><span className="ad-creative-dot ad-creative-dot-b" />
        </div>
        <div className="ad-modal-copy"><span className="eyebrow-label">{content.eyebrow}</span><h2 id="ad-modal-title">{content.title}</h2><p>{content.description}</p></div>
        {content.reward && <div className="ad-reward-preview"><span><Coins size={16} /> {content.reward}</span><small>Reward unlocks after the ad step</small></div>}
        <button className="button button-dark ad-modal-continue" onClick={onComplete} disabled={seconds > 0}>
          {seconds > 0 ? <><Play size={15} fill="currentColor" /> Demo ad · {seconds}s</> : <>{content.button} <ArrowRight size={16} /></>}
        </button>
        <div className="ad-demo-note"><Info size={13} /><span>Demo mode — no Google ad is being served. Real inventory needs an approved ad account.</span></div>
      </div>
    </div>
  );
}
