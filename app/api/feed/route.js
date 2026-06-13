import { fetchAllFeeds } from '../../../lib/fetchers';

export const dynamic = 'force-dynamic';
export const revalidate = 900; // 15 min

export async function GET() {
  const data = await fetchAllFeeds();
  return Response.json(data);
}
