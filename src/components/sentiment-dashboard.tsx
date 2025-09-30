'use client';

import * as React from 'react';
import { MessageSquareQuote, Search, SlidersHorizontal, BarChart } from 'lucide-react';
import type { ProcessedComment, Sentiment, StakeholderType } from '@/app/lib/types';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SentimentPieChart } from '@/components/sentiment-pie-chart';
import { WordCloud } from '@/components/word-cloud';
import { CommentCard } from '@/components/comment-card';

type Keyword = {
  text: string;
  value: number;
};

export function SentimentDashboard({ initialComments, keywords: initialKeywords }: { initialComments: ProcessedComment[], keywords: string[] }) {
  const [comments, setComments] = React.useState<ProcessedComment[]>(initialComments);
  const [filteredComments, setFilteredComments] = React.useState<ProcessedComment[]>(initialComments);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [sentimentFilter, setSentimentFilter] = React.useState<Sentiment | 'all'>('all');
  const [stakeholderFilter, setStakeholderFilter] = React.useState<StakeholderType | 'all'>('all');

  const stakeholderTypes = React.useMemo(() => 
    [...new Set(initialComments.map(c => c.stakeholder.type))]
  , [initialComments]);

  const keywords = React.useMemo(() => {
    const frequencyMap: Record<string, number> = {};
    for (const keyword of initialKeywords) {
      const lowerKeyword = keyword.toLowerCase();
      frequencyMap[lowerKeyword] = (frequencyMap[lowerKeyword] || 0) + 1;
    }
    return Object.entries(frequencyMap)
      .map(([text, value]) => ({ text, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 50); // Limit to top 50 keywords
  }, [initialKeywords]);

  React.useEffect(() => {
    let newFilteredComments = comments;

    if (sentimentFilter !== 'all') {
      newFilteredComments = newFilteredComments.filter(c => c.sentiment === sentimentFilter);
    }

    if (stakeholderFilter !== 'all') {
      newFilteredComments = newFilteredComments.filter(c => c.stakeholder.type === stakeholderFilter);
    }

    if (searchTerm) {
      newFilteredComments = newFilteredComments.filter(c =>
        c.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.stakeholder.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredComments(newFilteredComments);
  }, [searchTerm, sentimentFilter, stakeholderFilter, comments]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center h-16 px-4 md:px-8 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <BarChart className="h-7 w-7 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Sentiment Insights</h1>
        </div>
      </header>
      
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          <Card className="p-4 bg-card/80">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="relative md:col-span-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search comments or stakeholders..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 md:col-span-2">
                <Select value={sentimentFilter} onValueChange={(value) => setSentimentFilter(value as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by Sentiment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sentiments</SelectItem>
                    <SelectItem value="positive">Positive</SelectItem>
                    <SelectItem value="negative">Negative</SelectItem>
                    <SelectItem value="neutral">Neutral</SelectItem>
                    <SelectItem value="suggestive">Suggestive</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={stakeholderFilter} onValueChange={(value) => setStakeholderFilter(value as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by Stakeholder" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stakeholders</SelectItem>
                    {stakeholderTypes.map(type => (
                       <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
          
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Sentiment Distribution</CardTitle>
                <CardDescription>Overall feedback sentiment</CardDescription>
              </CardHeader>
              <CardContent>
                <SentimentPieChart comments={comments} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Keyword Cloud</CardTitle>
                 <CardDescription>Trending topics in comments</CardDescription>
              </CardHeader>
              <CardContent>
                <WordCloud keywords={keywords} />
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <MessageSquareQuote className="h-6 w-6" />
              <h2 className="text-2xl font-bold">
                Comments ({filteredComments.length})
              </h2>
            </div>
            <div className="space-y-4">
              {filteredComments.length > 0 ? (
                filteredComments.map(comment => <CommentCard key={comment.id} comment={comment} />)
              ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No comments match the current filters.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
