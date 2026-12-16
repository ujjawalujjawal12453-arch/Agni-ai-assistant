import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bell, CalendarDays,
  CheckCircle2, ChevronDown, CircleHelp, Clock3, Coins, Download, Gift, Grid2X2,
  LayoutDashboard, Megaphone, RefreshCw, Search, ShieldCheck, Sparkles, Target,
  UsersRound, Zap,
} from 'lucide-react';
import { fetchAdminMetrics, supabase } from '../lib/supabase.js';

const demoMetrics = {
  total_players: 32840,
  active_now: 1286,
  daily_active: 6240,
  monthly_active: 24891,
  previous_month_active: 21914,
  pwa_installs: 8640,
  levels_completed: 39218,
  rewards_claimed: 3296,
  referrals_credited: 2140,
};

const chartSamples = {
  '7D': [
    { label: 'Mon', active: 940, installs: 92 }, { label: 'Tue', active: 1220, installs: 135 },
    { label: 'Wed', active: 1090, installs: 110 }, { label: 'Thu', active: 1450, installs: 168 },
    { label: 'Fri', active: 1280, installs: 150 }, { label: 'Sat', active: 1710, installs: 204 },
    { label: 'Sun', active: 1860, installs: 231 },
  ],
  '30D': [
    { label: '1', active: 740, installs: 80 }, { label: '5', active: 950, installs: 94 },
    { label: '9', active: 880, installs: 102 }, { label: '13', active: 1150, installs: 117 },
    { label: '17', active: 1320, installs: 146 }, { label: '21', active: 1280, installs: 150 },
    { label: '25', active: 1570, installs: 183 }, { label: '30', active: 1860, installs: 231 },
  ],
  '90D': [
    { label: 'Oct 1', active: 530, installs: 46 }, { label: 'Oct 12', active: 640, installs: 55 },
    { label: 'Oct 23', active: 790, installs: 77 }, { label: 'Nov 3', active: 880, installs: 102 },
    { label: 'Nov 14', active: 1120, installs: 121 }, { label: 'Nov 25', active: 1190, installs: 143 },
    { label: 'Dec 6', active: 1520, installs: 181 }, { label: 'Dec 16', active: 1860, installs: 231 },
  ],
};

const demoActivity = [
  { event_type: 'level_complete', level_id: 12, created_at: new Date(Date.now() - 28_000).toISOString() },
  { event_type: 'daily_reward_claim', created_at: new Date(Date.now() - 91_000).toISOString() },
  { event_type: 'session_start', created_at: new Date(Date.now() - 198_000).toISOString() },
  { event_type: 'referral_credited', created_at: new Date(Date.now() - 306_000).toISOString() },
];

const playerSamples = [
  { name: 'Aanya S.', initials: 'AS', joined: 'Today, 10:42', level: 8, coins: 1_280, status: 'Active now', tone: 'tone-lilac' },
  { name: 'Kabir M.', initials: 'KM', joined: 'Today, 10:31', level: 12, coins: 2_450, status: 'Active now', tone: 'tone-sky' },
  { name: 'Ishita R.', initials: 'IR', joined: 'Today, 09:58', level: 5, coins: 840, status: 'Online 4m ago', tone: 'tone-peach' },
  { name: 'Dev P.', initials: 'DP', joined: 'Yesterday, 21:16', level: 23, coins: 5_125, status: 'Online 18m ago', tone: 'tone-mint' },
  { name: 'Riya K.', initials: 'RK', joined: 'Yesterday, 18:03', level: 16, coins: 3_100, status: 'Offline', tone: 'tone-rose' },
];

const adminNav = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'players', label: 'Players', icon: UsersRound },
  { id: 'content', label: 'Puzzle content', icon: Grid2X2 },
  { id: 'monetization', label: 'Ads & rewards', icon: Megaphone },
];

function Count({ value }) {
  return <>{Number(value ?? 0).toLocaleString('en-IN')}</>;
}

