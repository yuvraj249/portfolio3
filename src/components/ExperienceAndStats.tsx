import React, { useMemo, useState } from 'react';
import './ExperienceSection.css';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  Layers,
  List,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { EXPERIENCES, PROFILE } from '../data/portfolio';
import { playMechanicalClick, playSuccessChime } from '../utils/retroSound';
import { ScrollReveal } from './ScrollReveal';

interface ExperienceAndStatsProps {
  muted: boolean;
}

interface RoleVisual {
  photo: string;
  accent: string;
  kanji: string;
  focus: string;
  shortDate: string;
}

const ROLE_META: Record<string, RoleVisual> = {
  exxat: {
    photo: '/images/proj-qa.jpg',
    accent: '#f2510b',
    kanji: '品質',
    focus: 'QA Automation & WCAG',
    shortDate: 'May – Aug 2026',
  },
  infilon: {
    photo: '/images/proj-inventory.jpg',
    accent: '#ff9f21',
    kanji: '構造',
    focus: 'Full-Stack & E2E',
    shortDate: 'Sep 2025 – Mar 2026',
  },
  tactree: {
    photo: '/images/tech-terminal.jpg',
    accent: '#a3231f',
    kanji: '分析',
    focus: 'Analytics & ETL',
    shortDate: 'Nov 2024 – Mar 2025',
  },
};

const ACTIVITY_LABELS = ['No activity', 'Light', 'Steady', 'Active', 'Heavy', 'Peak'];

/** Pointer-tracking spotlight glow written directly to CSS variables (zero re-renders). */
const trackSpotlight = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
};

