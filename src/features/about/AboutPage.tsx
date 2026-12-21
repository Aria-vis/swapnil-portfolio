import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { resolveAboutStoryBody } from '@/content/contentBodies';
import { getPortfolioData } from '@/content/portfolioData';
import type { AboutChapter } from '@/core/config';
import { isAboutChapter } from '@/core/routeToWorld';
import {
  buildJourneyMilestones,
  computeSkillEvidence,
} from '@/core/skillsEvidence';
import { NotFoundPage } from '@/features/utility/UtilityPages';
import { Button, Chip, Divider, Panel } from '@/ui';
import styles from './AboutPage.module.css';

const LazyMarkdown = lazy(
  () => import('@/components/markdown/MarkdownRenderer'),
);

export interface AboutPageProps {
  readonly compact?: boolean;
  readonly chamberOnly?: boolean;
  readonly chamberBadge?: string;
  readonly activeChapterOverride?: AboutChapter;
  readonly onSelectChapter?: (chapter: AboutChapter) => void;
}

const CHAPTER_LABELS: Record<
  AboutChapter,
  { readonly title: string; readonly towerFloor: string }
> = {
  story: { title: 'Story', towerFloor: 'Floor I · Hearth & Origin' },
  education: { title: 'Education', towerFloor: 'Floor II · Scholar Hall' },
  skills: { title: 'Skills', towerFloor: 'Floor III · Armory of Craft' },
  experience: {
    title: 'Experience',
    towerFloor: 'Floor IV · Watch & Service',
  },
  journey: { title: 'Journey', towerFloor: 'Floor V · High Stair' },
  resume: { title: 'Resume', towerFloor: 'The Lantern · Complete Record' },
};

