import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Canvas, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import manifest from '@/content/generated/manifest.json';
import { getPortfolioData } from '@/content/portfolioData';
import {
  buildPlacedWorldProjects,
  type WorldProjectEntry,
} from '@/content/devWorldFixtures';
import {
  type AboutChapter,
  CAMERA_CONFIG,
  PERFORMANCE_THRESHOLDS,
  QUALITY_TIERS,
} from '@/core/config';
import { clearIntroSeenStorage } from '@/core/introGate';
import { isAboutChapter } from '@/core/routeToWorld';
import { buildJourneyMilestones } from '@/core/skillsEvidence';
import { readStorage, writeStorage } from '@/core/storage';
import {
  useOverlayStore,
  usePrefsStore,
  useQualityStore,
  useViewStore,
  useWorldStore,
} from '@/core/stores';
import { Button, Chip, Panel } from '@/ui';
import { TOWER_CHAMBER_META } from '@/world/scenes/interiors/towerLayout';
import { CameraRig } from '@/world/engine/CameraRig';
import {
  DebugHudOverlay,
  DebugTelemetryProbe,
  type DebugSnapshot,
} from '@/world/engine/DebugHud';
import {
  buildLandmarkFocusVantage,
  getRegionOverviewVantage,
  type CameraVantage,
} from '@/world/engine/flightPlanner';
import {
  mapLocationToInterior,
  type InteriorKind,
} from '@/world/engine/interiorPrefetch';
import {
  createWorldFrameSession,
  type WorldFrameSessionState,
} from '@/world/engine/worldSessionState';
import {
  CartographersLensDriver,
  CartographersLensOverlay,
} from '@/world/overlays/CartographersLens';
import { MapHud } from '@/world/overlays/MapHud';
import { type HotspotDestination } from '@/world/scenes/CitadelAndExteriors';
import { OverworldScene } from '@/world/scenes/OverworldScene';
import styles from './WorldCanvasHost.module.css';

const LazyArchiveShell = lazy(
  () => import('@/world/scenes/interiors/ArchiveShell'),
);
const LazyBannerHallShell = lazy(
  () => import('@/world/scenes/interiors/BannerHallShell'),
);
const LazyTowerShell = lazy(
  () => import('@/world/scenes/interiors/TowerShell'),
);
const LazyRookeryShell = lazy(
  () => import('@/world/scenes/interiors/RookeryShell'),
);

const LazyWritingPage = lazy(() => import('@/features/writing/WritingPage'));
const LazyWritingReadingDialog = lazy(
  () => import('@/features/writing/WritingReadingDialog'),
);
const LazyDesignsPage = lazy(() => import('@/features/designs/DesignsPage'));
const LazyDesignLightboxModal = lazy(
  () => import('@/features/designs/DesignLightboxModal'),
);
const LazyAboutPage = lazy(() => import('@/features/about/AboutPage'));
const LazyContactPage = lazy(() => import('@/features/contact/ContactPage'));

interface WorldErrorBoundaryProps {
  readonly onSwitchClassic: () => void;
  readonly children: ReactNode;
}

class WorldErrorBoundary extends Component<
  WorldErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Handled by graceful recovery overlay below
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.recoveryCard}>
          <Panel surface="basalt">
            <h1>The realm flickers.</h1>
            <p>
              The 3D WebGL scene hit an unexpected error. Switch to Classic View
              for full instant access to every project and chronicle.
            </p>
            <div className={styles.row}>
              <Button variant="primary" onClick={this.props.onSwitchClassic}>
                Switch to Classic View
              </Button>
              <Button
                variant="secondary"
                onClick={() => this.setState({ hasError: false })}
              >
                Retry 3D World
              </Button>
            </div>
          </Panel>
        </div>
      );
    }
    return this.props.children;
  }
}

const VISITED_STORAGE_KEY = 'ariavis.visited.v1';

