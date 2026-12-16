import React from 'react';
import {
  ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronRight, CircleHelp, Coins,
  Crown, Gift, LockKeyhole, Share2, Sparkles, Star, Target, Trophy, Users, Zap,
} from 'lucide-react';
import { puzzles } from '../data/puzzles.js';

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow-label">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function MiniLevel({ level, state, onClick }) {
  const puzzle = puzzles[level - 1];
  const completed = state === 'complete';
  const locked = state === 'locked';
  return (
    <button className={`mini-level ${completed ? 'mini-level-done' : ''} ${state === 'current' ? 'mini-level-current' : ''} ${locked ? 'mini-level-locked' : ''}`} onClick={onClick} disabled={locked}>
      <span className="mini-level-number">{completed ? <Check size={17} strokeWidth={2.7} /> : locked ? <LockKeyhole size={15} /> : String(level).padStart(2, '0')}</span>
      <span className="mini-level-name">{level === 1 ? 'Warm-up' : puzzle.category.split(' ')[0]}</span>
      {state === 'current' && <span className="mini-level-today">UP NEXT</span>}
    </button>
  );
}

function HeroArtwork() {
  return (
    <div className="hero-artwork" aria-hidden="true">
      <div className="art-orbit art-orbit-one" />
      <div className="art-orbit art-orbit-two" />
      <div className="art-spark art-spark-one"><Sparkles size={17} /></div>
      <div className="art-spark art-spark-two"><Star size={14} fill="currentColor" /></div>
      <div className="art-puzzle-card">
        <div className="art-puzzle-grid">
          <span className="art-tile art-tile-lilac"><Sparkles size={19} /></span>
          <span className="art-tile art-tile-peach"><Target size={17} /></span>
          <span className="art-tile art-tile-yellow"><span>?</span></span>
          <span className="art-tile art-tile-mint"><Zap size={17} fill="currentColor" /></span>
        </div>
        <div className="art-card-caption"><span /><span /><span /></div>
      </div>
      <div className="art-coin-stack"><Coins size={21} /><span>+25</span></div>
      <div className="art-sticker"><span>LEVEL</span><strong>08</strong></div>
      <div className="art-star-burst">✦</div>
    </div>
  );
}