function AdminSidebar({ activeTab, onTabChange, onBack }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand"><span className="brand-mark"><Sparkles size={18} strokeWidth={2.5} /></span><span className="admin-brand-copy">mindmint<span>STUDIO</span></span></div>
      <div className="admin-workspace"><span className="workspace-monogram">M</span><span><strong>Mindmint Puzzle Club</strong><small>Workspace · India</small></span><ChevronDown size={14} /></div>
      <span className="admin-nav-caption">WORKSPACE</span>
      <nav className="admin-nav" aria-label="Admin navigation">
        {adminNav.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`admin-nav-link ${activeTab === id ? 'admin-nav-link-active' : ''}`} onClick={() => onTabChange(id)}>
            <Icon size={17} strokeWidth={1.9} /><span>{label}</span>{id === 'players' && <span className="admin-nav-count">50</span>}
          </button>
        ))}
      </nav>
      <div className="admin-sidebar-note"><span className="admin-note-icon"><ShieldCheck size={16} /></span><strong>Admin access</strong><small>Live reports are visible to authorized admins only.</small></div>
      <div className="admin-sidebar-bottom">
        <button className="admin-back-button" onClick={onBack}><ArrowLeft size={16} /><span>Back to game</span></button>
        <div className="admin-profile"><span className="admin-profile-avatar">A</span><span><strong>Studio admin</strong><small>Owner access</small></span><ChevronDown size={14} /></div>
      </div>
    </aside>
  );
}

