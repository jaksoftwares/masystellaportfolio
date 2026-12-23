import { query } from '@/lib/db';
import { siteConfig } from '@/lib/site';

/**
 * Every sentence the admin can change on the public site.
 * `standard` is the wording used until someone saves a different text.
 * Saving an empty box puts the standard wording back.
 *
 * List fields hold one item per line. Items with several parts are separated by "|".
 * `{artist}` is replaced with the artist's name.
 */
export type TextField = {
  key: string;
  group: string;
  label: string;
  standard: string;
  multiline?: boolean;
  hint?: string;
};

const LIST = 'One item per line.';

export const TEXT_FIELDS: TextField[] = [
  // Home
  { key: 'home.eyebrow', group: 'Home', label: 'Small heading above the title', standard: 'Artist · Journalist · Camera & video' },
  { key: 'home.title', group: 'Home', label: 'Title (first line)', standard: 'Pencil drawings' },
  { key: 'home.title_accent', group: 'Home', label: 'Title (second line, in italics)', standard: 'and video work.' },
  { key: 'home.intro', group: 'Home', label: 'Introduction', standard: 'Pencil portraits, landscapes and nature drawings by {artist}. Camera and video work for news, events and documentaries.', multiline: true },
  { key: 'home.cta_primary', group: 'Home', label: 'Main button', standard: 'View the work' },
  { key: 'home.cta_secondary', group: 'Home', label: 'Second button', standard: 'Order a drawing' },
  { key: 'home.stats', group: 'Home', label: 'Facts under the introduction', standard: '100+|Artworks created\nKIPS · ICM|Journalism & media training\nNairobi|Based in Kenya', multiline: true, hint: `${LIST} Each line: figure | label.` },
  { key: 'home.disciplines', group: 'Home', label: 'Three areas (drawing, camera, journalism)', standard: 'Drawing|Pencil portraits, landscapes, and nature and wildlife drawings.|See the drawings\nCamera & Video|Camera work and video for documentaries, events and news.|Watch the reels\nJournalism & Editing|Trained in journalism at KIPS College and ICM. Experienced in editing.|About me', multiline: true, hint: `${LIST} Each line: title | text | link text.` },
  { key: 'home.selected_title', group: 'Home', label: 'Selected work heading', standard: 'From the studio' },
  { key: 'home.collections_title', group: 'Home', label: 'Collections heading', standard: 'Browse by subject' },
  { key: 'home.process_title', group: 'Home', label: 'How it works heading', standard: 'Four steps' },
  { key: 'home.process_intro', group: 'Home', label: 'How it works introduction', standard: 'You always know what happens next.' },
  { key: 'home.process', group: 'Home', label: 'How it works steps', standard: 'Tell us your idea|Share what you want, your photos and your deadline.\nGet a quote|You get a clear price and timeline before we start.\nDrawing and updates|You see previews as the work goes on.\nDelivery|You approve the final piece, then it is delivered to you.', multiline: true, hint: `${LIST} Each line: step title | text.` },
  { key: 'home.services_title', group: 'Home', label: 'Services heading', standard: 'Services and prices' },
  { key: 'home.clients_title', group: 'Home', label: 'Clients heading', standard: 'What clients say' },
  { key: 'home.cta_title', group: 'Home', label: 'Closing box heading', standard: 'Order a drawing or ask about video work' },
  { key: 'home.cta_text', group: 'Home', label: 'Closing box text', standard: 'Send us your idea, photos and deadline. We will reply with next steps.' },
  { key: 'home.cta_primary_button', group: 'Home', label: 'Closing box main button', standard: 'Send a message' },
  { key: 'home.cta_secondary_button', group: 'Home', label: 'Closing box second button', standard: 'View services & pricing' },

  // About
  { key: 'about.bio_1', group: 'About', label: 'Introduction, paragraph 1', standard: 'I am an artist and journalist. I taught myself to draw, and I draw portraits, landscapes and nature. I also work with a camera.', multiline: true },
  { key: 'about.bio_2', group: 'About', label: 'Introduction, paragraph 2', standard: 'I trained in journalism at KIPS College and ICM. That training covers camera work and editing, and I use it in both my video and my drawing.', multiline: true },
  { key: 'about.areas', group: 'About', label: 'Areas of practice', standard: 'Portraits|Detailed pencil portraits.\nLandscapes|Pencil landscapes with careful attention to light and shadow.\nNature & wildlife|Plants, animals and forest scenes.\nCamera & video|Camera work and video for news and events.', multiline: true, hint: `${LIST} Each line: title | text.` },
  { key: 'about.education', group: 'About', label: 'Education and training', standard: 'KIPS College|Diploma in Journalism|Training in journalism, camera work and video editing.\nICM (International College of Management)|Diploma Certificate|Certificate in media production and editing.\nSelf-taught artist|Pencil art|Years of practice in portrait, landscape and nature drawing.', multiline: true, hint: `${LIST} Each line: institution | credential | text.` },
  { key: 'about.approach_title', group: 'About', label: 'How I work heading', standard: 'How I work' },
  { key: 'about.approach_1', group: 'About', label: 'How I work, paragraph 1', standard: 'Every drawing starts with the subject. I take time with the details and keep you updated as I work.', multiline: true },
  { key: 'about.approach_2', group: 'About', label: 'How I work, paragraph 2', standard: 'My journalism training helps me tell the story behind each piece, and pay attention to detail.', multiline: true },
  { key: 'about.achievements', group: 'About', label: 'Achievements', standard: 'Over 100 artworks completed\nFeatured in local art exhibitions\nProfessional journalism projects documented\nWork for private collectors and companies', multiline: true, hint: LIST },
  { key: 'about.cta_title', group: 'About', label: 'Closing line', standard: 'Want to work together?' },

  // Services
  { key: 'services.intro', group: 'Services', label: 'Introduction', standard: 'Each piece is priced by size and detail. The prices below are starting points.', multiline: true },
  { key: 'services.process_title', group: 'Services', label: 'Ordering steps heading', standard: 'How ordering works' },
  { key: 'services.process', group: 'Services', label: 'Ordering steps', standard: 'Tell us your idea|Share what you want, the size, and any photos.\nGet a quote|You get a clear price and timeline before work begins.\nDrawing and updates|You see previews as the work goes on.\nDelivery|You approve the final piece, then it is delivered to you.', multiline: true, hint: `${LIST} Each line: step title | text.` },
  { key: 'services.faq_title', group: 'Services', label: 'Questions heading', standard: 'Frequently asked' },
  { key: 'services.faq', group: 'Services', label: 'Questions and answers', standard: 'How long does a drawing take?|It depends on the piece. Portraits usually take 2–3 weeks, landscapes 3–4 weeks and nature drawings about 2 weeks. Rush orders may cost extra.\nWhat materials do you use?|Graphite and charcoal pencils on good acid-free paper.\nDo you offer framing?|Yes. Framing is available as an extra. We work with trusted framers.\nCan I ask for changes?|Most orders include changes. You see previews at key stages, before the final piece.', multiline: true, hint: `${LIST} Each line: question | answer.` },
  { key: 'services.cta_title', group: 'Services', label: 'Closing box heading', standard: 'Not sure what you need?' },
  { key: 'services.cta_text', group: 'Services', label: 'Closing box text', standard: 'Tell us your idea and we will suggest an option and a price range.' },

  // Journalism & video
  { key: 'journalism.title', group: 'Journalism & video', label: 'Title', standard: 'Video and journalism' },
  { key: 'journalism.intro', group: 'Journalism & video', label: 'Introduction', standard: '{artist} is a trained journalist. Her formal training in journalism is from KIPS College and ICM, with practical skill in camera operations and editing. She brings that background to every project, whether it is a news piece, an event or a documentary.', multiline: true },
  { key: 'journalism.capabilities', group: 'Journalism & video', label: 'What is included', standard: 'Camera operation for news, events and documentaries\nVideo production from planning to finished edit\nProfessional editing suite and fast turnaround\nReporting and storytelling grounded in journalism training', multiline: true, hint: LIST },
  { key: 'journalism.cta', group: 'Journalism & video', label: 'Button', standard: 'Ask about a video project' },
  { key: 'journalism.price_note', group: 'Journalism & video', label: 'Price note', standard: 'Video work is priced per project.' },
  { key: 'journalism.reel_title', group: 'Journalism & video', label: 'Reel heading', standard: 'Selected video' },
  { key: 'journalism.empty', group: 'Journalism & video', label: 'Shown when no videos are published yet', standard: 'No video work is published yet. Videos will be added here once they are ready.', hint: 'Shown only while no video is published.' },

  // Work
  { key: 'work.title', group: 'Work', label: 'Title', standard: 'Drawings and series' },
  { key: 'work.intro', group: 'Work', label: 'Introduction', standard: 'Pencil drawings and studies by {artist}. Choose a collection, or open a piece for details.', multiline: true },
  { key: 'work.empty', group: 'Work', label: 'Shown when there is no work yet', standard: 'The collection is being prepared. Please check back soon.' },
  { key: 'work.order_title', group: 'Work', label: 'Closing box heading', standard: 'Want something similar?' },
  { key: 'work.order_text', group: 'Work', label: 'Closing box text', standard: 'Most drawings can be made to your size and subject.' },
  { key: 'work.order_button', group: 'Work', label: 'Closing box button', standard: 'Send a request' },

  // Contact
  { key: 'contact.title', group: 'Contact', label: 'Title', standard: 'Contact' },
  { key: 'contact.get_in_touch_title', group: 'Contact', label: 'Side heading', standard: 'Get in touch' },
  { key: 'contact.get_in_touch_text', group: 'Contact', label: 'Side text', standard: 'Send us a message using the form. It helps to include the size, your deadline and any photos.', multiline: true, hint: 'The reply time from Website settings is added after this text.' },
  { key: 'contact.brief_title', group: 'Contact', label: 'What to include heading', standard: 'What to include' },
  { key: 'contact.brief', group: 'Contact', label: 'What to include', standard: 'What you want, and the subject\nThe size you need\nYour timeline\nA budget in KSh or USD, if you have one', multiline: true, hint: LIST },

  // Footer
  { key: 'footer.blurb', group: 'Footer', label: 'Text under the logo', standard: 'Pencil drawings, camera work and video by {artist}.' },
  { key: 'footer.rights', group: 'Footer', label: 'Copyright line', standard: 'All artwork, photos and video on this site belong to {artist}. Do not reuse them without permission.', multiline: true },
];