function readVisitedSet(): Set<string> {
  const raw = readStorage(VISITED_STORAGE_KEY);
  if (!raw) {
    return new Set();
  }
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr)
      ? new Set(arr.filter((x): x is string => typeof x === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

const CHAMBER_LABELS: Record<
  InteriorKind,
  { title: string; plain: string; hasRail: boolean; railHint: string }
> = {
  archive: {
    title: 'Great Reading Hall',
    plain: 'Scripts & Scrolls — Writing',
    hasRail: true,
    railHint: 'Scroll wheel or controls glide along the shelf aisle.',
  },
  'banner-hall': {
    title: 'The Banner Hall',
    plain: 'Banners — Designs',
    hasRail: true,
    railHint: 'Scroll wheel or controls move down the colonnade gallery.',
  },
  tower: {
    title: 'Tower of Chronicles',
    plain: 'About — Five Chambers',
    hasRail: true,
    railHint: 'Scroll wheel or controls ascend the spiral stair.',
  },
  rookery: {
    title: 'The Rookery Chamber',
    plain: 'Send a Raven — Contact',
    hasRail: false,
    railHint: 'Drag to look around the cliffside sea window.',
  },
};

export function WorldCanvasHost() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const toggleView = useViewStore((s) => s.toggleView);
  const setViewMode = useViewStore((s) => s.setMode);
  const tier = useQualityStore((s) => s.tier);
  const suggestClassic = useQualityStore((s) => s.suggestClassic);
  const dismissClassicSuggestion = useQualityStore(
    (s) => s.dismissClassicSuggestion,
  );

  const primaryOverlay = useOverlayStore((s) => s.primary);
  const location = useWorldStore((s) => s.location);
  const selectedLandmarkSlug = useWorldStore((s) => s.selectedLandmarkSlug);
  const focusedLandmarkSlug = useWorldStore((s) => s.focusedLandmarkSlug);
  const activeRegionFilter = useWorldStore((s) => s.activeRegionFilter);
  const setRegionFilter = useWorldStore((s) => s.setRegionFilter);
  const setFocusedLandmark = useWorldStore((s) => s.setFocusedLandmark);

  const transitions = usePrefsStore((s) => s.transitions);
  const reduceMotion = usePrefsStore((s) => s.reduceMotion);

  const [chamberPanelOpen, setChamberPanelOpen] = useState(true);
  const [hoveredInteriorLabel, setHoveredInteriorLabel] = useState<
    string | null
  >(null);
  const [overrideVantage, setOverrideVantage] = useState<CameraVantage | null>(
    null,
  );
  const [fadeOpacity, setFadeOpacity] = useState(0);
  const [doorMaskOpacity, setDoorMaskOpacity] = useState(0);
  const [activeInterior, setActiveInterior] = useState<InteriorKind | null>(
    () => mapLocationToInterior(location),
  );
  const [hoveredHotspot, setHoveredHotspot] =
    useState<HotspotDestination | null>(null);
  const [hoveredLandmark, setHoveredLandmark] =
    useState<WorldProjectEntry | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const [debugSnapshot, setDebugSnapshot] = useState<DebugSnapshot | null>(
    null,
  );
  const [visitedSlugs, setVisitedSlugs] = useState<Set<string>>(() =>
    readVisitedSet(),
  );

  const sessionRef = useRef<WorldFrameSessionState>(createWorldFrameSession());
  const lensDomRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevLocationRef = useRef(location);
  const activeInteriorRef = useRef<InteriorKind | null>(activeInterior);
  const wheelSyncedChapterRef = useRef<AboutChapter | null>(null);

  const portfolioData = useMemo(() => getPortfolioData(), []);

  const projects = useMemo(() => {
    const rawProjects = manifest.projects as Array<{
      slug: string;
      title: string;
      summary: string;
      rank?: number;
      stack: Array<{ name: string }>;
    }>;
    const rawPlacements = manifest.placement.placements as Array<never>;
    return buildPlacedWorldProjects(rawProjects, rawPlacements);
  }, []);

  const selectedProject = useMemo(
    () =>
      selectedLandmarkSlug
        ? (projects.find((p) => p.slug === selectedLandmarkSlug) ?? null)
        : null,
    [projects, selectedLandmarkSlug],
  );

  // Sync interior residency & door mask cleanly when destination location changes
  useEffect(() => {
    const targetInterior = mapLocationToInterior(location);
    sessionRef.current.activeInterior = targetInterior;
    sessionRef.current.railProgress = 0;

    const prevLoc = prevLocationRef.current;
    const currentInterior = activeInteriorRef.current;
    prevLocationRef.current = location;

    if (prevLoc !== location && location !== 'map') {
      const clearTimer = window.setTimeout(() => setOverrideVantage(null), 0);

      if (targetInterior !== currentInterior) {
        activeInteriorRef.current = targetInterior;
        const useImmediate =
          reduceMotion || transitions === 'off' || tier === 0;
        const swapDelay = useImmediate
          ? 60
          : transitions === 'brisk'
            ? 240
            : 440;
        const revealDelay = swapDelay + 220;

        const t0 = window.setTimeout(() => setDoorMaskOpacity(0.92), 0);
        const t1 = window.setTimeout(
          () => setActiveInterior(targetInterior),
          swapDelay,
        );
        const t2 = window.setTimeout(() => setDoorMaskOpacity(0), revealDelay);
        return () => {
          window.clearTimeout(clearTimer);
          window.clearTimeout(t0);
          window.clearTimeout(t1);
          window.clearTimeout(t2);
          setDoorMaskOpacity(0);
        };
      }

      const resetCurtain = window.setTimeout(() => setDoorMaskOpacity(0), 0);
      return () => {
        window.clearTimeout(clearTimer);
        window.clearTimeout(resetCurtain);
      };
    }

    if (targetInterior !== currentInterior) {
      activeInteriorRef.current = targetInterior;
      const swapT = window.setTimeout(
        () => setActiveInterior(targetInterior),
        0,
      );
      const clearCurtain = window.setTimeout(() => setDoorMaskOpacity(0), 0);
      return () => {
        window.clearTimeout(swapT);
        window.clearTimeout(clearCurtain);
      };
    }

    const ensureClear = window.setTimeout(() => setDoorMaskOpacity(0), 0);
    return () => window.clearTimeout(ensureClear);
  }, [location, reduceMotion, tier, transitions]);

  // Tab visibility scheduling pause (Section 22.5)
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const handleSelectLandmark = useCallback(
    (project: WorldProjectEntry) => {
      // Save Map orbit pose once before diving to a landmark
      if (
        useWorldStore.getState().location === 'map' &&
        !useWorldStore.getState().selectedLandmarkSlug
      ) {
        sessionRef.current.savedMapOrbit = { ...sessionRef.current.orbit };
      }

      setVisitedSlugs((prev) => {
        if (prev.has(project.slug)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(project.slug);
        writeStorage(VISITED_STORAGE_KEY, JSON.stringify([...next]));
        return next;
      });

      setOverrideVantage(
        buildLandmarkFocusVantage(project.position.x, project.position.z),
      );
      void navigate(`/projects/${project.slug}`);
    },
    [navigate],
  );

  const handleBackToMap = useCallback(() => {
    setOverrideVantage(null);
    void navigate('/projects');
  }, [navigate]);

  const handleReplayIntro = useCallback(() => {
    clearIntroSeenStorage();
    void Promise.resolve(navigate('/')).then(() => {
      setViewMode('intro');
    });
  }, [navigate, setViewMode]);

  const handleResetView = useCallback(() => {
    setRegionFilter(null);
    setFocusedLandmark(null);
    setOverrideVantage(null);
    sessionRef.current.savedMapOrbit = null;
    sessionRef.current.orbit = {
      targetX: 0,
      targetZ: -20,
      distance: 1080,
      polarDeg: 46,
      azimuthRad: 0,
    };
    if (selectedLandmarkSlug) {
      void navigate('/projects');
    }
  }, [navigate, selectedLandmarkSlug, setFocusedLandmark, setRegionFilter]);

  const handleSelectRegion = useCallback(
    (regionId: string | null) => {
      setRegionFilter(regionId);
      if (regionId) {
        setOverrideVantage(getRegionOverviewVantage(regionId));
      } else {
        setOverrideVantage(null);
      }
    },
    [setRegionFilter],
  );

  // Global World View shortcuts (1-6, H, M, Tab/Enter on Map, Esc back)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const { primary, utility } = useOverlayStore.getState();
      if (
        utility !== null ||
        (typeof document !== 'undefined' &&
          document.querySelector('[role="dialog"]') !== null &&
          primary?.type !== 'dossier')
      ) {
        return;
      }

      if (event.key === '1') void navigate('/');
      else if (event.key === '2') void navigate('/projects');
      else if (event.key === '3') void navigate('/writing');
      else if (event.key === '4') void navigate('/designs');
      else if (event.key === '5') void navigate('/about');
      else if (event.key === '6') void navigate('/contact');
      else if (event.key.toLowerCase() === 'h' && !primary) void navigate('/');
      else if (event.key.toLowerCase() === 'm' && !primary)
        void navigate('/projects');
      else if (
        location === 'map' &&
        !selectedLandmarkSlug &&
        event.key === 'Tab' &&
        projects.length > 0 &&
        !event.ctrlKey &&
        !event.metaKey
      ) {
        // Cycle landmarks in rank order with Tab when Map canvas/overview is active
        const activeIdx = projects.findIndex(
          (p) => p.slug === focusedLandmarkSlug,
        );
        if (document.activeElement?.tagName === 'CANVAS') {
          event.preventDefault();
          const nextIdx = event.shiftKey
            ? (activeIdx - 1 + projects.length) % projects.length
            : (activeIdx + 1) % projects.length;
          const nextProj = projects[nextIdx];
          if (nextProj) {
            setFocusedLandmark(nextProj.slug);
          }
        }
      } else if (
        location === 'map' &&
        !selectedLandmarkSlug &&
        focusedLandmarkSlug &&
        event.key === 'Enter' &&
        document.activeElement?.tagName === 'CANVAS'
      ) {
        const proj = projects.find((p) => p.slug === focusedLandmarkSlug);
        if (proj) {
          event.preventDefault();
          handleSelectLandmark(proj);
        }
      } else if (event.key === 'Escape' && selectedLandmarkSlug) {
        event.preventDefault();
        handleBackToMap();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    focusedLandmarkSlug,
    handleBackToMap,
    handleSelectLandmark,
    location,
    navigate,
    projects,
    selectedLandmarkSlug,
    setFocusedLandmark,
  ]);

  const handleCanvasCreated = useCallback((state: RootState) => {
    const dom = state.gl.domElement;
    dom.setAttribute('tabindex', '0');
    dom.setAttribute('aria-label', 'Interactive 3D Continent of Ariaros');

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    dom.addEventListener('webglcontextlost', onLost);
    dom.addEventListener('webglcontextrestored', onRestored);
  }, []);

  const tierCfg = QUALITY_TIERS[tier];
  const dpr =
    typeof window !== 'undefined'
      ? Math.min(window.devicePixelRatio || 1, tierCfg.dprCap)
      : 1;

  const availableAboutChapters = useMemo<AboutChapter[]>(() => {
    const milestones = buildJourneyMilestones(
      portfolioData.about,
      portfolioData.projects,
    );
    const chapters: AboutChapter[] = [];
    if (portfolioData.about.story) chapters.push('story');
    if ((portfolioData.about.education?.items.length ?? 0) > 0)
      chapters.push('education');
    if ((portfolioData.about.skills?.categories.length ?? 0) > 0)
      chapters.push('skills');
    if ((portfolioData.about.experience?.items.length ?? 0) > 0)
      chapters.push('experience');
    if (milestones.length >= 3) chapters.push('journey');
    if (portfolioData.about.resume) chapters.push('resume');
    return chapters;
  }, [portfolioData.about, portfolioData.projects]);

  const activeAboutChapter: AboutChapter = useMemo(() => {
    const segs = pathname.split('/').filter(Boolean);
    if (
      segs[0] === 'about' &&
      segs[1] &&
      isAboutChapter(segs[1]) &&
      availableAboutChapters.includes(segs[1])
    ) {
      return segs[1];
    }
    return availableAboutChapters[0] ?? 'story';
  }, [availableAboutChapters, pathname]);

  const activeChamberIndex = useMemo(() => {
    const idx = availableAboutChapters.indexOf(activeAboutChapter);
    return idx >= 0 ? idx : 0;
  }, [activeAboutChapter, availableAboutChapters]);

  useEffect(() => {
    if (location !== 'about' || availableAboutChapters.length === 0) {
      return;
    }
    if (wheelSyncedChapterRef.current === activeAboutChapter) {
      wheelSyncedChapterRef.current = null;
      return;
    }
    const maxIdx = Math.max(1, availableAboutChapters.length - 1);
    sessionRef.current.railProgress =
      availableAboutChapters.length > 1 ? activeChamberIndex / maxIdx : 0;
  }, [
    location,
    activeAboutChapter,
    activeChamberIndex,
    availableAboutChapters.length,
  ]);

  const handleRailProgressChange = useCallback(
    (progress: number) => {
      if (location !== 'about' || availableAboutChapters.length <= 1) {
        return;
      }
      const nextIdx = Math.round(
        progress * (availableAboutChapters.length - 1),
      );
      const nextChapter = availableAboutChapters[nextIdx];
      if (nextChapter && nextChapter !== activeAboutChapter) {
        wheelSyncedChapterRef.current = nextChapter;
        void navigate(
          nextChapter === 'story' ? '/about' : `/about/${nextChapter}`,
        );
      }
    },
    [activeAboutChapter, availableAboutChapters, location, navigate],
  );

  const handleStepChamber = useCallback(
    (delta: -1 | 1) => {
      if (availableAboutChapters.length === 0) {
        return;
      }
      const nextIdx = Math.max(
        0,
        Math.min(availableAboutChapters.length - 1, activeChamberIndex + delta),
      );
      const nextChapter = availableAboutChapters[nextIdx];
      if (!nextChapter) {
        return;
      }
      const maxIdx = Math.max(1, availableAboutChapters.length - 1);
      sessionRef.current.railProgress =
        availableAboutChapters.length > 1 ? nextIdx / maxIdx : 0;
      void navigate(
        nextChapter === 'story' ? '/about' : `/about/${nextChapter}`,
      );
    },
    [activeChamberIndex, availableAboutChapters, navigate],
  );

  const activeArticle = useMemo(() => {
    if (primaryOverlay?.type !== 'reading') {
      return null;
    }
    return (
      portfolioData.writing.find((w) => w.slug === primaryOverlay.slug) ?? null
    );
  }, [portfolioData.writing, primaryOverlay]);

  const activeDesignIndex = useMemo(() => {
    if (primaryOverlay?.type !== 'lightbox') {
      return -1;
    }
    return portfolioData.designs.findIndex(
      (d) => d.slug === primaryOverlay.slug,
    );
  }, [portfolioData.designs, primaryOverlay]);

  const activeDesign =
    activeDesignIndex >= 0
      ? (portfolioData.designs[activeDesignIndex] ?? null)
      : null;

  const combinedCurtain = Math.max(fadeOpacity, doorMaskOpacity);
  const chamberMeta = activeInterior ? CHAMBER_LABELS[activeInterior] : null;
  const activeHintText = hoveredHotspot
    ? `${hoveredHotspot.label} (${hoveredHotspot.fantasy})`
    : hoveredLandmark
      ? `${hoveredLandmark.title} — ${hoveredLandmark.summary}`
      : hoveredInteriorLabel;

  return (
    <WorldErrorBoundary onSwitchClassic={toggleView}>
      <div className={styles.stage}>
        <div className={styles.canvasHost}>
          <Canvas
            frameloop={tabVisible ? 'always' : 'demand'}
            shadows={tierCfg.directionalShadow}
            dpr={dpr}
            camera={{
              fov: CAMERA_CONFIG.heroFov,
              near: 0.8,
              far: 12000,
            }}
            gl={{
              antialias: tierCfg.msaa,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            onCreated={handleCanvasCreated}
          >
            <CameraRig
              sessionRef={sessionRef}
              overrideVantage={overrideVantage}
              onFadeMaskChange={setFadeOpacity}
              onRailProgressChange={handleRailProgressChange}
            />

            <group visible={activeInterior === null}>
              <OverworldScene
                location={location}
                tier={tier}
                projects={projects}
                activeRegionFilter={activeRegionFilter}
                selectedSlug={selectedLandmarkSlug}
                focusedSlug={focusedLandmarkSlug}
                visitedSlugs={visitedSlugs}
                onHoverHotspot={setHoveredHotspot}
                onHoverLandmark={setHoveredLandmark}
                onNavigateRoute={(route) => void navigate(route)}
                onSelectLandmark={handleSelectLandmark}
              />
            </group>

            <CartographersLensDriver
              enabled={location === 'map' && activeInterior === null}
              projects={projects}
              domRefs={lensDomRefs}
            />

            <Suspense fallback={null}>
              {activeInterior === 'archive' && (
                <LazyArchiveShell
                  tier={tier}
                  articles={portfolioData.writing}
                  onSelectArticle={(slug) => void navigate(`/writing/${slug}`)}
                  onHoverArticle={setHoveredInteriorLabel}
                />
              )}
              {activeInterior === 'banner-hall' && (
                <LazyBannerHallShell
                  tier={tier}
                  designs={portfolioData.designs}
                  onSelectDesign={(slug) => void navigate(`/designs/${slug}`)}
                  onHoverDesign={setHoveredInteriorLabel}
                />
              )}
              {activeInterior === 'tower' && (
                <LazyTowerShell
                  tier={tier}
                  chapters={availableAboutChapters}
                  activeChapter={activeAboutChapter}
                  onSelectChapter={(ch) =>
                    void navigate(ch === 'story' ? '/about' : `/about/${ch}`)
                  }
                  onHoverChapter={setHoveredInteriorLabel}
                />
              )}
              {activeInterior === 'rookery' && <LazyRookeryShell tier={tier} />}
            </Suspense>

            <DebugTelemetryProbe onSnapshot={setDebugSnapshot} />
          </Canvas>
        </div>

        {/* Centered Realm Hero Foreground */}
        {location === 'realm' && activeInterior === null && (
          <>
            <div className={styles.heroScrim} aria-hidden="true" />
            <section
              className={styles.heroCenter}
              aria-label="Portfolio introduction"
            >
              <h1 className={styles.heroCenterName}>
                {portfolioData.ownerName}
              </h1>
              {(portfolioData.hero.intro ??
                portfolioData.hero.valueProposition) && (
                <p className={styles.heroCenterCopy}>
                  {portfolioData.hero.intro ??
                    portfolioData.hero.valueProposition}
                </p>
              )}
              {portfolioData.hero.highlights.length > 0 && (
                <div
                  className={styles.heroCenterChips}
                  aria-label="Core highlights"
                >
                  {portfolioData.hero.highlights.slice(0, 6).map((item) => (
                    <Chip key={item}>{item}</Chip>
                  ))}
                </div>
              )}
              <div className={styles.heroCenterActions}>
                <Button
                  variant="ghost"
                  iconLeft="view-mode"
                  className={styles.heroReplayBtn}
                  onClick={handleReplayIntro}
                >
                  Replay Intro
                </Button>
              </div>
            </section>
          </>
        )}

        {/* Map of Ariaros HUD & Cartographer's Lens */}
        {location === 'map' && activeInterior === null && (
          <>
            <CartographersLensOverlay
              visible
              projects={projects}
              domRefs={lensDomRefs}
              onSelectLandmark={handleSelectLandmark}
            />
            <MapHud
              regions={manifest.regions}
              projects={projects}
              activeRegion={activeRegionFilter}
              selectedProject={selectedProject}
              focusedSlug={focusedLandmarkSlug}
              onSelectRegion={handleSelectRegion}
              onSelectProject={handleSelectLandmark}
              onBackToMap={handleBackToMap}
              onResetView={handleResetView}
            />
          </>
        )}

        {/* Interior Shell Orientation & Synchronized Chamber / Direct Views */}
        {chamberMeta && (
          <>
            <Panel surface="basalt" className={styles.chamberCard}>
              <h2 style={{ margin: 0, fontSize: 'var(--text-h2)' }}>
                {chamberMeta.title}
              </h2>
              <p
                style={{
                  margin: 0,
                  color: 'var(--c-gold)',
                  fontFamily: 'var(--font-display)',
                }}
              >
                {activeInterior === 'tower' && availableAboutChapters.length > 0
                  ? `Chamber ${activeChamberIndex + 1} of ${availableAboutChapters.length} · ${TOWER_CHAMBER_META[activeAboutChapter].title}`
                  : chamberMeta.plain}
              </p>
              {activeInterior !== 'tower' && (
                <p
                  style={{
                    margin: 0,
                    fontSize: 'var(--text-small)',
                    color: 'var(--c-text-muted)',
                  }}
                >
                  {chamberMeta.railHint}
                </p>
              )}
              <div className={styles.row}>
                {activeInterior === 'tower' && (
                  <>
                    <Button
                      variant="secondary"
                      iconLeft="arrow-left"
                      disabled={activeChamberIndex <= 0}
                      onClick={() => handleStepChamber(-1)}
                    >
                      Step Back
                    </Button>
                    <Button
                      variant="secondary"
                      iconRight="arrow-right"
                      disabled={
                        activeChamberIndex >= availableAboutChapters.length - 1
                      }
                      onClick={() => handleStepChamber(1)}
                    >
                      Advance Rail
                    </Button>
                  </>
                )}
                {(activeInterior === 'archive' ||
                  activeInterior === 'banner-hall') && (
                  <>
                    <Button
                      variant="secondary"
                      iconLeft="arrow-left"
                      onClick={() => {
                        sessionRef.current.railProgress = Math.max(
                          0,
                          sessionRef.current.railProgress - 0.2,
                        );
                      }}
                    >
                      Step Back
                    </Button>
                    <Button
                      variant="secondary"
                      iconRight="arrow-right"
                      onClick={() => {
                        sessionRef.current.railProgress = Math.min(
                          1,
                          sessionRef.current.railProgress + 0.2,
                        );
                      }}
                    >
                      Advance Rail
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setChamberPanelOpen((open) => !open)}
                    >
                      {chamberPanelOpen
                        ? 'Inspect 3D Room'
                        : 'Open Section Panel'}
                    </Button>
                  </>
                )}
                <Button variant="primary" onClick={() => void navigate('/')}>
                  Return to Realm
                </Button>
              </div>
            </Panel>

            {activeInterior === 'tower' && (
              <Panel
                surface="basalt"
                className={styles.chamberTower}
                role="region"
                aria-label="Active chamber details"
              >
                <Suspense
                  fallback={
                    <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
                      Illuminating chamber…
                    </p>
                  }
                >
                  <LazyAboutPage
                    compact
                    chamberOnly
                    chamberBadge={`Chamber ${activeChamberIndex + 1} of ${Math.max(1, availableAboutChapters.length)} · ${TOWER_CHAMBER_META[activeAboutChapter].floorLabel}`}
                    activeChapterOverride={activeAboutChapter}
                    onSelectChapter={(ch) =>
                      void navigate(ch === 'story' ? '/about' : `/about/${ch}`)
                    }
                  />
                </Suspense>
              </Panel>
            )}

            {activeInterior === 'rookery' && (
              <Panel
                surface="basalt"
                className={styles.chamberCenter}
                role="region"
                aria-label="Contact channels and correspondence"
              >
                <Suspense
                  fallback={
                    <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
                      Preparing rookery dispatch…
                    </p>
                  }
                >
                  <LazyContactPage compact />
                </Suspense>
              </Panel>
            )}

            {chamberPanelOpen &&
              (activeInterior === 'archive' ||
                activeInterior === 'banner-hall') && (
                <Panel surface="basalt" className={styles.chamberPanel}>
                  <Suspense
                    fallback={
                      <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
                        Opening section panel…
                      </p>
                    }
                  >
                    {activeInterior === 'archive' && (
                      <LazyWritingPage
                        compact
                        onSelectArticle={(slug) =>
                          void navigate(`/writing/${slug}`)
                        }
                      />
                    )}
                    {activeInterior === 'banner-hall' && (
                      <LazyDesignsPage
                        compact
                        onSelectDesign={(slug) =>
                          void navigate(`/designs/${slug}`)
                        }
                      />
                    )}
                  </Suspense>
                </Panel>
              )}

            {activeInterior === 'archive' && activeArticle && (
              <Suspense fallback={null}>
                <LazyWritingReadingDialog
                  isOpen
                  article={activeArticle}
                  onClose={() => void navigate('/writing')}
                />
              </Suspense>
            )}

            {activeInterior === 'banner-hall' && activeDesign && (
              <Suspense fallback={null}>
                <LazyDesignLightboxModal
                  isOpen
                  design={activeDesign}
                  onClose={() => void navigate('/designs')}
                  onPrev={
                    portfolioData.designs.length > 1
                      ? () => {
                          const prev =
                            portfolioData.designs[
                              (activeDesignIndex -
                                1 +
                                portfolioData.designs.length) %
                                portfolioData.designs.length
                            ];
                          if (prev) void navigate(`/designs/${prev.slug}`);
                        }
                      : undefined
                  }
                  onNext={
                    portfolioData.designs.length > 1
                      ? () => {
                          const next =
                            portfolioData.designs[
                              (activeDesignIndex + 1) %
                                portfolioData.designs.length
                            ];
                          if (next) void navigate(`/designs/${next.slug}`);
                        }
                      : undefined
                  }
                />
              </Suspense>
            )}
          </>
        )}

        {activeHintText && (
          <div className={styles.hotspotTooltip} role="status">
            {activeHintText}
          </div>
        )}

        <DebugHudOverlay snapshot={debugSnapshot} />

        {combinedCurtain > 0.01 && (
          <div
            className={styles.curtain}
            style={{ opacity: combinedCurtain }}
            aria-hidden="true"
          />
        )}

        {suggestClassic && (
          <div className={styles.lowFpsBanner} role="status">
            <span>
              Low frame rate detected (&lt;{' '}
              {PERFORMANCE_THRESHOLDS.suggestClassicBelowFps} fps). Switch to
              Classic View?
            </span>
            <Button variant="primary" onClick={toggleView}>
              Classic View
            </Button>
            <Button variant="ghost" onClick={dismissClassicSuggestion}>
              Keep 3D
            </Button>
          </div>
        )}

        {contextLost && (
          <div className={styles.recoveryCard}>
            <Panel surface="basalt">
              <h1>The realm flickers.</h1>
              <p>
                Your browser paused WebGL graphics context. Switch to Classic
                View to continue browsing without 3D.
              </p>
              <Button variant="primary" onClick={toggleView}>
                Switch to Classic View
              </Button>
            </Panel>
          </div>
        )}
      </div>
    </WorldErrorBoundary>
  );
}
