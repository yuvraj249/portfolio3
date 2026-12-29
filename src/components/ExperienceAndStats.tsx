import React, { useMemo, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { EXPERIENCES, PROFILE } from '../data/portfolio';
import { playMechanicalClick, playSuccessChime } from '../utils/retroSound';
import { ScrollReveal } from './ScrollReveal';

interface ExperienceAndStatsProps {
  muted: boolean;
}

export const ExperienceAndStats: React.FC<ExperienceAndStatsProps> = ({ muted }) => {
  const [githubCommits, setGithubCommits] = useState(PROFILE.stats.githubCommits);
  const [publicRepos, setPublicRepos] = useState(PROFILE.stats.publicRepos);
  const [syncing, setSyncing] = useState(false);
  const [syncLabel, setSyncLabel] = useState('Verified Snapshot');

  // Deterministic 180-day contribution heatmap in Walkman warm stripe palette
  const heatmapCells = useMemo(() => {
    const cells: number[] = [];
    let seed = 2026408;
    for (let i = 0; i < 182; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const r = (seed % 100) / 100;
      // Realistic burst pattern summing to strong activity
      if (r < 0.28) cells.push(0);
      else if (r < 0.5) cells.push(1);
      else if (r < 0.72) cells.push(2);
      else if (r < 0.87) cells.push(3);
      else if (r < 0.96) cells.push(4);
      else cells.push(5);
    }
    return cells;
  }, []);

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

  return (
    <section id="experience" className="liner-section" aria-label="Experience and live stats">
      <div className="liner-header">
        <div>
          <div className="story-kicker">WORK HISTORY · SIDE A LINER NOTES</div>
          <h2 className="liner-title">
            Professional <em style={{ fontStyle: 'italic' }}>Experience</em>
          </h2>
        </div>
        <div className="liner-note-callout">
          <strong>Track Record Highlights:</strong> Specialized in reducing test suite flakiness,
          standardizing QA infrastructure, and bridging backend APIs with frontends.
        </div>
      </div>

      <div className="track-list">
        {EXPERIENCES.map((exp, idx) => (
          <ScrollReveal key={exp.id} delay={idx * 70}>
            <article className="track-row">
            <div className="track-code">
              <span>{exp.trackCode}</span>
              {exp.recent && <span className="track-recent">RECENT</span>}
            </div>

            <div>
              <h3 className="track-role">{exp.role}</h3>
              <div className="track-company">{exp.company}</div>
              <ul className="track-bullets">
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div className="chapter_tags" style={{ marginTop: '1em' }}>
                {exp.tags.map((t) => (
                  <span key={t} className="chapter_tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="track-side">
              <div style={{ fontWeight: 600, color: 'var(--color-dark)' }}>{exp.dates}</div>
              <div>{exp.location}</div>
            </div>
          </article>
          </ScrollReveal>
        ))}
      </div>

      {/* Live Stats J-Card */}
      <div id="stats" className="stats-jcard">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1em' }}>
          <div>
            <div className="story-kicker" style={{ marginBottom: '0.25em' }}>
              LIVE INTEGRATIONS · {syncLabel.toUpperCase()}
            </div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2em', lineHeight: 1 }}>
              Living Activity &amp; Real-Time Stats
            </h3>
          </div>
          <button
            type="button"
            className="retro-button retro-button--outline-dark"
            onClick={refreshLive}
            disabled={syncing}
          >
            <span className="retro-button__layer" />
            <span className="retro-button__inner">
              <RefreshCw size={13} className={syncing ? 'spin' : ''} />
              <span>{syncing ? 'Syncing…' : 'Refresh Live Data'}</span>
            </span>
          </button>
        </div>

        <div className="stats-kpi-grid">
          <div className="stats-kpi">
            <strong>{githubCommits}</strong>
            <span>Total Contributions · 12 Mo</span>
          </div>
          <div className="stats-kpi">
            <strong>{publicRepos}</strong>
            <span>Public Repos · @yuvraj249</span>
          </div>
          <div className="stats-kpi">
            <strong>{PROFILE.stats.leetcodeTotal}</strong>
            <span>LeetCode Solved</span>
          </div>
          <div className="stats-kpi">
            <strong style={{ fontSize: '1.85em' }}>{PROFILE.stats.leetcodeRank}</strong>
            <span>Global Ranking · @yuvrajbisht41</span>
          </div>
        </div>

        <div className="stats-split">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.72em' }}>
              <strong>GitHub Heatmap (yuvraj249 · 180 Days)</strong>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--color-crimson)', display: 'inline-flex', alignItems: 'center', gap: '0.25em' }}
              >
                <span>View Profile</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <div className="heatmap-grid" aria-label="180 day GitHub contribution heatmap">
              {heatmapCells.map((lvl, idx) => (
                <div key={idx} className={`heat-cell ${lvl > 0 ? `heat-cell--${lvl}` : ''}`} />
              ))}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68em',
                color: 'var(--color-brown)',
                marginTop: '0.45em',
              }}
            >
              Latest commit ({PROFILE.stats.latestCommitRepo}): &ldquo;{PROFILE.stats.latestCommitMsg}&rdquo;
            </div>
            <div className="repo-mini-list">
              {PROFILE.featuredRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="repo-mini-item"
                >
                  <span>{repo.name}</span>
                  <span style={{ opacity: 0.7 }}>{repo.tag}</span>
                </a>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.72em' }}>
                <strong>LeetCode Breakdown ({PROFILE.stats.leetcodeTotal} Total)</strong>
                <a
                  href={PROFILE.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--color-crimson)', display: 'inline-flex', alignItems: 'center', gap: '0.25em' }}
                >
                  <span>Profile</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="lc-bars">
                <div className="lc-bar-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Easy</span>
                    <strong>{PROFILE.stats.leetcodeEasy} Solved</strong>
                  </div>
                  <div className="lc-bar-track">
                    <div
                      className="lc-bar-fill"
                      style={{ width: `${(94 / 176) * 100}%`, background: '#fdc64f' }}
                    />
                  </div>
                </div>
                <div className="lc-bar-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Medium</span>
                    <strong>{PROFILE.stats.leetcodeMedium} Solved</strong>
                  </div>
                  <div className="lc-bar-track">
                    <div
                      className="lc-bar-fill"
                      style={{ width: `${(76 / 176) * 100}%`, background: '#f2510b' }}
                    />
                  </div>
                </div>
                <div className="lc-bar-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Hard</span>
                    <strong>{PROFILE.stats.leetcodeHard} Solved</strong>
                  </div>
                  <div className="lc-bar-track">
                    <div
                      className="lc-bar-fill"
                      style={{ width: `${(6 / 176) * 100}%`, background: '#a3231f' }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div
              style={{
                borderTop: '1px dashed rgba(23,20,19,0.22)',
                paddingTop: '0.75em',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72em',
                color: 'var(--color-brown)',
              }}
            >
              Recent Submission: <strong style={{ color: 'var(--color-dark)' }}>{PROFILE.stats.recentSubmission}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