export function HomeView({ profile, nextLevel, progressPercent, onPlay, onOpenLevel, onNavigate, onDaily, dailyClaimed, highestUnlocked }) {
  const doneCount = profile.completedLevels.length;
  const start = Math.max(1, Math.min(nextLevel - 3, 46));
  const featuredLevels = Array.from({ length: 5 }, (_, index) => start + index);

  return (
    <div className="player-view home-view">
      <div className="home-intro">
        <div>
          <span className="eyebrow-label">YOUR DAILY MIND RESET</span>
          <h1>Good things happen<br className="desktop-break" /> when you <span>think different.</span></h1>
          <p>Hey {profile.name}, ready for a little “aha!” moment?</p>
        </div>
        <div className="home-date-badge"><span className="date-badge-icon"><Sparkles size={17} /></span><span><strong>Small steps,</strong><small>brilliant brain.</small></span></div>
      </div>

      <section className="hero-card">
        <div className="hero-copy">
          <div className="hero-pill"><span className="live-pulse" /> TODAY’S SPARK <span className="hero-pill-divider">/</span> LEVEL {String(nextLevel).padStart(2, '0')}</div>
          <h2>A little focus.<br />A big <em>aha.</em></h2>
          <p>Your next puzzle is waiting. Pick up right where your curiosity left off.</p>
          <button className="button button-bright" onClick={onPlay}>Continue your journey <ArrowRight size={17} /></button>
          <div className="hero-proof"><div className="avatar-stack"><span>A</span><span>M</span><span>R</span><span>+</span></div><span><strong>2.4k minds</strong> played a puzzle today</span></div>
        </div>
        <HeroArtwork />
        <div className="hero-grain" />
      </section>

      <div className="quick-stats-grid">
        <article className="quick-stat-card">
          <div className="quick-stat-icon quick-stat-flame"><span><span>✦</span></span></div>
          <div className="quick-stat-copy"><span>Current streak</span><strong>4 <small>days</small></strong><em className="stat-positive"><ArrowUpRight size={13} /> You’re on a roll</em></div>
          <div className="streak-mini-bars"><i /><i /><i /><i /><i /><i /><i /></div>
        </article>
        <article className="quick-stat-card">
          <div className="quick-stat-icon quick-stat-level"><Target size={20} /></div>
          <div className="quick-stat-copy"><span>Puzzles solved</span><strong>{doneCount} <small>/ 50</small></strong><em>{progressPercent}% of your first chapter</em></div>
          <div className="mini-ring" style={{ '--ring-progress': `${progressPercent}%` }}><span>{progressPercent}<small>%</small></span></div>
        </article>
        <article className="quick-stat-card">
          <div className="quick-stat-icon quick-stat-coins"><Coins size={20} /></div>
          <div className="quick-stat-copy"><span>Mint coins</span><strong>{profile.coins.toLocaleString('en-IN')}</strong><em>Ready for a little reward</em></div>
          <span className="coin-stat-decoration">✦</span>
        </article>
      </div>

      <div className="home-section-grid">
        <section className="home-panel journey-panel">
          <div className="panel-heading">
            <div><span className="eyebrow-label">50 PUZZLES · ONE BRIGHTER YOU</span><h3>Your puzzle path</h3><p>Little wins add up to a brilliant streak.</p></div>
            <button className="text-button" onClick={() => onNavigate('levels')}>See all 50 <ArrowRight size={15} /></button>
          </div>
          <div className="path-progress-row"><span><strong>Chapter one</strong> · The warm-up</span><span>{doneCount} of 50 solved</span></div>
          <div className="path-progress-track"><span style={{ width: `${Math.max(5, progressPercent)}%` }} /></div>
          <div className="mini-levels-row">
            {featuredLevels.map((level) => {
              const state = profile.completedLevels.includes(level) ? 'complete' : level === nextLevel ? 'current' : level > highestUnlocked ? 'locked' : 'open';
              return <MiniLevel key={level} level={level} state={state} onClick={() => onOpenLevel(level)} />;
            })}
          </div>
          <div className="journey-footnote"><span className="journey-footnote-mark"><Sparkles size={14} /></span><span>One puzzle a day keeps your curiosity in play.</span><span className="journey-footnote-stamp">MINDMINT · 01</span></div>
        </section>

        <section className="daily-reward-card">
          <div className="daily-card-top"><span className="daily-overline"><span className="daily-live-dot" /> DAILY TREAT</span><span className="daily-card-day">{new Date().toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase()}</span></div>
          <div className="daily-coin-illustration"><span className="daily-coin-halo" /><span className="daily-coin-main"><Coins size={29} /></span><span className="daily-coin-spark daily-coin-spark-a">✦</span><span className="daily-coin-spark daily-coin-spark-b">✧</span></div>
          <div className="daily-card-copy"><h3>A little bonus<br />for showing up.</h3><p>Watch one short ad and get <strong>50 Mint coins.</strong></p></div>
          <button className={`button ${dailyClaimed ? 'button-muted' : 'button-dark'}`} onClick={onDaily} disabled={dailyClaimed}>
            {dailyClaimed ? <><CheckCircle2 size={16} /> Claimed for today</> : <>Watch &amp; collect <ArrowRight size={16} /></>}
          </button>
          <span className="daily-card-disclaimer">Once a day · Ads shown in demo mode</span>
        </section>
      </div>

      <section className="invite-banner">
        <div className="invite-banner-art"><span className="invite-gift-wrap"><Gift size={25} /></span><span className="invite-mini-spark">✦</span><span className="invite-mini-circle" /></div>
        <div className="invite-banner-copy"><span className="eyebrow-label">GOOD THINKING IS BETTER TOGETHER</span><h3>Bring a friend. Both get a little brighter.</h3><p>Share your invite code and earn 100 coins when they finish their first puzzle.</p></div>
        <button className="button button-outline" onClick={() => onNavigate('rewards')}>Invite &amp; earn <ArrowRight size={16} /></button>
      </section>

      <div className="home-bottom-note"><span><Sparkles size={15} /> New puzzles arrive with every chapter.</span><button onClick={() => onNavigate('leaderboard')}>See today’s players <ArrowRight size={14} /></button></div>
    </div>
  );
}

