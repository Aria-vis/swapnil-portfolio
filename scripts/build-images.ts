import { join } from 'node:path';
import { processContentAsset } from './lib/optimizeImages';
import { validateContent } from './lib/validateContent';

async function run(): Promise<void> {
  const rootDir = process.cwd();
  const contentDir = join(rootDir, 'content');
  const publicDir = join(rootDir, 'public');

  const outcome = validateContent({
    rootDir,
    contentDir,
    publicDir,
    includeFixtures: false,
  });

  if (!outcome.ok || !outcome.bundle) {
    console.error('Image optimization skipped due to validation failures.');
    process.exit(1);
  }

  let processedCount = 0;

  for (const design of outcome.bundle.designs) {
    await processContentAsset(design.data.image, {
      baseDir: join(contentDir, 'designs'),
      publicDir,
      bucket: 'designs',
      slug: design.slug,
    });
    processedCount += 1;
  }

  for (const project of outcome.bundle.projects) {
    const projectDir = join(contentDir, 'projects', project.slug);
    if (project.frontmatter.architecture?.diagram) {
      await processContentAsset(project.frontmatter.architecture.diagram, {
        baseDir: projectDir,
        publicDir,
        bucket: 'projects',
        slug: project.slug,
      });
      processedCount += 1;
    }
    for (const item of project.frontmatter.media ?? []) {
      await processContentAsset(item.src, {
        baseDir: projectDir,
        publicDir,
        bucket: 'projects',
        slug: project.slug,
      });
      processedCount += 1;
    }
  }

  for (const article of outcome.bundle.writing) {
    if (article.frontmatter.cover) {
      await processContentAsset(article.frontmatter.cover, {
        baseDir: join(contentDir, 'writing'),
        publicDir,
        bucket: 'writing',
        slug: article.slug,
      });
      processedCount += 1;
    }
  }

  if (outcome.bundle.about.story?.frontmatter.portrait) {
    await processContentAsset(outcome.bundle.about.story.frontmatter.portrait, {
      baseDir: join(contentDir, 'about'),
      publicDir,
      bucket: 'about',
      slug: 'portrait',
    });
    processedCount += 1;
  }

  console.log(`Processed ${processedCount} content visual asset(s).`);
}

run().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