export function AboutPage({
  compact = false,
  chamberOnly = false,
  chamberBadge,
  activeChapterOverride,
  onSelectChapter,
}: AboutPageProps) {
  const { chapter: routeChapter } = useParams();
  const data = getPortfolioData();
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  const journeyMilestones = useMemo(
    () => buildJourneyMilestones(data.about, data.projects),
    [data.about, data.projects],
  );

  const availableChapters = useMemo(() => {
    const chapters: AboutChapter[] = [];
    if (data.about.story) chapters.push('story');
    if ((data.about.education?.items.length ?? 0) > 0)
      chapters.push('education');
    if ((data.about.skills?.categories.length ?? 0) > 0)
      chapters.push('skills');
    if ((data.about.experience?.items.length ?? 0) > 0)
      chapters.push('experience');
    if (journeyMilestones.length >= 3) chapters.push('journey');
    if (data.about.resume) chapters.push('resume');
    return chapters;
  }, [data.about, journeyMilestones.length]);

  const requestedChapter: AboutChapter | undefined = activeChapterOverride
    ? activeChapterOverride
    : routeChapter && isAboutChapter(routeChapter)
      ? routeChapter
      : availableChapters[0];

  const allSkills = useMemo(
    () =>
      data.about.skills
        ? [
            ...new Set([
              ...data.about.skills.coreStrengths,
              ...data.about.skills.categories.flatMap((c) => c.skills),
            ]),
          ]
        : [],
    [data.about.skills],
  );

  const evidenceMap = useMemo(
    () => computeSkillEvidence(allSkills, data.projects),
    [allSkills, data.projects],
  );

  const activeSkillEvidence = selectedSkill
    ? evidenceMap.get(selectedSkill)
    : undefined;

  const isResumeRequested = requestedChapter === 'resume';

  if (routeChapter && !isAboutChapter(routeChapter)) {
    return <NotFoundPage />;
  }

  const wrapChamber = (content: ReactNode) =>
    chamberOnly ? (
      <div className={styles.chapterCard}>{content}</div>
    ) : (
      <Panel surface="basalt" className={styles.chapterCard}>
        {content}
      </Panel>
    );

  return (
    <div className={compact || chamberOnly ? styles.compactWrap : styles.page}>
      {!chamberOnly && (
        <>
          <div className={styles.header}>
            <div>
              <h1>The Chronicles of Ariavis</h1>
              <p className={styles.subtitle}>
                About {data.ownerName} — Origin, craft, milestones, and resume
              </p>
            </div>
            {data.about.resume && (
              <a
                href={data.about.resume.file}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.downloadCta}
              >
                View Resume (PDF)
              </a>
            )}
          </div>

          <Divider />
        </>
      )}

      {availableChapters.length === 0 && !isResumeRequested ? (
        <Panel surface="basalt">
          <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
            Background chronicles, skills, and resume entries are being prepared
            for publication.
          </p>
        </Panel>
      ) : (
        <div className={chamberOnly ? styles.chaptersCol : styles.layout}>
          {!chamberOnly && availableChapters.length > 0 && (
            <nav aria-label="Chronicle chapters" className={styles.chapterRail}>
              <Panel surface="basalt" compact>
                <p className={styles.railTitle}>Tower Chambers</p>
                <ul className={styles.railList}>
                  {availableChapters.map((ch) => {
                    const meta = CHAPTER_LABELS[ch];
                    const active = ch === requestedChapter;
                    return (
                      <li key={ch}>
                        {onSelectChapter ? (
                          <button
                            type="button"
                            aria-current={active ? 'page' : undefined}
                            className={`${styles.railItem} ${active ? styles.railActive : ''}`}
                            onClick={() => onSelectChapter(ch)}
                          >
                            <span className={styles.railPlain}>
                              {meta.title}
                            </span>
                            <span className={styles.railFloor}>
                              {meta.towerFloor}
                            </span>
                          </button>
                        ) : (
                          <Link
                            to={ch === 'story' ? '/about' : `/about/${ch}`}
                            aria-current={active ? 'page' : undefined}
                            className={`${styles.railItem} ${active ? styles.railActive : ''}`}
                          >
                            <span className={styles.railPlain}>
                              {meta.title}
                            </span>
                            <span className={styles.railFloor}>
                              {meta.towerFloor}
                            </span>
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Panel>
            </nav>
          )}

          {chamberOnly && chamberBadge && (
            <p className={styles.chamberBadge}>{chamberBadge}</p>
          )}

          <div className={styles.chaptersCol}>
            {wrapChamber(
              <>
                {requestedChapter === 'story' && data.about.story && (
                  <>
                    <h2>{CHAPTER_LABELS.story.title}</h2>
                    {data.about.story.portrait &&
                      data.about.story.portraitAlt && (
                        <img
                          src={data.about.story.portrait}
                          alt={data.about.story.portraitAlt}
                          className={styles.portrait}
                          loading="lazy"
                        />
                      )}
                    <Suspense fallback={<p>Loading story…</p>}>
                      <LazyMarkdown
                        content={resolveAboutStoryBody(data.about.story.body)}
                      />
                    </Suspense>
                  </>
                )}

                {requestedChapter === 'education' && data.about.education && (
                  <>
                    <h2>{CHAPTER_LABELS.education.title}</h2>
                    <div className={styles.timeline}>
                      {data.about.education.items.map((edu, idx) => (
                        <article key={idx} className={styles.entryCard}>
                          <div className={styles.entryTop}>
                            <h3>
                              {edu.degree} — {edu.programme}
                            </h3>
                            <span className={styles.dates}>
                              {edu.end
                                ? `${edu.start} – ${edu.end}`
                                : edu.start}
                            </span>
                          </div>
                          <p className={styles.org}>
                            {[edu.institution, edu.location]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                          {edu.grade && (
                            <p className={styles.note}>{edu.grade}</p>
                          )}
                          {edu.coursework && edu.coursework.length > 0 && (
                            <div className={styles.chips}>
                              {edu.coursework.map((cw) => (
                                <Chip key={cw}>{cw}</Chip>
                              ))}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  </>
                )}

                {requestedChapter === 'skills' && data.about.skills && (
                  <>
                    <h2>{CHAPTER_LABELS.skills.title}</h2>
                    <p className={styles.note}>
                      Select any skill to inspect documented project dossiers
                      using it (no subjective proficiency ratings or meters).
                    </p>

                    {data.about.skills.coreStrengths.length > 0 && (
                      <div className={styles.skillGroup}>
                        <h3 className={styles.groupHeading}>Core Strengths</h3>
                        <div className={styles.chips}>
                          {data.about.skills.coreStrengths.map((skill) => {
                            const count =
                              evidenceMap.get(skill)?.projects.length ?? 0;
                            return (
                              <Chip
                                key={skill}
                                active={selectedSkill === skill}
                                onClick={() =>
                                  setSelectedSkill(
                                    selectedSkill === skill ? null : skill,
                                  )
                                }
                              >
                                {skill}
                                {count > 0 ? ` (${count})` : ''}
                              </Chip>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {data.about.skills.categories.map((cat) => (
                      <div key={cat.name} className={styles.skillGroup}>
                        <h3 className={styles.groupHeading}>{cat.name}</h3>
                        <div className={styles.chips}>
                          {cat.skills.map((skill) => {
                            const count =
                              evidenceMap.get(skill)?.projects.length ?? 0;
                            return (
                              <Chip
                                key={`${cat.name}-${skill}`}
                                active={selectedSkill === skill}
                                onClick={() =>
                                  setSelectedSkill(
                                    selectedSkill === skill ? null : skill,
                                  )
                                }
                              >
                                {skill}
                                {count > 0 ? ` (${count})` : ''}
                              </Chip>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {activeSkillEvidence && (
                      <div
                        className={styles.evidenceBox}
                        role="region"
                        aria-live="polite"
                      >
                        <h3 className={styles.groupHeading}>
                          Documented Evidence — {activeSkillEvidence.skill}
                        </h3>
                        {activeSkillEvidence.projects.length === 0 ? (
                          <p className={styles.note}>
                            No published project dossiers tag this skill
                            directly yet.
                          </p>
                        ) : (
                          <ul className={styles.evidenceList}>
                            {activeSkillEvidence.projects.map((p) => (
                              <li key={p.slug}>
                                <Link to={`/projects/${p.slug}`}>
                                  {p.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </>
                )}

                {requestedChapter === 'experience' && data.about.experience && (
                  <>
                    <h2>{CHAPTER_LABELS.experience.title}</h2>
                    <div className={styles.timeline}>
                      {data.about.experience.items.map((exp, idx) => (
                        <article key={idx} className={styles.entryCard}>
                          <div className={styles.entryTop}>
                            <div>
                              <Chip>{exp.type}</Chip>
                              <h3 style={{ marginTop: 'var(--space-2)' }}>
                                {exp.title}
                              </h3>
                            </div>
                            <span className={styles.dates}>
                              {exp.end
                                ? `${exp.start} – ${exp.end}`
                                : exp.start}
                            </span>
                          </div>
                          <p className={styles.org}>{exp.organisation}</p>
                          <ul className={styles.bulletList}>
                            {exp.bullets.map((b, bIdx) => (
                              <li key={bIdx}>{b}</li>
                            ))}
                          </ul>
                        </article>
                      ))}
                    </div>
                  </>
                )}

                {requestedChapter === 'journey' &&
                  journeyMilestones.length >= 3 && (
                    <>
                      <h2>{CHAPTER_LABELS.journey.title}</h2>
                      <div className={styles.timeline}>
                        {journeyMilestones.map((ms) => (
                          <article key={ms.id} className={styles.entryCard}>
                            <div className={styles.entryTop}>
                              <Chip active>{ms.kind}</Chip>
                              <span className={styles.dates}>
                                {ms.dateLabel}
                              </span>
                            </div>
                            <h3>
                              {ms.link ? (
                                <Link to={ms.link}>{ms.title}</Link>
                              ) : (
                                ms.title
                              )}
                            </h3>
                            {ms.organisationOrRole && (
                              <p className={styles.org}>
                                {ms.organisationOrRole}
                              </p>
                            )}
                            {ms.summary && (
                              <p className={styles.note}>{ms.summary}</p>
                            )}
                          </article>
                        ))}
                      </div>
                    </>
                  )}

                {isResumeRequested && (
                  <>
                    <h2>{CHAPTER_LABELS.resume.title}</h2>
                    {data.about.resume ? (
                      <>
                        <div className={styles.resumeBar}>
                          <span className={styles.note}>
                            Last updated: {data.about.resume.updatedAt}
                            {data.about.resume.isFixture
                              ? ' (Development Fixture Preview)'
                              : ''}
                          </span>
                          <div className={styles.chips}>
                            <a
                              href={data.about.resume.file}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.downloadCta}
                            >
                              Open Resume (New Tab)
                            </a>
                            <Button
                              variant="secondary"
                              onClick={() => {
                                if (typeof window.print === 'function') {
                                  window.print();
                                }
                              }}
                            >
                              Print Resume
                            </Button>
                          </div>
                        </div>

                        {!data.about.resume.isFixture && (
                          <iframe
                            src={data.about.resume.file}
                            className={styles.pdfFrame}
                            title="Swapnil Arya Resume PDF"
                          />
                        )}

                        <Divider />
                        <p className={styles.note}>
                          Structured highlights below mirror verified Education,
                          Skills, and Experience records for fast scanning.
                        </p>
                      </>
                    ) : (
                      <p className={styles.note}>
                        Resume PDF has not been attached and approved yet.
                      </p>
                    )}
                  </>
                )}
              </>,
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AboutPage;