export function LevelsView({ profile, nextLevel, highestUnlocked, onPlay }) {
  return (
    <div className="player-view levels-view">
      <PageHeading
        eyebrow="THE FIRST CHAPTER · 50 LEVELS"
        title="Your puzzle path"
        description="Every solved puzzle opens another little door. Can you reach level 50?"
        action={<div className="levels-complete-pill"><CheckCircle2 size={16} /><strong>{profile.completedLevels.length}</strong><span>solved</span></div>}
      />
      <div className="levels-summary-card">
        <div className="levels-summary-icon"><Sparkles size={22} /></div>
        <div className="levels-summary-copy"><span>CHAPTER ONE · THE WARM-UP</span><strong>{profile.completedLevels.length} of 50 puzzles complete</strong><small>Complete level {nextLevel} to unlock your next challenge.</small></div>
        <div className="levels-summary-meter"><div className="path-progress-track"><span style={{ width: `${Math.max(5, Math.round(profile.completedLevels.length / 50 * 100))}%` }} /></div><span>{Math.round(profile.completedLevels.length / 50 * 100)}% complete</span></div>
      </div>
      <div className="level-grid">
        {puzzles.map((puzzle) => {
          const completed = profile.completedLevels.includes(puzzle.id);
          const current = puzzle.id === nextLevel;
          const locked = puzzle.id > highestUnlocked;
          return (
            <button
              key={puzzle.id}
              className={`level-card ${completed ? 'level-card-completed' : ''} ${current ? 'level-card-current' : ''} ${locked ? 'level-card-locked' : ''}`}
              onClick={() => !locked && onPlay(puzzle.id)}
              disabled={locked}
            >
              <span className="level-card-top"><span className={`level-card-index ${completed ? 'level-card-index-done' : ''}`}>{completed ? <Check size={15} strokeWidth={3} /> : String(puzzle.id).padStart(2, '0')}</span>{locked ? <LockKeyhole size={15} /> : completed ? <CheckCircle2 size={16} /> : <ChevronRight size={16} />}</span>
              <span className="level-card-category">{puzzle.category}</span>
              <strong>{puzzle.id === 1 ? 'First spark' : puzzle.id === nextLevel ? 'Your next aha' : puzzle.category === 'Riddles' ? 'Riddle me this' : puzzle.category === 'Number patterns' ? 'Pattern party' : puzzle.category === 'Quick maths' ? 'Number nudge' : 'Think it through'}</strong>
              <span className={`level-difficulty difficulty-${puzzle.difficulty.toLowerCase()}`}><i />{puzzle.difficulty}</span>
              {current && <span className="level-current-ribbon">UP NEXT</span>}
            </button>
          );
        })}
      </div>
      <div className="chapter-coming-soon"><Sparkles size={17} /><span><strong>More chapters are on the way.</strong> This first release is your 50-level warm-up.</span></div>
    </div>
  );
}

function ReferralCard({ profile, onCopy }) {
  return (
    <section className="referral-card">
      <div className="referral-art"><div className="referral-sun" /><div className="referral-gift"><Gift size={29} /></div><span className="referral-art-star">✦</span></div>
      <div className="referral-content">
        <span className="eyebrow-label">A GOOD THING IS BETTER SHARED</span>
        <h3>Invite your favourite<br />thinking partner.</h3>
        <p>Your friend gets a warm welcome. You get <strong>100 coins</strong> when they solve their first puzzle.</p>
        <div className="referral-code-row"><span><small>YOUR INVITE CODE</small><strong>{profile.referralCode}</strong></span><button className="button button-light" onClick={onCopy}><Share2 size={16} /> Copy invite link</button></div>
      </div>
      <div className="referral-side-note"><span className="referral-side-icon"><Users size={20} /></span><strong>2,140</strong><span>friends invited<br />by our community</span><span className="referral-side-dots">✦ · ✧ · ✦</span></div>
    </section>
  );
}

export function RewardsView({ profile, dailyClaimed, onDaily, onCopy }) {
  return (
    <div className="player-view rewards-view">
      <PageHeading eyebrow="A LITTLE THANK-YOU FOR SHOWING UP" title="The good stuff" description="Earn Mint coins by playing, sharing, and coming back tomorrow." />
      <section className="rewards-wallet-card">
        <div className="wallet-copy"><span className="eyebrow-label">YOUR MINT WALLET</span><h2>{profile.coins.toLocaleString('en-IN')} <small>coins</small></h2><p>Every puzzle solved is a little win. Coins are just for fun — they have no cash value.</p></div>
        <div className="wallet-coin-art"><span className="wallet-coin-glow" /><span className="wallet-coin"><Coins size={32} /></span><span className="wallet-float-one">✦</span><span className="wallet-float-two">✧</span></div>
        <div className="wallet-stamp"><span>PLAY</span><strong>SMART</strong><span>FEEL BRIGHT</span></div>
      </section>
      <div className="rewards-method-grid">
        <article className="earn-method-card earn-daily-card"><div className="earn-method-icon"><Gift size={19} /></div><span className="earn-method-kicker">EVERY DAY</span><h3>Your daily treat</h3><p>Watch one rewarded ad to collect 50 coins. One a day keeps it special.</p><button className={`button ${dailyClaimed ? 'button-muted' : 'button-dark'}`} disabled={dailyClaimed} onClick={onDaily}>{dailyClaimed ? 'Claimed today' : 'Watch ad · get 50'} <ArrowRight size={16} /></button><span className="earn-method-note">Google ads shown as demo until connected</span></article>
        <article className="earn-method-card earn-puzzle-card"><div className="earn-method-icon"><Target size={19} /></div><span className="earn-method-kicker">EVERY LEVEL</span><h3>Keep solving</h3><p>Earn 25 coins the first time you crack each puzzle — there are 50 to start.</p><div className="earn-method-total"><span><Coins size={15} /> 25 coins</span><small>per new level</small></div></article>
        <article className="earn-method-card earn-hint-card"><div className="earn-method-icon"><CircleHelp size={19} /></div><span className="earn-method-kicker">WHEN YOU NEED A NUDGE</span><h3>Unlock a hint</h3><p>Watch a short rewarded ad when you want a little clue on your current puzzle.</p><div className="earn-method-total"><span><Sparkles size={15} /> One clue</span><small>per level</small></div></article>
      </div>
      <ReferralCard profile={profile} onCopy={onCopy} />
      <section className="rewards-fair-play"><span className="fair-play-icon"><ShieldCheckIcon /></span><span><strong>Fair play, always.</strong> Rewards are for in-game fun only. Invites are credited after a friend creates an account and completes their first puzzle.</span></section>
    </div>
  );
}

