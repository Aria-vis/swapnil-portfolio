import { validateContent } from './lib/validateContent';

async function checkUrl(
  url: string,
): Promise<{ url: string; status: number | string }> {
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    if (response.status === 405) {
      const getRes = await fetch(url, { method: 'GET', redirect: 'follow' });
      return { url, status: getRes.status };
    }
    return { url, status: response.status };
  } catch (err) {
    return {
      url,
      status: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  const outcome = validateContent({ rootDir: process.cwd() });
  if (!outcome.ok || !outcome.bundle) {
    console.error('Cannot check links: content validation failed.');
    process.exit(1);
  }

  const urls = new Set<string>();
  const { bundle } = outcome;
  if (bundle.site.links.github) urls.add(bundle.site.links.github);
  if (bundle.site.links.linkedin) urls.add(bundle.site.links.linkedin);
  for (const item of bundle.site.links.other ?? []) urls.add(item.url);
  for (const p of bundle.projects) {
    if (p.frontmatter.links.repo) urls.add(p.frontmatter.links.repo);
    if (p.frontmatter.links.live) urls.add(p.frontmatter.links.live);
    for (const r of p.frontmatter.resources ?? []) urls.add(r.url);
  }
  for (const w of bundle.writing) {
    if (w.frontmatter.externalUrl) urls.add(w.frontmatter.externalUrl);
    if (w.frontmatter.canonicalUrl) urls.add(w.frontmatter.canonicalUrl);
  }
  for (const d of bundle.designs) {
    if (d.data.canva) urls.add(d.data.canva.url);
    if (d.data.publishedUrl) urls.add(d.data.publishedUrl);
  }

  if (urls.size === 0) {
    console.log('No external URLs configured yet.');
    return;
  }

  for (const url of urls) {
    const result = await checkUrl(url);
    console.log(`${result.status}  ${result.url}`);
  }
}

void main();
