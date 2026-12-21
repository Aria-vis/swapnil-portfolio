import { lazy, Suspense, useMemo } from 'react';
import { Link } from 'react-router';
import { mergeProjectBodies } from '@/content/contentBodies';
import type { PortfolioProject } from '@/content/portfolioTypes';
import { ButtonLink, Chip, Divider, Panel } from '@/ui';
import styles from './ProjectDossierView.module.css';

const LazyMarkdown = lazy(
  () => import('@/components/markdown/MarkdownRenderer'),
);

export interface ProjectDossierViewProps {
  readonly project: PortfolioProject;
  readonly regionName?: string;
  readonly prevProject?: { readonly slug: string; readonly title: string };
  readonly nextProject?: { readonly slug: string; readonly title: string };
  readonly onSelectProject?: (slug: string) => void;
  readonly onClose?: () => void;
  readonly insideDialog?: boolean;
}

interface TocItem {
  readonly id: string;
  readonly label: string;
}

export function ProjectDossierView({
  project: projectProp,
  regionName,
  prevProject,
  nextProject,
  onSelectProject,
  onClose,
  insideDialog = false,
}: ProjectDossierViewProps) {
  const project = useMemo(() => mergeProjectBodies(projectProp), [projectProp]);
  const stackGroups = useMemo(() => {
    const grouped = new Map<string, string[]>();
    for (const item of project.stack) {
      const existing = grouped.get(item.group) ?? [];
      existing.push(item.name);
      grouped.set(item.group, existing);
    }
    return [...grouped.entries()];
  }, [project.stack]);

  const tocItems: TocItem[] = useMemo(() => {
    const list: TocItem[] = [{ id: 'overview', label: 'Overview' }];
    if (project.sections.problem) {
      list.push({ id: 'problem', label: 'Problem Statement' });
    }
    if (project.sections.motivation) {
      list.push({ id: 'motivation', label: 'Motivation & Context' });
    }
    if (project.contributions.length > 0) {
      list.push({ id: 'ownership', label: 'Role & Ownership' });
    }
    if (project.architecture?.diagram || project.sections.architecture) {
      list.push({ id: 'architecture', label: 'Technical Architecture' });
    }
    if (stackGroups.length > 0) {
      list.push({ id: 'stack', label: 'Technologies & Tools' });
    }
    if (project.sections.methodology) {
      list.push({ id: 'methodology', label: 'Methodology' });
    }
    if (project.sections.implementation) {
      list.push({ id: 'implementation', label: 'Implementation Details' });
    }
    if (project.results.length > 0) {
      list.push({ id: 'results', label: 'Results & Impact' });
    }
    if (project.media.length > 0) {
      list.push({ id: 'media', label: 'Media Gallery' });
    }
    if (project.resources.length > 0) {
      list.push({ id: 'resources', label: 'Related Resources' });
    }
    return list;
  }, [project]);

  const HeadingTag = insideDialog ? 'h2' : 'h1';

  return (
    <article className={styles.dossier}>
      {!insideDialog && (
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link to="/projects">← Back to Map of Ariaros (Projects)</Link>
        </nav>
      )}

      <div className={styles.layout}>
        <aside className={styles.tocAside} aria-label="In this project">
          <Panel surface="basalt" compact>
            <p className={styles.tocTitle}>In this project</p>
            <ul className={styles.tocList}>
              {tocItems.map((item) => (
                <li key={item.id}>
                  <a href={`#dossier-${item.id}`} className={styles.tocLink}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>

        <div className={styles.contentCol}>
          {/* 1–4. Title, Executive Summary, Status/Timeframe, Action Bar */}
          <section id="dossier-overview" className={styles.section}>
            <Panel surface="basalt" className={styles.heroPanel}>
              <div className={styles.metaChips}>
                <Chip active>{regionName ?? project.world.region}</Chip>
                <Chip>{project.world.archetype}</Chip>
                {project.projectStatus && <Chip>{project.projectStatus}</Chip>}
                {project.timeframe && <Chip>{project.timeframe}</Chip>}
                {project.isFixture && <Chip>Dev Fixture</Chip>}
              </div>

              <HeadingTag className={styles.title}>{project.title}</HeadingTag>
              {project.role && <p className={styles.role}>{project.role}</p>}
              {project.summary && (
                <p className={styles.summary}>{project.summary}</p>
              )}

              <div className={styles.actionBar}>
                {project.links.repo && (
                  <ButtonLink
                    external
                    href={project.links.repo}
                    variant="primary"
                    iconLeft="github"
                  >
                    GitHub Repository
                  </ButtonLink>
                )}
                {project.links.live && (
                  <ButtonLink
                    external
                    href={project.links.live}
                    variant="secondary"
                    iconLeft="external-link"
                  >
                    Live Demo
                  </ButtonLink>
                )}
                {project.resources[0] && (
                  <ButtonLink
                    external
                    href={project.resources[0].url}
                    variant="tertiary"
                    iconLeft="external-link"
                  >
                    {project.resources[0].label}
                  </ButtonLink>
                )}
              </div>

              {!project.links.repo && project.links.repoNote && (
                <p className={styles.repoNote}>{project.links.repoNote}</p>
              )}
            </Panel>
          </section>

          {/* 5. Problem Statement */}
          {project.sections.problem && (
            <section id="dossier-problem" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>Problem Statement</h2>
                <Suspense fallback={<p>{project.sections.problem}</p>}>
                  <LazyMarkdown content={project.sections.problem} />
                </Suspense>
              </Panel>
            </section>
          )}

          {/* 6. Motivation & Context */}
          {project.sections.motivation && (
            <section id="dossier-motivation" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>
                  Motivation &amp; Context
                </h2>
                <Suspense fallback={<p>{project.sections.motivation}</p>}>
                  <LazyMarkdown content={project.sections.motivation} />
                </Suspense>
              </Panel>
            </section>
          )}

          {/* 7. Role & Ownership */}
          {project.contributions.length > 0 && (
            <section id="dossier-ownership" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>
                  My Role &amp; Ownership
                </h2>
                <ul className={styles.bulletList}>
                  {project.contributions.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              </Panel>
            </section>
          )}

          {/* 8. Technical Architecture */}
          {(project.architecture?.diagram || project.sections.architecture) && (
            <section id="dossier-architecture" className={styles.section}>
              <Panel surface="basalt" className={styles.archPanel}>
                <h2 className={styles.sectionHeading}>
                  Technical Architecture
                </h2>
                {project.architecture?.diagram && (
                  <figure className={styles.figure}>
                    <img
                      src={project.architecture.diagram}
                      alt={`${project.title} architecture diagram`}
                      className={styles.diagramImg}
                      loading="lazy"
                    />
                  </figure>
                )}
                {project.sections.architecture && (
                  <Suspense fallback={<p>{project.sections.architecture}</p>}>
                    <LazyMarkdown content={project.sections.architecture} />
                  </Suspense>
                )}
              </Panel>
            </section>
          )}

          {/* 9. Key Technologies & Tools */}
          {stackGroups.length > 0 && (
            <section id="dossier-stack" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>
                  Key Technologies &amp; Tools
                </h2>
                <div className={styles.stackGroups}>
                  {stackGroups.map(([group, items]) => (
                    <div key={group} className={styles.stackGroup}>
                      <h3 className={styles.groupHeading}>{group}</h3>
                      <div className={styles.chipRow}>
                        {items.map((tech) => (
                          <Chip key={tech}>{tech}</Chip>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            </section>
          )}

          {/* 10. Methodology */}
          {project.sections.methodology && (
            <section id="dossier-methodology" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>Methodology</h2>
                <Suspense fallback={<p>{project.sections.methodology}</p>}>
                  <LazyMarkdown content={project.sections.methodology} />
                </Suspense>
              </Panel>
            </section>
          )}

          {/* 11. Implementation Details */}
          {project.sections.implementation && (
            <section id="dossier-implementation" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>
                  Important Implementation Details
                </h2>
                <Suspense fallback={<p>{project.sections.implementation}</p>}>
                  <LazyMarkdown content={project.sections.implementation} />
                </Suspense>
              </Panel>
            </section>
          )}

          {/* 12. Results & Impact */}
          {project.results.length > 0 && (
            <section id="dossier-results" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>Results &amp; Impact</h2>
                <div className={styles.resultsGrid}>
                  {project.results.map((item, idx) => (
                    <div key={idx} className={styles.resultCard}>
                      <span className={styles.resultValue}>{item.value}</span>
                      <span className={styles.resultMetric}>{item.metric}</span>
                      <p className={styles.resultContext}>{item.context}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            </section>
          )}

          {/* 13. Media Gallery */}
          {project.media.length > 0 && (
            <section id="dossier-media" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>Media Gallery</h2>
                <div className={styles.mediaGrid}>
                  {project.media.map((item, idx) => (
                    <figure key={idx} className={styles.figure}>
                      <img
                        src={item.src}
                        alt={item.alt}
                        className={styles.diagramImg}
                        loading="lazy"
                      />
                      {item.caption && (
                        <figcaption className={styles.caption}>
                          {item.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </Panel>
            </section>
          )}

          {/* 14. Related Resources */}
          {project.resources.length > 0 && (
            <section id="dossier-resources" className={styles.section}>
              <Panel surface="basalt">
                <h2 className={styles.sectionHeading}>Related Resources</h2>
                <ul className={styles.bulletList}>
                  {project.resources.map((res, idx) => (
                    <li key={idx}>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {res.label}
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Panel>
            </section>
          )}

          <Divider />

          <footer className={styles.dossierFooter}>
            {prevProject &&
              (onSelectProject ? (
                <button
                  type="button"
                  className={styles.prevNextBtn}
                  onClick={() => onSelectProject(prevProject.slug)}
                >
                  ← Previous: {prevProject.title}
                </button>
              ) : (
                <Link
                  to={`/projects/${prevProject.slug}`}
                  className={styles.prevNextLink}
                >
                  ← Previous: {prevProject.title}
                </Link>
              ))}

            {onClose && (
              <ButtonLink to="/projects" variant="secondary" onClick={onClose}>
                Back to Map
              </ButtonLink>
            )}

            {nextProject &&
              (onSelectProject ? (
                <button
                  type="button"
                  className={styles.prevNextBtn}
                  onClick={() => onSelectProject(nextProject.slug)}
                >
                  Next: {nextProject.title} →
                </button>
              ) : (
                <Link
                  to={`/projects/${nextProject.slug}`}
                  className={styles.prevNextLink}
                >
                  Next: {nextProject.title} →
                </Link>
              ))}
          </footer>
        </div>
      </div>
    </article>
  );
}
