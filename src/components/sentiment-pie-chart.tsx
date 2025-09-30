"use client"

import * as React from "react"
import { Pie, PieChart, Cell } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import type { ProcessedComment, Sentiment } from "@/app/lib/types";

const chartConfig = {
  positive: { label: "Positive", color: "hsl(var(--chart-2))" },
  negative: { label: "Negative", color: "hsl(var(--chart-4))" },
  neutral: { label: "Neutral", color: "hsl(var(--chart-3))" },
  suggestive: { label: "Suggestive", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig

export function SentimentPieChart({ comments }: { comments: ProcessedComment[] }) {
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

    return Object.entries(sentimentCounts).map(([name, count]) => ({
      name: name as Sentiment,
      count,
      fill: chartConfig[name as Sentiment].color,
    }));
  }, [comments]);
  
  const totalComments = React.useMemo(() => comments.length, [comments]);

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full aspect-square">
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
          data={chartData}
          dataKey="count"
          nameKey="name"
          innerRadius={60}
          strokeWidth={5}
        >
          {chartData.map((entry) => (
             <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="name" />}
          className="-mt-4"
        />
      </PieChart>
    </ChartContainer>
  )
}