const FIELD_BY_KEY = new Map(TEXT_FIELDS.map((f) => [f.key, f]));
const STORE_PREFIX = 'text.';

/** Saved values as typed in the admin (blank means "use the standard wording"). */
export async function getStoredText(): Promise<Record<string, string>> {
  const rows = await query<{ key: string; value: string }>(
    `SELECT key, value FROM site_settings WHERE key LIKE 'text.%'`
  );
  return Object.fromEntries(rows.map((r) => [r.key.slice(STORE_PREFIX.length), r.value]));
}

/** The wording shown on the site: the saved text, or the standard text when none is saved. */
export async function getSiteText(): Promise<Record<string, string>> {
  const stored = await getStoredText();
  return Object.fromEntries(
    TEXT_FIELDS.map((f) => {
      const value = stored[f.key]?.trim() ? stored[f.key] : f.standard;
      return [f.key, value.replaceAll('{artist}', siteConfig.artistName)];
    })
  );
}

/** Saves the submitted fields. Fields not in the list are ignored. */
export async function saveSiteText(values: Record<string, string>): Promise<void> {
  for (const [key, raw] of Object.entries(values)) {
    if (!FIELD_BY_KEY.has(key)) continue;
    const value = raw.trim().slice(0, 4000);
    if (value === '') {
      await query('DELETE FROM site_settings WHERE key = $1', [STORE_PREFIX + key]);
    } else {
      await query(
        `INSERT INTO site_settings (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [STORE_PREFIX + key, value]
      );
    }
  }
}

/** Splits a list field into lines. */
export function lines(value: string): string[] {
  return value.split('\n').map((s) => s.trim()).filter(Boolean);
}

/** Splits one list line into its "|" separated parts. */
export function parts(line: string): string[] {
  return line.split('|').map((s) => s.trim());
}
