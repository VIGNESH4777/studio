"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { ProcessedComment, Sentiment } from "@/app/lib/types";

const chartConfig = {
  positive: { label: "Positive", color: "hsl(var(--chart-2))" },
  negative: { label: "Negative", color: "hsl(var(--chart-4))" },
  neutral: { label: "Neutral", color: "hsl(var(--chart-3))" },
  suggestive: { label: "Suggestive", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig;

export function SentimentBarChart({ comments }: { comments: ProcessedComment[] }) {
  const chartData = React.useMemo(() => {
    const sentimentCounts: Record<Sentiment, number> = {
      positive: 0,
      negative: 0,
      neutral: 0,
      suggestive: 0,
    };

    comments.forEach(comment => {
      sentimentCounts[comment.sentiment]++;
    });

    return (Object.keys(chartConfig) as Sentiment[]).map(sentiment => ({
      sentiment,
      count: sentimentCounts[sentiment] || 0,
      fill: chartConfig[sentiment].color,
    }));
  }, [comments]);
  
  return (
    <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
      <BarChart 
        accessibilityLayer 
        data={chartData}
        margin={{ top: 20, right: 20, bottom: 0, left: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="sentiment"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => chartConfig[value as Sentiment].label}
        />
        <YAxis />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar 
            dataKey="count" 
            radius={8} 
            barSize={40}
        />
      </BarChart>
    </ChartContainer>
  )
}
