import { stakeholderComments } from '@/app/lib/data';
import { SentimentDashboard } from '@/components/sentiment-dashboard';

export default async function Home() {
  return <SentimentDashboard initialComments={stakeholderComments} />;
}
