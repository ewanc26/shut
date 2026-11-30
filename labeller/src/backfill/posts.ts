// Reads the current version of queued posts from the public AppView, so a post edited or
// deleted since the archive was read is not labelled on stale text.
import { limitedFetch } from '../http/rate_limit.js';
import { APPVIEW } from '../profile/lookup.js';

/** The most URIs the AppView accepts in one request. */
export const POSTS_PER_REQUEST = 25;
const TIMEOUT_MS = 10_000;

export interface CurrentPost {
	uri: string;
	cid: string;
	record: unknown;
}

/**
 * Undefined when the server says to slow down. Posts that no longer exist are missing from the
 * result.
 */
export async function fetchPosts(
	uris: readonly string[],
	request: (url: URL) => Promise<Response> = limitedFetch({ timeoutMs: TIMEOUT_MS })
): Promise<CurrentPost[] | undefined> {
	const url = new URL('/xrpc/app.bsky.feed.getPosts', APPVIEW);
	for (const uri of uris) url.searchParams.append('uris', uri);
	const response = await request(url);
	if (response.status === 429) return undefined;
	if (!response.ok) throw new Error(`getPosts answered ${response.status}`);
	const { posts } = (await response.json()) as { posts?: unknown };
	if (!Array.isArray(posts)) throw new Error('getPosts sent no list of posts');
	return posts.flatMap((post): CurrentPost[] => {
		const { uri, cid, record } = (post ?? {}) as Record<string, unknown>;
		return typeof uri === 'string' && typeof cid === 'string' ? [{ uri, cid, record }] : [];
	});
}