function ShieldCheckIcon() {
  return <CheckCircle2 size={20} />;
}

const players = [
  { name: 'Riya M.', city: 'Pune', level: 42, points: 4280, color: 'avatar-rose', initials: 'R' },
  { name: 'Kabir S.', city: 'Indore', level: 38, points: 3890, color: 'avatar-sky', initials: 'K' },
  { name: 'Ishita P.', city: 'Jaipur', level: 35, points: 3650, color: 'avatar-peach', initials: 'I' },
  { name: 'You · Aanya', city: 'Indore', level: 7, points: 1280, color: 'avatar-lilac', initials: 'A', current: true },
  { name: 'Dev A.', city: 'Mumbai', level: 6, points: 1110, color: 'avatar-mint', initials: 'D' },
];

export function LeaderboardView({ profile }) {
  const rows = players.map((player) => player.current ? { ...player, name: `You · ${profile.name}`, points: profile.coins } : player);
  return (
    <div className="player-view leaderboard-view">
      <PageHeading eyebrow="A LITTLE FRIENDLY SPARK" title="Today’s bright minds" description="A daily snapshot of players showing up for a small brain workout." action={<div className="leaderboard-period"><Sparkles size={15} /> TODAY</div>} />
      <div className="leaderboard-grid">
        <section className="leaderboard-main-card">
          <div className="leaderboard-card-heading"><div><span className="eyebrow-label">MINDMINT COMMUNITY</span><h3>Top puzzle solvers</h3></div><span className="leaderboard-live-badge"><i /> Updates daily</span></div>
          <div className="leaderboard-list">
            {rows.map((player, index) => (
              <div className={`leaderboard-row ${player.current ? 'leaderboard-row-current' : ''}`} key={player.name}>
                <span className={`rank-badge rank-${index + 1}`}>{index === 0 ? <Crown size={17} fill="currentColor" /> : String(index + 1).padStart(2, '0')}</span>
                <span className={`avatar leaderboard-avatar ${player.color}`}>{player.initials}</span>
                <span className="leaderboard-player-name"><strong>{player.name}</strong><small>{player.city} · Level {player.level}</small></span>
                <span className="leaderboard-score"><Coins size={15} /><strong>{player.points.toLocaleString('en-IN')}</strong><small>coins</small></span>
                {player.current && <span className="you-chip">YOU</span>}
              </div>
            ))}
          </div>
          <div className="leaderboard-foot"><Trophy size={15} /><span>A fresh leaderboard lands every day at midnight.</span></div>
        </section>
        <aside className="leaderboard-side-card">
          <div className="side-trophy-art"><span className="trophy-halo" /><span className="trophy-cup"><Trophy size={31} fill="currentColor" /></span><span className="trophy-star">✦</span></div>
          <span className="eyebrow-label">YOUR PERSONAL BEST</span>
          <h3>You’re building<br />a bright streak.</h3>
          <p>Keep solving and you’ll climb the list. Every first-time solve adds a little sparkle.</p>
          <div className="personal-best-stats"><span><strong>7</strong><small>levels solved</small></span><i /><span><strong>4</strong><small>day streak</small></span></div>
        </aside>
      </div>
      <div className="leaderboard-note"><span><CircleHelp size={15} /> This friendly preview uses sample player standings.</span><span>Be kind. Play curious.</span></div>
    </div>
  );
}
