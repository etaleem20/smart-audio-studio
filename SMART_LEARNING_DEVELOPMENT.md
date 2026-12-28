# Smart Learning Studio — preview 0.2
Separate preview; open `studio.html`. The 14 original files remain byte-for-byte unchanged. No bookmark export, private URL collection, credentials, or personal progress is committed.
 
## Current features
- Local bookmark HTML / URL import, deduplication, editable curriculum category and source-review status. Individual video IDs are deduplicated in the video catalog.
- Educational and personal-listening scopes, Urdu/English/unknown/other audio-language filters, channel/playlist membership, progress, favorite/later, archived/paused groups and restore; individual manual link and metadata refresh.
- The existing 12 introductory lessons with original text/reference/practice, new local knowledge checks, notes, related video assignment and title-based candidates; transfer to the preserved audio page.
- Extra learning queue, search and same-origin local JSON backup. Video player uses the public official YouTube IFrame Player API, only after a user opens it. No audio extraction or download.
- Public playlist/channel metadata via official API, pagination in bounded batches, resume after error, upload and playlist membership (one video record). Not yet live-tested against a configured API.
- Metadata counts can differ from visible/accessible videos. Private, deleted, geographically restricted and non-embeddable content may be unavailable. No claim to complete or verified curriculum yet.

## Secure optional API on Vercel
Set **YOUTUBE_API_KEY** and **SLS_ACCESS_TOKEN** as server-only environment variables on the preview project, not in source or the browser. The client prompts for the Studio access token only for the current session. Use a powerful randomly generated token and restrict the Google key to YouTube Data API v3. Do not use the service publicly or share the token. Use the free quota and never enable a paid upgrade without approval. Calls are user-triggered; the browser processes bounded batches (five pages per button press), checks errors, and saves progress. A persistent cross-session/server-wide rate limiter, automatic scheduled refresh and metadata retention lifecycle are not implemented yet. Review official YouTube developer policies and complete the retention controls before activating an ongoing API connection. 
API path: `/api/youtube`. If either secret is absent the endpoint returns 503. No auto-creation of API keys, billing, or secrets.
 
## Privacy and limitations
Personal bookmark imports, notes and progress remain in the user's current browser; different hostnames do not share this state. Export a JSON backup before migration or clearing browser data. The prior 12 lesson flags are read from the original storage on the same hostname; original storage remains unchanged. API configuration, source-by-source verification, full nine-category curriculum, cross-device sync, and browser/device acceptance tests remain separate tasks. ChatGPT gets only the lesson text when its button is clicked; no API charge or Plus API entitlement is assumed.