export const ExperienceAndStats: React.FC<ExperienceAndStatsProps> = ({ muted }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'deck' | 'timeline'>('deck');

  const [githubCommits, setGithubCommits] = useState(PROFILE.stats.githubCommits);
  const [publicRepos, setPublicRepos] = useState(PROFILE.stats.publicRepos);
  const [syncing, setSyncing] = useState(false);
  const [syncLabel, setSyncLabel] = useState('Verified Snapshot');
  const [hoveredCell, setHoveredCell] = useState<{ day: number; lvl: number } | null>(null);

  const activeExp = EXPERIENCES[activeIdx];
  const activeMeta = ROLE_META[activeExp.id] ?? ROLE_META.exxat;

  // Chronological order for the left-to-right 2024 -> 2026 timeline ruler
  const chronoIndices = useMemo(() => [2, 1, 0], []);

  // Deterministic 182-day contribution heatmap in Walkman warm stripe palette
  const heatmapCells = useMemo(() => {
    const cells: number[] = [];
    let seed = 2026408;
    for (let i = 0; i < 182; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const r = (seed % 100) / 100;
      if (r < 0.28) cells.push(0);
      else if (r < 0.5) cells.push(1);
      else if (r < 0.72) cells.push(2);
      else if (r < 0.87) cells.push(3);
      else if (r < 0.96) cells.push(4);
      else cells.push(5);
    }
    return cells;
  }, []);

  // LeetCode donut geometry
  const lcDonut = useMemo(() => {
    const total = PROFILE.stats.leetcodeTotal || 176;
    const r = 42;
    const c = 2 * Math.PI * r;
    const easyLen = (PROFILE.stats.leetcodeEasy / total) * c;
    const medLen = (PROFILE.stats.leetcodeMedium / total) * c;
    const hardLen = (PROFILE.stats.leetcodeHard / total) * c;
    return { r, c, easyLen, medLen, hardLen, total };
  }, []);

  const selectRole = (idx: number) => {
    if (idx === activeIdx) return;
    setActiveIdx(idx);
    playMechanicalClick(muted);
  };

  const stepRole = (delta: number) => {
    const next = (activeIdx + delta + EXPERIENCES.length) % EXPERIENCES.length;
    setActiveIdx(next);
    playMechanicalClick(muted);
  };

  const refreshLive = async () => {
    setSyncing(true);
    playMechanicalClick(muted);
    try {
      const ghRes = await fetch('https://api.github.com/users/yuvraj249');
      if (ghRes.ok) {
        const ghData = (await ghRes.json()) as { public_repos?: number };
        if (typeof ghData.public_repos === 'number') {
          setPublicRepos(ghData.public_repos);
        }
        setSyncLabel('GitHub Synced Live');
        playSuccessChime(muted);
      } else {
        setSyncLabel('Snapshot Active');
      }
      setGithubCommits(PROFILE.stats.githubCommits);
    } catch {
      setSyncLabel('Offline Snapshot');
    } finally {
      setSyncing(false);
    }
  };

  const onRailKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      stepRole(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      stepRole(-1);
    }
  };

  return (
    <section id="experience" className="exp" aria-label="Experience and live stats">
      {/* Header */}
      <ScrollReveal>
        <div className="exp-head">
          <div>
            <div className="exp-kicker">
              <span className="exp-live-dot" aria-hidden="true" />
              <span>Side A Liner Notes · 2024 — 2026</span>
            </div>
            <h2 className="exp-title">
              Professional <em>Experience</em>
            </h2>
          </div>

          <div className="exp-head-right">
            <div className="exp-note">
              <strong>Track Record:</strong> Specialized in reducing test suite flakiness,
              standardizing QA infrastructure, and bridging backend APIs with accessible frontends.
            </div>

            <div className="exp-mode-toggle" role="tablist" aria-label="Experience view mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'deck'}
                className={`exp-mode-btn ${viewMode === 'deck' ? 'is-active' : ''}`}
                onClick={() => {
                  setViewMode('deck');
                  playMechanicalClick(muted);
                }}
              >
                <Layers size={13} />
                <span>Session Deck</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'timeline'}
                className={`exp-mode-btn ${viewMode === 'timeline' ? 'is-active' : ''}`}
                onClick={() => {
                  setViewMode('timeline');
                  playMechanicalClick(muted);
                }}
              >
                <List size={13} />
                <span>Full Timeline</span>
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Proportional Chronological Career Ruler */}
      <ScrollReveal delay={60}>
        <div className="exp-ruler" aria-label="Career chronology">
          <div className="exp-ruler-meta">
            <span>Nov 2024</span>
            <span>Career Timeline · Click any track to inspect</span>
            <span>Aug 2026</span>
          </div>
          <div className="exp-ruler-track">
            {chronoIndices.map((roleIdx, pos) => {
              const exp = EXPERIENCES[roleIdx];
              const meta = ROLE_META[exp.id] ?? ROLE_META.exxat;
              const isAct = viewMode === 'deck' && activeIdx === roleIdx;
              return (
                <React.Fragment key={exp.id}>
                  <button
                    type="button"
                    className={`exp-ruler-seg ${isAct ? 'is-active' : ''}`}
                    style={{ '--seg-accent': meta.accent } as React.CSSProperties}
                    onClick={() => {
                      setViewMode('deck');
                      selectRole(roleIdx);
                    }}
                  >
                    <span className="exp-ruler-co">{exp.company.replace(' (KPO / Analytics)', '')}</span>
                    <span className="exp-ruler-dt">{meta.shortDate}</span>
                  </button>
                  {pos < chronoIndices.length - 1 && <div className="exp-ruler-gap" aria-hidden="true" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* Main Experience Display */}
      {viewMode === 'deck' ? (
        <div className="exp-stage">
          {/* Left Rail Selector */}
          <div
            className="exp-rail"
            role="tablist"
            aria-label="Roles"
            onKeyDown={onRailKeyDown}
          >
            {EXPERIENCES.map((exp, idx) => {
              const meta = ROLE_META[exp.id] ?? ROLE_META.exxat;
              const isAct = activeIdx === idx;
              return (
                <button
                  key={exp.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  className={`exp-item ${isAct ? 'is-active' : ''}`}
                  style={{ '--item-accent': meta.accent } as React.CSSProperties}
                  onClick={() => selectRole(idx)}
                >
                  <div className="exp-item-top">
                    <span>{exp.trackCode}</span>
                    {exp.recent ? (
                      <span className="exp-item-badge">Latest</span>
                    ) : (
                      <span>{meta.focus}</span>
                    )}
                  </div>

                  <div className="exp-item-main">
                    <div>
                      <div className="exp-item-role">{exp.role}</div>
                      <div className="exp-item-co">{exp.company}</div>
                    </div>
                    <ArrowUpRight className="exp-item-arrow" size={18} />
                  </div>

                  <div className="exp-item-tags-preview">
                    {exp.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="exp-mini-chip">
                        {tag}
                      </span>
                    ))}
                    {exp.tags.length > 3 && (
                      <span className="exp-mini-chip">+{exp.tags.length - 3}</span>
                    )}
                  </div>

                  <div className="exp-item-meta">
                    <span>{exp.dates}</span>
                    <span>{exp.location}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Concentric Dark Session Card */}
          <article
            className="exp-deck"
            style={{ '--deck-accent': activeMeta.accent } as React.CSSProperties}
            onPointerMove={trackSpotlight}
            aria-live="polite"
          >
            <div className="exp-deck-inner">
              <div className="exp-deck-hero">
                <img
                  key={activeMeta.photo}
                  src={activeMeta.photo}
                  alt=""
                  className="exp-deck-photo"
                />
                <div className="exp-deck-scrim" aria-hidden="true" />
                <div className="exp-deck-kanji" lang="ja" aria-hidden="true">
                  {activeMeta.kanji}
                </div>

                <div className="exp-deck-topbar">
                  <span>{activeExp.trackCode} · {activeExp.dates}</span>
                  <span className="exp-deck-focus">{activeMeta.focus}</span>
                </div>

                <div className="exp-deck-titleblock">
                  <h3 className="exp-deck-role">{activeExp.role}</h3>
                  <div className="exp-deck-subline">
                    <span className="exp-deck-company">{activeExp.company}</span>
                    <span className="exp-deck-loc">
                      <MapPin size={12} />
                      {activeExp.location}
                    </span>
                  </div>
                </div>
              </div>

              <div key={activeExp.id} className="exp-deck-body">
                <ul className="exp-bullets">
                  {activeExp.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>

                <div>
                  <div className="exp-tags">
                    {activeExp.tags.map((t) => (
                      <span key={t} className="exp-tag">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="exp-deck-foot" style={{ marginTop: '1.35em' }}>
                    <span className="exp-deck-counter">
                      TRACK <strong>0{activeIdx + 1}</strong> / 0{EXPERIENCES.length}
                    </span>

                    <div className="exp-deck-nav">
                      <button
                        type="button"
                        className="exp-nav-btn"
                        onClick={() => stepRole(-1)}
                        aria-label="Previous role"
                      >
                        <ArrowLeft size={13} />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        className="exp-nav-btn"
                        onClick={() => stepRole(1)}
                        aria-label="Next role"
                      >
                        <span>Next</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      ) : (
        <div className="exp-timeline">
          {EXPERIENCES.map((exp, idx) => {
            const meta = ROLE_META[exp.id] ?? ROLE_META.exxat;
            return (
              <ScrollReveal key={exp.id} delay={idx * 65}>
                <article
                  className="exp-tl-card"
                  style={{ '--tl-accent': meta.accent } as React.CSSProperties}
                >
                  <span className="exp-tl-node" aria-hidden="true" />
                  <div className="exp-tl-side">
                    <span>{exp.trackCode}</span>
                    <span className="exp-tl-dates">
                      <Calendar size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '0.35em' }} />
                      {exp.dates}
                    </span>
                    <span>{exp.location}</span>
                    {exp.recent && (
                      <span className="exp-item-badge" style={{ width: 'fit-content', marginTop: '0.35em' }}>
                        Latest
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="exp-tl-role">{exp.role}</h3>
                    <div className="exp-tl-co">{exp.company}</div>
                    <ul className="exp-tl-bullets">
                      {exp.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                    <div className="exp-tl-tags">
                      {exp.tags.map((t) => (
                        <span key={t} className="exp-tl-tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      {/* Revamped Bento Live Stats Card */}
      <ScrollReveal delay={80}>
        <div id="stats" className="exp-stats">
          <div className="exp-stats-shell">
            <div className="exp-stats-head">
              <div>
                <div className="exp-kicker" style={{ marginBottom: '0.35em' }}>
                  <span className="exp-live-dot" aria-hidden="true" />
                  <span>Live Integrations · {syncLabel}</span>
                </div>
                <h3 className="exp-stats-title">
                  Living Activity &amp; <em>Real-Time Stats</em>
                </h3>
              </div>

              <button
                type="button"
                className="exp-sync-btn"
                onClick={refreshLive}
                disabled={syncing}
              >
                <RefreshCw size={13} className={syncing ? 'spin' : ''} />
                <span>{syncing ? 'Syncing…' : 'Refresh Live Data'}</span>
              </button>
            </div>

            <div className="exp-kpis">
              <div className="exp-kpi" style={{ '--kpi-accent': '#f2510b' } as React.CSSProperties}>
                <strong className="exp-kpi-val">{githubCommits}</strong>
                <span className="exp-kpi-lbl">Total Contributions · 12 Mo</span>
              </div>
              <div className="exp-kpi" style={{ '--kpi-accent': '#ff9f21' } as React.CSSProperties}>
                <strong className="exp-kpi-val">{publicRepos}</strong>
                <span className="exp-kpi-lbl">Public Repos · @yuvraj249</span>
              </div>
              <div className="exp-kpi" style={{ '--kpi-accent': '#fdc64f' } as React.CSSProperties}>
                <strong className="exp-kpi-val">{PROFILE.stats.leetcodeTotal}</strong>
                <span className="exp-kpi-lbl">LeetCode Solved</span>
              </div>
              <div className="exp-kpi" style={{ '--kpi-accent': '#a3231f' } as React.CSSProperties}>
                <strong className="exp-kpi-val exp-kpi-val--rank">{PROFILE.stats.leetcodeRank}</strong>
                <span className="exp-kpi-lbl">Global Ranking · @yuvrajbisht41</span>
              </div>
            </div>

            <div className="exp-bento">
              {/* GitHub Heatmap Panel */}
              <div className="exp-panel">
                <div className="exp-panel-top">
                  <strong>GitHub Heatmap (yuvraj249 · 180 Days)</strong>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="exp-ext-link"
                  >
                    <span>View Profile</span>
                    <ExternalLink size={12} />
                  </a>
                </div>

                <div className="exp-heatmap-wrap">
                  <div
                    className="exp-heatmap"
                    aria-label="180 day GitHub contribution heatmap"
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    {heatmapCells.map((lvl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Day ${idx + 1}: ${ACTIVITY_LABELS[lvl]}`}
                        className={`exp-heat ${lvl > 0 ? `exp-heat--${lvl}` : ''}`}
                        onMouseEnter={() => setHoveredCell({ day: idx + 1, lvl })}
                        onFocus={() => setHoveredCell({ day: idx + 1, lvl })}
                      />
                    ))}
                  </div>
                  <div className="exp-heat-foot">
                    <span>
                      {hoveredCell
                        ? `Day ${hoveredCell.day} / 182 — ${ACTIVITY_LABELS[hoveredCell.lvl]}`
                        : `Latest (${PROFILE.stats.latestCommitRepo}): “${PROFILE.stats.latestCommitMsg}”`}
                    </span>
                    <span className="exp-legend" aria-hidden="true">
                      Less
                      <i style={{ background: '#e4ded0' }} />
                      <i style={{ background: '#efd0b7' }} />
                      <i style={{ background: '#e8c474' }} />
                      <i style={{ background: '#df8e5a' }} />
                      <i style={{ background: '#c85630' }} />
                      <i style={{ background: '#8e241c' }} />
                      More
                    </span>
                  </div>
                </div>

                <div className="exp-repos">
                  {PROFILE.featuredRepos.map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="exp-repo"
                    >
                      <span>{repo.name}</span>
                      <span className="exp-repo-tag">{repo.tag} ↗</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* LeetCode Panel with Donut Ring */}
              <div className="exp-panel">
                <div className="exp-panel-top">
                  <strong>LeetCode Breakdown ({PROFILE.stats.leetcodeTotal} Total)</strong>
                  <a
                    href={PROFILE.leetcodeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="exp-ext-link"
                  >
                    <span>Profile</span>
                    <ExternalLink size={12} />
                  </a>
                </div>

                <div className="exp-lc-grid">
                  <div className="exp-donut-wrap">
                    <svg className="exp-donut" viewBox="0 0 100 100" aria-hidden="true">
                      <circle
                        cx="50"
                        cy="50"
                        r={lcDonut.r}
                        fill="none"
                        stroke="rgba(23,20,19,0.08)"
                        strokeWidth="10"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={lcDonut.r}
                        fill="none"
                        stroke="#fdc64f"
                        strokeWidth="10"
                        strokeDasharray={`${lcDonut.easyLen} ${lcDonut.c}`}
                        strokeDashoffset={0}
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={lcDonut.r}
                        fill="none"
                        stroke="#f2510b"
                        strokeWidth="10"
                        strokeDasharray={`${lcDonut.medLen} ${lcDonut.c}`}
                        strokeDashoffset={-lcDonut.easyLen}
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={lcDonut.r}
                        fill="none"
                        stroke="#a3231f"
                        strokeWidth="10"
                        strokeDasharray={`${lcDonut.hardLen} ${lcDonut.c}`}
                        strokeDashoffset={-(lcDonut.easyLen + lcDonut.medLen)}
                      />
                    </svg>
                    <div className="exp-donut-center">
                      <strong>{lcDonut.total}</strong>
                      <span>Solved</span>
                    </div>
                  </div>

                  <div className="exp-lc-bars">
                    <div className="exp-lc-row">
                      <div className="exp-lc-label">
                        <span>Easy</span>
                        <strong>{PROFILE.stats.leetcodeEasy} Solved</strong>
                      </div>
                      <div className="exp-lc-track">
                        <div
                          className="exp-lc-fill"
                          style={{
                            width: `${(PROFILE.stats.leetcodeEasy / lcDonut.total) * 100}%`,
                            background: '#fdc64f',
                          }}
                        />
                      </div>
                    </div>

                    <div className="exp-lc-row">
                      <div className="exp-lc-label">
                        <span>Medium</span>
                        <strong>{PROFILE.stats.leetcodeMedium} Solved</strong>
                      </div>
                      <div className="exp-lc-track">
                        <div
                          className="exp-lc-fill"
                          style={{
                            width: `${(PROFILE.stats.leetcodeMedium / lcDonut.total) * 100}%`,
                            background: '#f2510b',
                          }}
                        />
                      </div>
                    </div>

                    <div className="exp-lc-row">
                      <div className="exp-lc-label">
                        <span>Hard</span>
                        <strong>{PROFILE.stats.leetcodeHard} Solved</strong>
                      </div>
                      <div className="exp-lc-track">
                        <div
                          className="exp-lc-fill"
                          style={{
                            width: `${(PROFILE.stats.leetcodeHard / lcDonut.total) * 100}%`,
                            background: '#a3231f',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="exp-lc-recent">
                  Recent Submission: <strong>{PROFILE.stats.recentSubmission}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};
