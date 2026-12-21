import type { PortfolioHero } from '@/content/portfolioTypes';
import { Button, ButtonLink, Chip } from '@/ui';
import styles from './HeroContent.module.css';

export interface HeroContentProps {
  readonly ownerName: string;
  readonly hero: PortfolioHero;
  readonly hasResume: boolean;
  readonly onReplayIntro: () => void;
  readonly variant?: 'classic' | 'world';
}

export function HeroContent({
  ownerName,
  hero,
  hasResume,
  onReplayIntro,
  variant = 'classic',
}: HeroContentProps) {
  const isWorld = variant === 'world';

  return (
    <div className={isWorld ? styles.worldWrap : styles.classicWrap}>
      <div className={styles.titleBlock}>
        <h1 className={isWorld ? styles.worldName : styles.classicName}>
          {ownerName}
        </h1>
        <h2 className={styles.realmSub}>The Realm of Ariavis</h2>
      </div>

      {(hero.isFixture || hero.availability) && (
        <div className={styles.badgeRow}>
          {hero.isFixture && (
            <Chip active>Dev Fixture — Owner Intake Pending</Chip>
          )}
          {hero.availability && <Chip>{hero.availability}</Chip>}
        </div>
      )}

      {hero.headline && <p className={styles.headline}>{hero.headline}</p>}

      {hero.valueProposition && (
        <p className={styles.valueProp}>{hero.valueProposition}</p>
      )}

      {hero.intro && <p className={styles.intro}>{hero.intro}</p>}

      {!hero.headline && !hero.intro && (
        <p className={styles.intro}>
          Explore engineering work, systems notes, and creative artifacts across{' '}
          {isWorld
            ? 'the 3D realm of Ariaros — or switch to Classic View at any time.'
            : 'technical dossiers, writing, and background chapters.'}
        </p>
      )}

      {hero.highlights.length > 0 && (
        <div className={styles.highlights} aria-label="Core highlights">
          {hero.highlights.slice(0, 6).map((item) => (
            <Chip key={item}>{item}</Chip>
          ))}
        </div>
      )}

      <div className={styles.ctaRow}>
        <ButtonLink to="/projects" variant="primary" iconRight="arrow-right">
          Explore My Work
        </ButtonLink>
        {hero.resumeLinked && hasResume ? (
          <ButtonLink to="/about/resume" variant="secondary" iconLeft="resume">
            View Resume
          </ButtonLink>
        ) : (
          <ButtonLink to="/about" variant="secondary" iconLeft="about">
            About Me
          </ButtonLink>
        )}
        <ButtonLink to="/contact" variant="tertiary">
          Contact
        </ButtonLink>
        <Button variant="ghost" iconLeft="view-mode" onClick={onReplayIntro}>
          Replay Intro
        </Button>
      </div>
    </div>
  );
}
