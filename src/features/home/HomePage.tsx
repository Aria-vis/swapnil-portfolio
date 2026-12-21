import { Link } from 'react-router';
import { getPortfolioData } from '@/content/portfolioData';
import { clearIntroSeenStorage } from '@/core/introGate';
import { computeSkillEvidence } from '@/core/skillsEvidence';
import { useViewStore } from '@/core/stores';
import { ButtonLink, Chip, Divider, Panel, Sigil } from '@/ui';
import { HeroContent } from './HeroContent';
import styles from './HomePage.module.css';

function stripMarkdownPreview(markdown: string): string {
  const firstPara = markdown
    .split(/\r?\n\r?\n/)
    .find((p) => p.trim() && !p.trim().startsWith('#'));
  if (!firstPara) {
    return '';
  }
  return firstPara.replace(/[`*_[\]()]/g, '').trim();
}

export function HomePage() {
  const data = getPortfolioData();
  const setMode = useViewStore((s) => s.setMode);

  const handleReplayIntro = () => {
    clearIntroSeenStorage();
    setMode('intro');
  };

  const regionNames = new Map(data.regions.map((r) => [r.id, r.name]));
  const strengthList = data.about.skills?.coreStrengths?.length
    ? data.about.skills.coreStrengths.slice(0, 6)
    : data.hero.highlights.slice(0, 6);
  const strengthEvidence = computeSkillEvidence(strengthList, data.projects);
  const storyExcerpt = data.about.story
    ? stripMarkdownPreview(data.about.story.body)
    : '';

  return (
    <div className={styles.page}>
      <section aria-label="Introduction" className={styles.heroBand}>
        <Panel surface="basalt" className={styles.heroPanel}>
          <div className={styles.heroGrid}>
            <HeroContent
              ownerName={data.ownerName}
              hero={data.hero}
              hasResume={Boolean(data.about.resume)}
              onReplayIntro={handleReplayIntro}
              variant="classic"
            />
            <div className={styles.crestColumn}>
              <Sigil
                variant="full"
                showRibbon
                showTitle
                size={180}
                title="Game of Ariavis — Sigil crest"
              />
            </div>
          </div>
        </Panel>
      </section>

      {data.featuredProjects.length > 0 && (
        <section aria-labelledby="featured-works-heading">
          <div className={styles.sectionHeader}>
            <div>
              <h2 id="featured-works-heading" className={styles.sectionTitle}>
                Featured Works
              </h2>
              <p className={styles.sectionSub}>
                Selected systems from The Map of Ariaros
              </p>
            </div>
            <Link to="/projects" className={styles.viewAll}>
              View all projects ({data.projects.length})
            </Link>
          </div>
          <div className={styles.cardsGrid}>
            {data.featuredProjects.map((project) => (
              <Panel
                key={project.slug}
                surface="basalt"
                className={styles.itemCard}
              >
                <div className={styles.cardTop}>
                  <span className={styles.metaTag}>
                    {regionNames.get(project.world.region) ??
                      project.world.region}
                  </span>
                  {project.role && (
                    <span className={styles.metaTag}>{project.role}</span>
                  )}
                </div>
                <h3 className={styles.cardTitle}>
                  <Link
                    to={`/projects/${project.slug}`}
                    className={styles.cardLink}
                  >
                    {project.title}
                  </Link>
                </h3>
                {project.summary && (
                  <p className={styles.cardSummary}>{project.summary}</p>
                )}
                {project.stack.length > 0 && (
                  <div className={styles.chipRow}>
                    {project.stack.slice(0, 3).map((tech) => (
                      <Chip key={tech.name}>{tech.name}</Chip>
                    ))}
                  </div>
                )}
              </Panel>
            ))}
          </div>
        </section>
      )}

      {strengthList.length > 0 && data.about.skills && (
        <section aria-labelledby="strengths-heading">
          <div className={styles.sectionHeader}>
            <div>
              <h2 id="strengths-heading" className={styles.sectionTitle}>
                Technical Strengths
              </h2>
              <p className={styles.sectionSub}>
                Core tools backed by documented project work
              </p>
            </div>
            <Link to="/about/skills" className={styles.viewAll}>
              Explore all skills &amp; evidence
            </Link>
          </div>
          <Panel surface="basalt">
            <ul className={styles.strengthGrid}>
              {strengthList.map((skill) => {
                const ev = strengthEvidence.get(skill);
                const count = ev?.projects.length ?? 0;
                return (
                  <li key={skill} className={styles.strengthItem}>
                    <span className={styles.strengthName}>{skill}</span>
                    <span className={styles.strengthEvidence}>
                      {count > 0
                        ? `${count} documented project${count === 1 ? '' : 's'}`
                        : 'Core tool'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </section>
      )}

      {storyExcerpt && (
        <section aria-labelledby="chronicles-snippet-heading">
          <div className={styles.sectionHeader}>
            <h2 id="chronicles-snippet-heading" className={styles.sectionTitle}>
              The Chronicles of Ariavis
            </h2>
            <Link to="/about" className={styles.viewAll}>
              Read full About
            </Link>
          </div>
          <Panel surface="basalt" className={styles.storySnippet}>
            {data.about.story?.portrait && data.about.story.portraitAlt && (
              <img
                src={data.about.story.portrait}
                alt={data.about.story.portraitAlt}
                className={styles.portrait}
                loading="lazy"
              />
            )}
            <p className={styles.storyText}>{storyExcerpt}</p>
          </Panel>
        </section>
      )}

      {data.writing.length > 0 && (
        <section aria-labelledby="latest-writing-heading">
          <div className={styles.sectionHeader}>
            <div>
              <h2 id="latest-writing-heading" className={styles.sectionTitle}>
                Scripts &amp; Scrolls
              </h2>
              <p className={styles.sectionSub}>
                Latest essays and engineering notes
              </p>
            </div>
            <Link to="/writing" className={styles.viewAll}>
              All writing ({data.writing.length})
            </Link>
          </div>
          <div className={styles.twoColGrid}>
            {data.writing.slice(0, 2).map((post) => (
              <Panel
                key={post.slug}
                surface="basalt"
                className={styles.itemCard}
              >
                <span className={styles.metaTag}>
                  {post.category} · {post.publishedAt} · {post.readingMinutes}{' '}
                  min read
                </span>
                <h3 className={styles.cardTitle}>
                  <Link
                    to={`/writing/${post.slug}`}
                    className={styles.cardLink}
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className={styles.cardSummary}>{post.summary}</p>
              </Panel>
            ))}
          </div>
        </section>
      )}

      {data.designs.length > 0 && (
        <section aria-labelledby="designs-preview-heading">
          <div className={styles.sectionHeader}>
            <div>
              <h2 id="designs-preview-heading" className={styles.sectionTitle}>
                Banners
              </h2>
              <p className={styles.sectionSub}>
                Posters, infographics, and visual studies
              </p>
            </div>
            <Link to="/designs" className={styles.viewAll}>
              Enter gallery ({data.designs.length})
            </Link>
          </div>
          <div className={styles.cardsGrid}>
            {data.designs.slice(0, 3).map((design) => (
              <Panel
                key={design.slug}
                surface="basalt"
                compact
                className={styles.designCard}
              >
                <Link
                  to={`/designs/${design.slug}`}
                  className={styles.designThumbWrap}
                >
                  <img
                    src={design.image}
                    alt={design.alt}
                    loading="lazy"
                    className={styles.designThumb}
                  />
                </Link>
                <div className={styles.designBody}>
                  <span className={styles.metaTag}>{design.category}</span>
                  <h3 className={styles.cardTitle}>
                    <Link
                      to={`/designs/${design.slug}`}
                      className={styles.cardLink}
                    >
                      {design.title}
                    </Link>
                  </h3>
                </div>
              </Panel>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="contact-strip-heading">
        <Divider />
        <Panel surface="basalt" className={styles.contactStrip}>
          <div>
            <h2 id="contact-strip-heading" className={styles.sectionTitle}>
              Send a Raven
            </h2>
            <p className={styles.sectionSub}>
              Reach out directly for engineering roles, collaborations, or
              technical discussions.
            </p>
          </div>
          <div className={styles.ctaRow}>
            <ButtonLink to="/contact" variant="primary" iconRight="arrow-right">
              Open Contact &amp; Form
            </ButtonLink>
            {data.links.github && (
              <ButtonLink
                external
                href={data.links.github}
                variant="secondary"
                iconLeft="github"
              >
                GitHub
              </ButtonLink>
            )}
            {data.links.linkedin && (
              <ButtonLink
                external
                href={data.links.linkedin}
                variant="secondary"
                iconLeft="linkedin"
              >
                LinkedIn
              </ButtonLink>
            )}
          </div>
        </Panel>
      </section>
    </div>
  );
}

export default HomePage;
