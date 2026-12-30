# TOI search discoverability audit — 30 December 2026

**Scope:** isolated SEO worktree from deployed commit ccdee5bc. No merge, push, deploy, DNS, Search Console, or user-account changes.

## Verified live problem

The public sitemap returned 5,698 URLs with the non-www origin. Both the bare-domain homepage and the Class 11 Partial Fractions 5.2 lesson redirected once to the www host, returned HTTP 200 there, but emitted HTML canonical URLs pointing back to non-www. A direct www homepage request also returned 200 with the non-www canonical. This is a conflicting canonical signal, not proof of the reason any specific page was excluded by Google.

The owner confirmed existing www hosting as the preferred canonical origin, without changing DNS or Vercel settings. The shared SEO helper now normalizes only the known bare/www Theory of Intelligence production origins to https://www.theoryofintelligence.com, including when NEXT_PUBLIC_SITE_URL still names the bare domain. Other environment URLs and existing preview/legacy exclusions are preserved. Auth and site configuration were not modified. Verify the live redirect, sitemap, robots and HTML canonical after deployment.

## Local changes

- Explicit public search-crawler entries for OAI-SearchBot and Claude-SearchBot; existing GPTBot and ClaudeBot model-training permissions unchanged. Existing crawler restrictions maintained plus dashboard, mistake bank, and parent-report private-workspace restrictions.
- Sitemap omits unfinished/missing answer, theory and subpart pages, empty/hidden lesson shells, and three private workspaces. All routes and content remain accessible to students. A real populated exercise question list remains eligible even if an individual answer is unfinished.
- The same conservative source checks govern noindex for incomplete question, part and lesson pages; metadata becomes truthful when the content is published. Sitemap no longer invents a last-modified date.
- Private workspace metadata is noindex/nofollow. This is separate from authentication: robots rules are not access control. Previously indexed blocked URLs may require deliberate removal review in Search Console.
- Board and AI lesson metadata uses available authored title/description, and the search snippet does not promise fully solved material when unpublished. Homepage and academy copy no longer claim 100% solved or free forever while optional paid tools exist. No layout change was made.
- Existing canonical route coverage remains unchanged; no new Physics questions-* routes until the separately prepared curriculum route fix merges.

## Verification

Live/deployed comparison: 5,698 sitemap entries. Local candidate: 3,521 unique entries, 2,177 excluded: 627 aggregate solutions, 627 question-theory pages, 678 parts, 242 lesson shells and 3 private utilities. Zero mismatches against the existing academy static-route catalog. Representative metadata tests passed for a published Grade 9 part and Class 11 Partial Fractions Q11, unfinished Grade 9 aggregate solution, Class 12 theory page and Physics constructed-response solution, published Class 12 theory and empty Class 11 Physics lesson. Both AI search crawler rules share the private-path restrictions.

Final verification after the canonical-host correction: 10 known/custom/preview environment input cases passed; all 3,521 generated sitemap URLs are unique and use www; zero academy static-route catalog mismatches; eight representative crawler rules retain all private path restrictions; canonical metadata and JSON-LD helpers agree with the www origin; source filter checks pass. A full source TypeScript check (`tsc --noEmit --incremental false --pretty false`) exited zero after 40.36 seconds using a resource-capped local process. No full production build or deployment was performed in this worktree. Verify the production build, sitemap host, redirect and rendered HTML canonical after release.

These changes improve technical discoverability, not a guarantee of ranking or indexing. Review real Search Console exclusion reasons and representative URL Inspection reports after approval and deployment. Continue improving original, accurate curriculum content; thin, duplicate or inaccurate published material needs human review. Maintain semantic HTML, readable native equations, descriptive figure alt text, real internal links and only valid structured data. No fictional videos, keyword-stuffed pages, generated fake publication dates, or special AI markup are required.

Official references:
- Google Search Central, sitemap canonical URLs and lastmod: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Google Search Central, canonicalization: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Google Search Central, AI search optimization: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- OpenAI crawler roles: https://developers.openai.com/api/docs/bots
- Anthropic crawler roles: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