function AdminTopbar({ title, statusLabel, onRefresh, onExport, updatedAt }) {
  return (
    <header className="admin-topbar">
      <div className="admin-breadcrumb"><span>Mindmint Studio</span><span>/</span><strong>{title}</strong></div>
      <div className="admin-topbar-actions">
        <span className={`admin-data-badge ${statusLabel === 'LIVE DATA' ? 'admin-data-live' : ''}`}><i />{statusLabel}</span>
        <button className="admin-icon-button" onClick={onRefresh} title="Refresh report" aria-label="Refresh report"><RefreshCw size={17} /></button>
        <button className="admin-export-button" onClick={onExport}><Download size={15} /> Export report</button>
        <div className="admin-topbar-divider" />
        <button className="admin-notification-button" aria-label="Notifications"><Bell size={17} /><i /></button>
        <span className="admin-small-avatar">A</span>
      </div>
      <div className="admin-mobile-status"><span className={`admin-data-badge ${statusLabel === 'LIVE DATA' ? 'admin-data-live' : ''}`}><i />{statusLabel}</span></div>
      <span className="admin-last-updated">Updated {updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
    </header>
  );
}

function LineChart({ series, live }) {
  const width = 720;
  const height = 230;
  const pad = { top: 18, right: 18, bottom: 30, left: 38 };
  const values = series.map((item) => item.active);
  const max = Math.max(...values, 5) * 1.16;
  const min = 0;
  const xAt = (index) => pad.left + (index * (width - pad.left - pad.right)) / Math.max(series.length - 1, 1);
  const yAt = (value) => pad.top + ((max - value) / (max - min)) * (height - pad.top - pad.bottom);
  const path = series.map((item, index) => `${index === 0 ? 'M' : 'L'} ${xAt(index)} ${yAt(item.active)}`).join(' ');
  const areaPath = `${path} L ${xAt(series.length - 1)} ${height - pad.bottom} L ${xAt(0)} ${height - pad.bottom} Z`;
  const gridY = [0, 1, 2, 3].map((line) => pad.top + line * ((height - pad.top - pad.bottom) / 3));

  return (
    <div className="analytics-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="analytics-chart" role="img" aria-label="Daily active players chart">
        <defs><linearGradient id="active-area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7165ed" stopOpacity=".20" /><stop offset="100%" stopColor="#7165ed" stopOpacity="0" /></linearGradient></defs>
        {gridY.map((y, index) => <g key={y}><line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#edf0f5" strokeDasharray={index === 3 ? '0' : '4 5'} /><text x="0" y={y + 4} className="chart-axis-label">{Math.round((max - (index * max) / 3) / 100) / 10}k</text></g>)}
        <path d={areaPath} fill="url(#active-area-fill)" />
        <path d={path} fill="none" stroke="#7568ed" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {series.map((item, index) => <g key={item.label}><circle cx={xAt(index)} cy={yAt(item.active)} r="4.2" fill="#fff" stroke="#7568ed" strokeWidth="2.5" /><text x={xAt(index)} y={height - 6} textAnchor="middle" className="chart-axis-label">{item.label}</text></g>)}
      </svg>
      <div className="chart-tooltip-hint"><span className="chart-legend-dot" /> Daily active players {live && <em>· live</em>}</div>
    </div>
  );
}

function MetricCard({ icon: Icon, title, value, change, caption, tone, trend = 'up' }) {
  return (
    <article className="admin-metric-card">
      <div className={`admin-metric-icon ${tone}`}><Icon size={18} strokeWidth={2} /></div>
      <div className="admin-metric-title"><span>{title}</span><button aria-label={`${title} information`} title={caption}><CircleHelp size={14} /></button></div>
      <strong className="admin-metric-value">{value}</strong>
      <div className="admin-metric-bottom"><span className={`metric-trend ${trend === 'down' ? 'metric-trend-down' : ''}`}>{trend === 'down' ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{change}</span><span>{caption}</span></div>
    </article>
  );
}

function ActivityList({ events, demo }) {
  const getItem = (event) => {
    if (event.event_type === 'level_complete') return { title: `A player solved level ${event.level_id ?? ''}`, icon: Target, tone: 'activity-violet' };
    if (event.event_type === 'daily_reward_claim') return { title: 'Daily coin reward claimed', icon: Gift, tone: 'activity-peach' };
    if (event.event_type === 'referral_credited') return { title: 'A referral reward was credited', icon: UsersRound, tone: 'activity-mint' };
    if (event.event_type === 'pwa_install') return { title: 'A player installed the web app', icon: Download, tone: 'activity-blue' };
    return { title: 'A player started a session', icon: Zap, tone: 'activity-violet' };
  };
  const rows = events.length ? events : demoActivity;
  return (
    <div className="activity-list">
      {rows.slice(0, 5).map((event, index) => {
        const item = getItem(event);
        const Icon = item.icon;
        return <div className="activity-row" key={`${event.id ?? event.created_at}-${index}`}><span className={`activity-icon ${item.tone}`}><Icon size={15} /></span><span className="activity-copy"><strong>{item.title}</strong><small>{event.created_at ? timeAgo(event.created_at) : 'just now'}</small></span><span className="activity-row-dot" />{demo && index === 0 && <span className="activity-sample-tag">SAMPLE</span>}</div>;
      })}
    </div>
  );
}

function timeAgo(value) {
  const delta = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (delta < 60) return `${delta}s ago`;
  if (delta < 3600) return `${Math.floor(delta / 60)}m ago`;
  if (delta < 86400) return `${Math.floor(delta / 3600)}h ago`;
  return `${Math.floor(delta / 86400)}d ago`;
}

function Overview({ metrics, live, range, setRange, activities }) {
  const monthlyDelta = metrics.previous_month_active ? ((metrics.monthly_active - metrics.previous_month_active) / metrics.previous_month_active) * 100 : 0;
  const rangeDays = range === '7D' ? 7 : range === '30D' ? 30 : 90;
  const dailyActivity = Array.isArray(metrics.daily_activity) ? metrics.daily_activity.slice(-rangeDays) : [];
  const samplingStep = Math.max(1, Math.ceil(dailyActivity.length / 8));
  const sampledActivity = range === '7D'
    ? dailyActivity
    : dailyActivity.filter((item, index) => index % samplingStep === 0 || index === dailyActivity.length - 1).slice(-8);
  const chartSeries = live && sampledActivity.length
    ? sampledActivity.map((item) => ({
      label: new Date(item.day).toLocaleDateString('en-IN', range === '7D' ? { weekday: 'short' } : { month: 'short', day: 'numeric' }),
      active: Number(item.active ?? 0),
      installs: 0,
    }))
    : chartSamples[range];

  return (
    <div className="admin-view admin-overview-view">
      <div className="admin-page-heading"><div><span className="eyebrow-label">YOUR GAME, AT A GLANCE</span><h1>Mindmint at a glance.</h1><p>Here’s how the puzzle club is doing. Keep the curiosity going.</p></div><div className="admin-date-filter"><CalendarDays size={15} /><span>Last {range === '7D' ? '7 days' : range === '30D' ? '30 days' : '90 days'}</span><ChevronDown size={14} /></div></div>
      {!live && <div className="admin-preview-banner"><span className="preview-banner-icon"><Sparkles size={16} /></span><span><strong>Sample dashboard preview.</strong> Numbers are illustrative; connect Supabase and sign in with an admin role to show real reports.</span><span className="preview-banner-tag">DEMO DATA</span></div>}
      {live && <div className="admin-live-banner"><span className="live-pulse" /><span><strong>Live reports are connected.</strong> Player activity refreshes from your Supabase project.</span></div>}
      <div className="admin-metrics-grid">
        <MetricCard icon={Activity} title="Active right now" value={<Count value={metrics.active_now} />} change="+8.4%" caption="vs. previous period" tone="metric-tone-violet" />
        <MetricCard icon={UsersRound} title="Monthly active players" value={<Count value={metrics.monthly_active} />} change={`${monthlyDelta >= 0 ? '+' : ''}${monthlyDelta.toFixed(1)}%`} caption="vs. last month" tone="metric-tone-blue" />
        <MetricCard icon={Download} title="PWA installs" value={<Count value={metrics.pwa_installs} />} change="+12.6%" caption="Web app install events" tone="metric-tone-peach" />
        <MetricCard icon={Target} title="Puzzles completed" value={<Count value={metrics.levels_completed} />} change="+16.2%" caption="All-time level solves" tone="metric-tone-mint" />
      </div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel analytics-panel">
          <div className="admin-panel-heading"><div><span className="eyebrow-label">PLAYER ACTIVITY</span><h2>Little minds, big momentum.</h2><p>Unique daily players across your game.</p></div><div className="range-switcher">{['7D', '30D', '90D'].map((item) => <button key={item} className={range === item ? 'range-active' : ''} onClick={() => setRange(item)}>{item}</button>)}</div></div>
          <LineChart series={chartSeries} live={live && range === '7D'} />
          <div className="analytics-bottom-stats"><span><i className="analytics-dot analytics-dot-violet" />Current month <strong><Count value={metrics.monthly_active} /></strong></span><span><i className="analytics-dot analytics-dot-soft" />Previous month <strong><Count value={metrics.previous_month_active} /></strong></span><span className="analytics-growth"><ArrowUpRight size={14} />{monthlyDelta.toFixed(1)}% growth</span></div>
        </section>
        <section className="admin-panel activity-panel">
          <div className="admin-panel-heading activity-panel-heading"><div><span className="eyebrow-label">THE LATEST</span><h2>Recent activity</h2></div><span className={`activity-feed-status ${live ? 'feed-status-live' : ''}`}><i />{live ? 'LIVE' : 'SAMPLE'}</span></div>
          <ActivityList events={activities} demo={!live} />
          <div className="activity-panel-footer"><span><Clock3 size={13} /> {live ? 'Streaming new player events' : 'Example events for preview only'}</span><button title="Activity details" aria-label="Activity details"><ArrowRight size={15} /></button></div>
        </section>
      </div>
      <div className="admin-bottom-grid">
        <section className="admin-panel growth-panel"><div className="admin-panel-heading"><div><span className="eyebrow-label">COMMUNITY SNAPSHOT</span><h2>Growing together</h2></div><span className="growth-panel-icon"><UsersRound size={18} /></span></div><div className="community-stat-row"><span className="community-number"><Count value={metrics.total_players} /></span><span className="community-copy"><strong>Total players</strong><small>All registered puzzle minds</small></span><span className="community-trend"><ArrowUpRight size={14} /> 14.2%</span></div><div className="community-progress-label"><span>Daily active players</span><strong><Count value={metrics.daily_active} /></strong></div><div className="community-progress-track"><span style={{ width: `${Math.min(100, (metrics.daily_active / Math.max(metrics.monthly_active, 1)) * 100)}%` }} /></div><div className="community-footnote"><span><span className="live-pulse" />Active in the last 5 minutes</span><span>{live ? 'Live from presence' : 'Sample metric'}</span></div></section>
        <section className="admin-panel reward-report-panel"><div className="admin-panel-heading"><div><span className="eyebrow-label">REWARDS THAT BRING THEM BACK</span><h2>Goodwill, in numbers.</h2></div><span className="reward-report-icon"><Gift size={18} /></span></div><div className="reward-stat-grid"><div><span className="reward-stat-icon reward-stat-coins"><Coins size={16} /></span><strong><Count value={metrics.rewards_claimed} /></strong><small>Daily rewards claimed</small></div><div><span className="reward-stat-icon reward-stat-gift"><Gift size={16} /></span><strong><Count value={metrics.referrals_credited} /></strong><small>Referrals credited</small></div></div><div className="reward-report-note"><Sparkles size={14} /><span>One daily video reward per player · 50 Mint coins</span></div></section>
      </div>
      <div className="admin-footnote"><span><CircleHelp size={14} /> PWA installs are web-app installs, not Google Play downloads. Connect Play Console for store download reports.</span><span>Mindmint Studio · Private analytics</span></div>
    </div>
  );
}

function PlayersPage({ metrics, live }) {
  const [search, setSearch] = useState('');
  const filtered = playerSamples.filter((player) => `${player.name} ${player.status}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="admin-view">
      <div className="admin-page-heading"><div><span className="eyebrow-label">YOUR COMMUNITY</span><h1>Players</h1><p>Understand who’s showing up for their daily mind reset.</p></div><div className="players-total-pill"><UsersRound size={16} /><strong><Count value={metrics.total_players} /></strong><span>total players</span></div></div>
      {!live && <div className="admin-preview-banner"><span className="preview-banner-icon"><Sparkles size={16} /></span><span><strong>Sample player list.</strong> Connect and authorize your Supabase admin account to load real player reports.</span><span className="preview-banner-tag">DEMO DATA</span></div>}
      <div className="player-table-summary"><div className="player-table-summary-card"><span className="summary-label">Active now</span><strong><Count value={metrics.active_now} /></strong><span className="summary-good"><span className="live-pulse" />Active in the last 5 min</span></div><div className="player-table-summary-card"><span className="summary-label">Monthly active</span><strong><Count value={metrics.monthly_active} /></strong><span className="summary-note">Unique players this month</span></div><div className="player-table-summary-card"><span className="summary-label">PWA installs</span><strong><Count value={metrics.pwa_installs} /></strong><span className="summary-note">Store downloads not included</span></div></div>
      <section className="admin-panel players-table-panel"><div className="admin-panel-heading"><div><span className="eyebrow-label">PLAYER DIRECTORY</span><h2>Directory preview</h2></div><label className="admin-search-box"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search players" /></label></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PLAYER</th><th>JOINED</th><th>LEVEL</th><th>MINT COINS</th><th>STATUS</th></tr></thead><tbody>{filtered.map((player) => <tr key={player.name}><td><span className={`table-avatar ${player.tone}`}>{player.initials}</span><strong>{player.name}</strong></td><td>{player.joined}</td><td><span className="table-level-badge">{String(player.level).padStart(2, '0')}</span></td><td><span className="table-coins"><Coins size={14} />{player.coins.toLocaleString('en-IN')}</span></td><td><span className={`player-status ${player.status === 'Active now' ? 'player-status-active' : ''}`}><i />{player.status}</span></td></tr>)}</tbody></table></div><div className="table-bottom-note"><span>{live ? 'Secure admin summary connected. Names shown here are demo entries until a protected player directory is enabled.' : 'Illustrative player rows only — no personal data is being collected in this preview.'}</span><button>Showing 5 entries <ChevronDown size={13} /></button></div></section>
    </div>
  );
}

function ContentPage({ metrics }) {
  return (
    <div className="admin-view content-admin-view">
      <div className="admin-page-heading"><div><span className="eyebrow-label">MAKE ROOM FOR MORE AHA MOMENTS</span><h1>Puzzle content</h1><p>Your first chapter is ready to keep curious minds moving.</p></div><span className="content-version-tag"><Sparkles size={15} /> CHAPTER 01</span></div>
      <section className="content-chapter-card"><div className="chapter-card-art"><span className="chapter-art-tile chapter-tile-one"><Sparkles size={19} /></span><span className="chapter-art-tile chapter-tile-two">?</span><span className="chapter-art-tile chapter-tile-three"><Target size={17} /></span><span className="chapter-art-star">✦</span></div><div className="chapter-card-copy"><span className="eyebrow-label">THE WARM-UP</span><h2>50 chances to think different.</h2><p>A mix of number patterns, riddles, word play, and quick logic. Build on this first set with each update.</p><div className="chapter-tag-row"><span>Number patterns</span><span>Riddles</span><span>Word play</span><span>Quick logic</span></div></div><div className="chapter-completion"><span>COMPLETED</span><strong><Count value={metrics.levels_completed} /></strong><small>puzzles solved</small></div></section>
      <div className="content-stats-grid"><article className="admin-panel content-stat-panel"><span className="content-stat-icon content-icon-lilac"><Grid2X2 size={18} /></span><strong>50</strong><span>Live puzzle levels</span><small>Levels 01–50 · Chapter one</small></article><article className="admin-panel content-stat-panel"><span className="content-stat-icon content-icon-peach"><Target size={18} /></span><strong>4</strong><span>Puzzle categories</span><small>Mixed for a varied daily play</small></article><article className="admin-panel content-stat-panel"><span className="content-stat-icon content-icon-mint"><Coins size={18} /></span><strong>25</strong><span>Coins per first solve</span><small>One-time reward per level</small></article></div>
      <section className="admin-panel next-chapter-panel"><span className="next-chapter-icon"><Zap size={19} /></span><div><span className="eyebrow-label">A NOTE FOR YOUR NEXT UPDATE</span><h2>Chapter two: more than 50?</h2><p>Keep level definitions in <code>src/data/puzzles.js</code>. The app locks future levels until you add them to the next release.</p></div><span className="next-chapter-badge">COMING SOON</span></section>
      <div className="admin-footnote"><span><CircleHelp size={14} /> Reward amounts are in-game demo values. Keep them server-verified for a production launch.</span><span>Content version · 1.0.0</span></div>
    </div>
  );
}

function MonetizationPage() {
  const adsClient = import.meta.env.VITE_ADSENSE_CLIENT?.trim();
  const slot = import.meta.env.VITE_ADSENSE_HOME_SLOT?.trim();
  const connected = Boolean(adsClient && slot);
  const rows = [
    { title: 'Login interstitial', description: 'Shown after a player enters the game.', status: 'Preview only', icon: Zap, tone: 'ad-placement-violet' },
    { title: 'Level-complete banner', description: 'A quiet display slot after a puzzle is solved.', status: connected ? 'AdSense configured' : 'Publisher ID needed', icon: Grid2X2, tone: 'ad-placement-blue' },
    { title: 'Daily rewarded video', description: 'One optional video a day for 50 Mint coins.', status: 'Rewarded adapter needed', icon: Gift, tone: 'ad-placement-peach' },
    { title: 'Hint rewarded video', description: 'A verified video unlocks one clue for a level.', status: 'Rewarded adapter needed', icon: Sparkles, tone: 'ad-placement-mint' },
  ];
  return (
    <div className="admin-view monetization-view">
      <div className="admin-page-heading"><div><span className="eyebrow-label">KEEP IT FAIR, KEEP IT BRIGHT</span><h1>Ads &amp; rewards</h1><p>See every ad placement and the reward rules behind it.</p></div><span className={`ads-connection-pill ${connected ? 'ads-connected' : ''}`}><i />{connected ? 'Publisher configured' : 'Preview mode'}</span></div>
      <section className="ad-setup-banner"><div className="ad-setup-logo"><span>G</span></div><div><span className="eyebrow-label">GOOGLE AD INVENTORY</span><h2>{connected ? 'AdSense banner slot is configured.' : 'Google ad slots are ready to connect.'}</h2><p>Display banners can use AdSense. Rewarded web video needs Google Ad Manager rewarded inventory; native Android needs the AdMob SDK.</p></div><span className="ad-setup-status">{connected ? 'CLIENT + SLOT SET' : 'NEEDS SETUP'}</span></section>
      <div className="admin-ad-placement-list">{rows.map(({ title, description, status, icon: Icon, tone }) => <article className="admin-panel ad-placement-row" key={title}><span className={`ad-placement-icon ${tone}`}><Icon size={18} /></span><span className="ad-placement-copy"><strong>{title}</strong><small>{description}</small></span><span className="ad-placement-status"><i className={status.includes('configured') ? 'status-good' : ''} />{status}</span><ChevronDown size={15} className="ad-placement-chevron" /></article>)}</div>
      <section className="admin-panel reward-rules-panel"><div className="admin-panel-heading"><div><span className="eyebrow-label">REWARD RULES</span><h2>Small rewards. Clear limits.</h2></div><span className="reward-rules-icon"><ShieldCheck size={18} /></span></div><div className="reward-rule-grid"><div><span className="rule-number">01</span><strong>Daily video reward</strong><small>50 coins · once per player per day</small></div><div><span className="rule-number">02</span><strong>Hint unlock</strong><small>One ad unlocks one clue per level</small></div><div><span className="rule-number">03</span><strong>First puzzle solve</strong><small>25 coins · once per level</small></div><div><span className="rule-number">04</span><strong>Verified referral</strong><small>100 coins after the friend’s first solve</small></div></div></section>
      <div className="ad-policy-note"><span><CircleHelp size={15} /></span><p><strong>Important:</strong> This preview does not serve a live ad or validate a watch. Before launch, connect an approved Google account, add consent/privacy flows, and award coins only after a verified rewarded-ad callback.</p></div>
    </div>
  );
}

export function AdminDashboard({ activeTab, onTabChange, onBack }) {
  const [realMetrics, setRealMetrics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [range, setRange] = useState('7D');
  const [updatedAt, setUpdatedAt] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0);
  const live = Boolean(realMetrics);
  const metrics = useMemo(() => ({ ...demoMetrics, ...(realMetrics ?? {}) }), [realMetrics]);
  const currentTitle = adminNav.find((item) => item.id === activeTab)?.label ?? 'Overview';

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const refresh = async () => {
      const data = await fetchAdminMetrics();
      if (!active) return;
      setRealMetrics(data);
      if (data) {
        const { data: recentEvents } = await supabase.from('player_events').select('id,event_type,level_id,created_at').order('created_at', { ascending: false }).limit(5);
        if (active && recentEvents) setActivities(recentEvents);
      } else {
        setActivities([]);
      }
      setUpdatedAt(new Date());
    };
    refresh();
    const channel = supabase.channel('mindmint-admin-player-events').on(
      'postgres_changes', { event: '*', schema: 'public', table: 'player_events' }, refresh,
    ).subscribe();
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [refreshKey]);

  function exportReport() {
    const rows = [
      ['metric', 'value'],
      ['active_now', metrics.active_now],
      ['monthly_active_players', metrics.monthly_active],
      ['previous_month_active_players', metrics.previous_month_active],
      ['total_players', metrics.total_players],
      ['pwa_installs', metrics.pwa_installs],
      ['puzzles_completed', metrics.levels_completed],
      ['daily_rewards_claimed', metrics.rewards_claimed],
      ['referrals_credited', metrics.referrals_credited],
      ['data_source', live ? 'supabase' : 'demo_sample'],
    ].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([rows], { type: 'text/csv;charset=utf-8' }));
    link.download = 'mindmint-admin-report.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="admin-app">
      <AdminSidebar activeTab={activeTab} onTabChange={onTabChange} onBack={onBack} />
      <div className="admin-main-column">
        <AdminTopbar
          title={currentTitle}
          statusLabel={live ? 'LIVE DATA' : 'SAMPLE PREVIEW'}
          onRefresh={() => { setUpdatedAt(new Date()); setRefreshKey((value) => value + 1); }}
          onExport={exportReport}
          updatedAt={updatedAt}
        />
        <main className="admin-main-content">
          {activeTab === 'overview' && <Overview metrics={metrics} live={live} range={range} setRange={setRange} activities={activities} />}
          {activeTab === 'players' && <PlayersPage metrics={metrics} live={live} />}
          {activeTab === 'content' && <ContentPage metrics={metrics} />}
          {activeTab === 'monetization' && <MonetizationPage />}
        </main>
        <footer className="admin-footer"><span>Mindmint Studio <i /> admin workspace</span><span><ShieldCheck size={13} /> Secure analytics preview</span></footer>
      </div>
    </div>
  );
}
