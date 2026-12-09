// Job stories: one page per real job at /work/<slug>/, written from Shane's own words about that job
// (the Instagram caption, or Shane's answers to the intake checklist). One JSON file per story in src/stories/.
// The weekly SEO run (engine/README.md) adds one story at a time; nothing here is generated at build time.
//
// status: "live"  -> built, in the sitemap, linked from the gallery, the town page and the service page
//         "draft" -> built only when PUBLIC_STORY_DRAFTS=1 (preview deploys), noindex, linked from nowhere
import jobs from '../jobs.json';

const files = import.meta.glob('../stories/*.json', { eager: true, import: 'default' });

export const draftsOn = () => import.meta.env.PUBLIC_STORY_DRAFTS === '1';

/** Every story that should be built in this build (live always; drafts only on previews). */
export function stories() {
  return Object.values(files)
    .filter((s) => s.status === 'live' || (s.status === 'draft' && draftsOn()))
    .map((s) => {
      const job = jobs.find((j) => j.slug === s.job);
      if (!job) throw new Error(`story ${s.slug}: job "${s.job}" is not in src/jobs.json`);
      return { ...s, jobData: job };
    })
    .sort((a, b) => String(b.jobData.date || '').localeCompare(String(a.jobData.date || '')));
}

/** Live stories only: the ones other pages may link to and the sitemap may list. */
export const liveStories = () => stories().filter((s) => s.status === 'live');

/** job slug -> story slug, for live stories (gallery, town and service pages add a "Read the job story" link). */
export function storyForJob(jobSlug) {
  return liveStories().find((s) => s.job === jobSlug)?.slug;
}
