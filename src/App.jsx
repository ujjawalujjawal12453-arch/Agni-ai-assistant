import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight, ChevronDown, CircleHelp, Coins, Flame, Gift, Grid2X2, House,
  LayoutDashboard, Menu, Settings2, Sparkles, Trophy, X,
} from 'lucide-react';
import { puzzles } from './data/puzzles.js';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { GameOverlay } from './components/GameOverlay.jsx';
import { AdPreview, WelcomeModal } from './components/Modals.jsx';
import { HomeView, LeaderboardView, LevelsView, RewardsView } from './components/PlayerViews.jsx';
import {
  isCloudConfigured, recordGameEvent, recordPresence, recordPwaInstall, signInAsGuest, signInWithGoogle, supabase,
} from './lib/supabase.js';

const PROFILE_KEY = 'mindmint:profile:v1';
const SESSION_KEY = 'mindmint:session:v1';
const DAILY_KEY = 'mindmint:daily-reward:v1';
const HINTS_KEY = 'mindmint:hints:v1';
const DEFAULT_PROFILE = {
  name: 'Aanya',
  coins: 1280,
  completedLevels: [1, 2, 3, 4, 5, 6, 7],
  referralCode: 'MINT-AANYA',
};

function localDay() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY));
    if (saved && Array.isArray(saved.completedLevels)) {
      return { ...DEFAULT_PROFILE, ...saved };
    }
  } catch {
    // Start with the demo profile if browser storage is unavailable or malformed.
  }
  return DEFAULT_PROFILE;
}

function readHints() {
  try {
    const value = JSON.parse(localStorage.getItem(HINTS_KEY));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function Logo({ compact = false }) {
  return (
    <div className={`brand-lockup ${compact ? 'brand-lockup-compact' : ''}`}>
      <span className="brand-mark"><Sparkles size={19} strokeWidth={2.4} /></span>
      {!compact && <span className="brand-wordmark">mindmint<span>PUZZLE CLUB</span></span>}
    </div>
  );
}

const playerNav = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'levels', label: 'Puzzle path', icon: Grid2X2 },
  { id: 'rewards', label: 'Rewards & invites', icon: Gift },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
];

function PlayerSidebar({ activeTab, onNavigate, onAdmin, profile, nextLevel }) {
  return (
    <aside className="player-sidebar">
      <div className="sidebar-brand"><Logo /></div>
      <div className="sidebar-section-label">YOUR SPACE</div>
      <nav className="sidebar-nav" aria-label="Player navigation">
        {playerNav.map(({ id, label, icon: Icon }) => (
          <button
            className={`sidebar-link ${activeTab === id ? 'sidebar-link-active' : ''}`}
            key={id}
            onClick={() => onNavigate(id)}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span>{label}</span>
            {id === 'levels' && <span className="sidebar-level-count">50</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-streak-card">
        <span className="streak-flame"><Flame size={17} fill="currentColor" /></span>
        <div><strong>4 day streak</strong><span>Keep the spark alive</span></div>
        <span className="streak-dots"><i /><i /><i /><i /><i /></span>
      </div>

      <div className="sidebar-spacer" />
      <button className="sidebar-link sidebar-admin-link" onClick={onAdmin}>
        <LayoutDashboard size={18} strokeWidth={1.9} />
        <span>Admin dashboard</span>
        <ArrowUpRight size={15} className="sidebar-admin-arrow" />
      </button>
      <button className="sidebar-profile" onClick={() => onNavigate('rewards')}>
        <span className="avatar avatar-sidebar">{profile.name.slice(0, 1).toUpperCase()}</span>
        <span className="sidebar-profile-copy"><strong>{profile.name}</strong><small>Level {String(nextLevel).padStart(2, '0')} explorer</small></span>
        <Settings2 size={16} className="sidebar-profile-settings" />
      </button>
    </aside>
  );
}

function TopBar({ profile, onDaily, onProfile, dailyClaimed, mobileMenuOpen, onMobileMenu }) {
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <header className="player-topbar">
      <button className="mobile-menu-button icon-button" onClick={onMobileMenu} aria-label="Open navigation">
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <div className="topbar-date"><span>{today}</span><strong>Your little moment of focus.</strong></div>
      <div className="topbar-actions">
        <button className="daily-top-button" onClick={onDaily} disabled={dailyClaimed}>
          <span className="daily-top-icon"><Gift size={16} /></span>
          <span>{dailyClaimed ? 'Bonus claimed' : 'Daily bonus'}</span>
          {!dailyClaimed && <i className="tiny-dot" />}
        </button>
        <div className="topbar-divider" />
        <button className="coin-balance" onClick={() => onProfile('rewards')} aria-label={`${profile.coins} Mint coins. Open rewards`}>
          <span className="coin-glyph"><Coins size={16} /></span>
          <strong>{profile.coins.toLocaleString('en-IN')}</strong>
          <span>coins</span>
        </button>
        <div className="profile-menu-wrap">
          <button className="profile-trigger" onClick={() => onProfile('rewards')} aria-label="Open rewards and profile">
            <span className="avatar avatar-top">{profile.name.slice(0, 1).toUpperCase()}</span>
            <ChevronDown size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}

function MobileBottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {playerNav.slice(0, 4).map(({ id, label, icon: Icon }) => (
        <button key={id} className={activeTab === id ? 'mobile-nav-active' : ''} onClick={() => onNavigate(id)}>
          <Icon size={19} strokeWidth={1.9} />
          <span>{id === 'rewards' ? 'Rewards' : label}</span>
        </button>
      ))}
    </nav>
  );
}

function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(onClose, 3400);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);
  if (!message) return null;
  return <div className="toast-message" role="status"><Sparkles size={16} />{message}</div>;
}

