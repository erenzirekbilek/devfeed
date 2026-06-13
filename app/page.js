import { fetchAllFeeds } from '../lib/fetchers';
import FeedClient from './FeedClient';

export const revalidate = 900;

export default async function Home() {
  const data = await fetchAllFeeds();
  return <FeedClient data={data} />;
}
