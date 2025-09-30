'use client';

import * as React from 'react';
import { MessageSquareQuote, Search, BrainCircuit } from 'lucide-react';
import type { ProcessedComment, Sentiment, StakeholderType, StakeholderComment } from '@/app/lib/types';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SentimentPieChart } from '@/components/sentiment-pie-chart';
import { WordCloud } from '@/components/word-cloud';
import { CommentCard } from '@/components/comment-card';
import { processAllComments } from '@/app/actions';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';

// Check if a comment has been processed
function isProcessedComment(comment: StakeholderComment | ProcessedComment): comment is ProcessedComment {
  return 'sentiment' in comment;
}

export function SentimentDashboard({ initialComments }: { initialComments: StakeholderComment[] }) {
  const [comments, setComments] = React.useState<(StakeholderComment | ProcessedComment)[]>(initialComments);
  const [keywords, setKeywords] = React.useState<{ text: string; value: number }[]>([]);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [hasProcessed, setHasProcessed] = React.useState(false);

  const [filteredComments, setFilteredComments] = React.useState<(StakeholderComment | ProcessedComment)[]>(initialComments);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [sentimentFilter, setSentimentFilter] = React.useState<Sentiment | 'all'>('all');
  const [stakeholderFilter, setStakeholderFilter] = React.useState<StakeholderType | 'all'>('all');

  const stakeholderTypes = React.useMemo(() => 
    [...new Set(initialComments.map(c => c.stakeholder.type))]
  , [initialComments]);
  
  const handleProcessComments = async () => {
    setIsProcessing(true);
    setComments(initialComments); // Show initial comments with loading state
    setHasProcessed(false);
    try {
      const { processedComments, keywords: newKeywords } = await processAllComments();
      setComments(processedComments);
      
      const frequencyMap: Record<string, number> = {};
      newKeywords.forEach(keyword => {
        const lowerKeyword = keyword.toLowerCase();
        frequencyMap[lowerKeyword] = (frequencyMap[lowerKeyword] || 0) + 1;
      });
      const keywordData = Object.entries(frequencyMap)
        .map(([text, value]) => ({ text, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 50);

      setKeywords(keywordData);
      setHasProcessed(true);
    } catch (error) {
      console.error("Failed to process comments:", error);
      // You could show a toast notification here
      setComments(initialComments); // Revert to initial state on error
    } finally {
      setIsProcessing(false);
    }
  };
  
  React.useEffect(() => {
    handleProcessComments();
  }, []);

  React.useEffect(() => {
    let newFilteredComments = comments;

    if (sentimentFilter !== 'all') {
      newFilteredComments = newFilteredComments.filter(c => isProcessedComment(c) && c.sentiment === sentimentFilter);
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
  
  const processedCommentsForChart = React.useMemo(() => 
    comments.filter(isProcessedComment)
  , [comments]);

  const commentsToShow = hasProcessed ? filteredComments : initialComments;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 md:px-8 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            className="h-7 w-7 text-primary"
            fill="currentColor"
          >
            <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm41.48,85.19-25.2,40.33a12,12,0,0,1-19.6,2.3l-16-20h-4.35a12,12,0,0,1,0-24h16.48a12,12,0,0,1,9.8,4.7l8.28,10.35,17.48-27.93a12,12,0,1,1,21.92,13.7Z" />
          </svg>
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
                <Select value={sentimentFilter} onValueChange={(value) => setSentimentFilter(value as any)} disabled={!hasProcessed}>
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
                {(isProcessing || hasProcessed) ? (
                  <SentimentPieChart comments={processedCommentsForChart} />
                ) : (
                  <div className="flex items-center justify-center h-full min-h-[250px] text-muted-foreground">
                    <p>Click the button to generate AI insights.</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Keyword Cloud</CardTitle>
                 <CardDescription>Trending topics in comments</CardDescription>
              </CardHeader>
              <CardContent>
                {(isProcessing || hasProcessed) ? (
                  <WordCloud keywords={keywords} />
                ) : (
                  <div className="flex items-center justify-center h-full min-h-[250px] text-muted-foreground">
                    <p>Click the button to generate AI insights.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <MessageSquareQuote className="h-6 w-6" />
              <h2 className="text-2xl font-bold">
                Comments ({commentsToShow.length})
              </h2>
            </div>
            <div className="space-y-4">
              {isProcessing && !hasProcessed ? (
                Array.from({ length: initialComments.length }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className='space-y-2'>
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-4 w-24" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </CardHeader>
                    <CardContent>
                       <Skeleton className="h-5 w-full rounded-md" />
                    </CardContent>
                  </Card>
                ))
              ) : commentsToShow.length > 0 ? (
                commentsToShow.map(comment => <CommentCard key={comment.id} comment={comment} />)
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