export default function App() {
  const initialAdminRoute = window.location.pathname.startsWith('/admin');
  const [isAdminRoute, setIsAdminRoute] = useState(initialAdminRoute);
  const [activeTab, setActiveTab] = useState('home');
  const [adminTab, setAdminTab] = useState('overview');
  const [profile, setProfile] = useState(readProfile);
  const [signedIn, setSignedIn] = useState(() => localStorage.getItem(SESSION_KEY) === 'yes');
  const [showWelcome, setShowWelcome] = useState(() => !initialAdminRoute && localStorage.getItem(SESSION_KEY) !== 'yes');
  const [adMode, setAdMode] = useState(null);
  const [activeLevel, setActiveLevel] = useState(null);
  const [dailyClaimed, setDailyClaimed] = useState(() => localStorage.getItem(DAILY_KEY) === localDay());
  const [hintedLevels, setHintedLevels] = useState(readHints);
  const [toastMessage, setToastMessage] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const nextLevel = useMemo(() => {
    const complete = new Set(profile.completedLevels);
    for (let level = 1; level <= puzzles.length; level += 1) {
      if (!complete.has(level)) return level;
    }
    return puzzles.length;
  }, [profile.completedLevels]);
  const highestUnlocked = Math.min(50, Math.max(1, ...profile.completedLevels) + 1);
  const progressPercent = Math.round((profile.completedLevels.length / puzzles.length) * 100);

  useEffect(() => {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* Storage is optional. */ }
  }, [profile]);

  useEffect(() => {
    const refreshDailyClaim = () => setDailyClaimed(localStorage.getItem(DAILY_KEY) === localDay());
    const timer = window.setInterval(refreshDailyClaim, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const admin = window.location.pathname.startsWith('/admin');
      setIsAdminRoute(admin);
      setMobileMenuOpen(false);
      if (!admin && !signedIn) setShowWelcome(true);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [signedIn]);

  useEffect(() => {
    if (!supabase) return undefined;
    let cancelled = false;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled || !session) return;
      setSignedIn(true);
      setShowWelcome(false);
      localStorage.setItem(SESSION_KEY, 'yes');
      recordGameEvent('session_start').catch(() => {});
      if (sessionStorage.getItem('mindmint:login-ad') === 'yes') {
        sessionStorage.removeItem('mindmint:login-ad');
        setAdMode('login');
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) return;
      setSignedIn(true);
      setShowWelcome(false);
      localStorage.setItem(SESSION_KEY, 'yes');
      if (sessionStorage.getItem('mindmint:login-ad') === 'yes') {
        sessionStorage.removeItem('mindmint:login-ad');
        setAdMode('login');
      }
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!signedIn || !isCloudConfigured) return undefined;
    const syncPresence = () => { recordPresence(nextLevel).catch(() => {}); };
    syncPresence();
    const timer = window.setInterval(syncPresence, 60_000);
    window.addEventListener('focus', syncPresence);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncPresence);
    };
  }, [signedIn, nextLevel]);

  useEffect(() => {
    const onInstalled = () => { recordPwaInstall().catch(() => {}); };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  const showToast = (message) => setToastMessage(message);

  function navigate(path) {
    window.history.pushState({}, '', path);
    setIsAdminRoute(path.startsWith('/admin'));
    setMobileMenuOpen(false);
    if (path === '/') {
      setActiveTab('home');
      if (!signedIn) setShowWelcome(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function continueAsGuest() {
    try {
      const result = await signInAsGuest();
      if (result.cloud) recordGameEvent('session_start').catch(() => {});
    } catch {
      showToast('Cloud guest login is not enabled yet — you can still play on this device.');
    }
    setSignedIn(true);
    setShowWelcome(false);
    localStorage.setItem(SESSION_KEY, 'yes');
    setAdMode('login');
  }

  async function continueWithGoogle() {
    try {
      sessionStorage.setItem('mindmint:login-ad', 'yes');
      await signInWithGoogle();
    } catch (error) {
      sessionStorage.removeItem('mindmint:login-ad');
      showToast(error.message || 'Google sign-in needs Supabase setup. Try guest mode for now.');
    }
  }

  function openLevel(level) {
    if (level > highestUnlocked) {
      showToast(`Solve level ${highestUnlocked} first to unlock the next puzzle.`);
      return;
    }
    setActiveLevel(level);
  }

  function onPuzzleSolved(level) {
    const alreadyComplete = profile.completedLevels.includes(level);
    if (!alreadyComplete) {
      setProfile((current) => ({
        ...current,
        coins: current.coins + 25,
        completedLevels: [...current.completedLevels, level].sort((a, b) => a - b),
      }));
      recordGameEvent('level_complete', { level, coinDelta: 25 }).catch(() => {});
    }
  }

  function requestDailyReward() {
    if (dailyClaimed) {
      showToast('Your daily bonus is already claimed. Come back tomorrow!');
      return;
    }
    setAdMode('daily');
  }

  function requestHint() {
    setAdMode('hint');
  }

  function completeAd() {
    if (adMode === 'daily') {
      setDailyClaimed(true);
      localStorage.setItem(DAILY_KEY, localDay());
      setProfile((current) => ({ ...current, coins: current.coins + 50 }));
      recordGameEvent('daily_reward_claim', { coinDelta: 50 }).catch(() => {});
      showToast('50 Mint coins added. See you tomorrow for another bonus!');
    } else if (adMode === 'hint' && activeLevel) {
      const nextHints = [...new Set([...hintedLevels, activeLevel])];
      setHintedLevels(nextHints);
      localStorage.setItem(HINTS_KEY, JSON.stringify(nextHints));
      recordGameEvent('hint_unlock', { level: activeLevel }).catch(() => {});
      showToast('Your hint is ready. Good luck!');
    }
    setAdMode(null);
  }

  function continueToNextLevel() {
    if (!activeLevel) return;
    if (activeLevel < puzzles.length) {
      setActiveLevel(activeLevel + 1);
    } else {
      setActiveLevel(null);
      showToast('That’s all 50! A new chapter is coming soon.');
    }
  }

  function selectTab(tab) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (isAdminRoute) {
    return (
      <AdminDashboard
        activeTab={adminTab}
        onTabChange={setAdminTab}
        onBack={() => navigate('/')}
      />
    );
  }

  return (
    <div className={`player-app ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}>
      {mobileMenuOpen && <button className="mobile-scrim" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" />}
      <PlayerSidebar
        activeTab={activeTab}
        onNavigate={selectTab}
        onAdmin={() => navigate('/admin')}
        profile={profile}
        nextLevel={nextLevel}
      />
      <div className="player-main-column">
        <TopBar
          profile={profile}
          onDaily={requestDailyReward}
          onProfile={selectTab}
          dailyClaimed={dailyClaimed}
          mobileMenuOpen={mobileMenuOpen}
          onMobileMenu={() => setMobileMenuOpen((open) => !open)}
        />
        <main className="player-page-content">
          {activeTab === 'home' && (
            <HomeView
              profile={profile}
              nextLevel={nextLevel}
              progressPercent={progressPercent}
              onPlay={() => openLevel(nextLevel)}
              onOpenLevel={openLevel}
              onNavigate={selectTab}
              onDaily={requestDailyReward}
              dailyClaimed={dailyClaimed}
              highestUnlocked={highestUnlocked}
            />
          )}
          {activeTab === 'levels' && (
            <LevelsView
              profile={profile}
              nextLevel={nextLevel}
              highestUnlocked={highestUnlocked}
              onPlay={openLevel}
            />
          )}
          {activeTab === 'rewards' && (
            <RewardsView
              profile={profile}
              dailyClaimed={dailyClaimed}
              onDaily={requestDailyReward}
              onCopy={() => {
                const invite = `${window.location.origin}/?ref=${encodeURIComponent(profile.referralCode)}`;
                if (navigator.clipboard?.writeText) {
                  navigator.clipboard.writeText(invite).then(() => showToast('Invite link copied to your clipboard!')).catch(() => showToast(`Your invite code is ${profile.referralCode}`));
                } else {
                  showToast(`Your invite code is ${profile.referralCode}`);
                }
              }}
            />
          )}
          {activeTab === 'leaderboard' && <LeaderboardView profile={profile} />}
        </main>
        <footer className="player-footer">
          <span>© 2026 Mindmint Puzzle Club</span>
          <span><CircleHelp size={14} /> Puzzles are for fun — coins have no cash value.</span>
        </footer>
      </div>
      <MobileBottomNav activeTab={activeTab} onNavigate={selectTab} />

      {activeLevel !== null && (
        <GameOverlay
          key={activeLevel}
          level={activeLevel}
          puzzle={puzzles[activeLevel - 1]}
          alreadyComplete={profile.completedLevels.includes(activeLevel)}
          hintShown={hintedLevels.includes(activeLevel)}
          onExit={() => setActiveLevel(null)}
          onSolved={onPuzzleSolved}
          onNext={continueToNextLevel}
          onRequestHint={requestHint}
        />
      )}
      {adMode && <AdPreview mode={adMode} onComplete={completeAd} onClose={() => setAdMode(null)} />}
      {showWelcome && (
        <WelcomeModal
          onGuest={continueAsGuest}
          onGoogle={continueWithGoogle}
          cloudConfigured={isCloudConfigured}
        />
      )}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
