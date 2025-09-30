"use client"

import * as React from "react"
import { Pie, PieChart, Cell, Label, LabelList } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import type { ProcessedComment, Sentiment } from "@/app/lib/types";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

const chartConfig = {
  positive: { label: "Positive", color: "hsl(var(--chart-2))" },
  negative: { label: "Negative", color: "hsl(var(--chart-4))" },
  neutral: { label: "Neutral", color: "hsl(var(--chart-3))" },
  suggestive: { label: "Suggestive", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig

export function SentimentPieChart({ comments }: { comments: ProcessedComment[] }) {
  const chartData = React.useMemo(() => {
    if (comments.length === 0) {
      return [
        { name: 'positive', count: 0, fill: "hsl(var(--chart-2))"},
        { name: 'negative', count: 0, fill: "hsl(var(--chart-4))"},
        { name: 'neutral', count: 1, fill: "hsl(var(--chart-3))"},
        { name: 'suggestive', count: 0, fill: "hsl(var(--chart-1))"},
      ];
    }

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
  const hasData = useMemo(() => totalComments > 0, [totalComments]);


  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full aspect-square relative">
       {!hasData && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          </div>
        )}
      <PieChart>
        <ChartTooltip
          cursor={true}
          content={<ChartTooltipContent hideLabel={!hasData} hideIndicator={!hasData} />}
        />
        <Pie
          data={chartData}
          dataKey="count"
          nameKey="name"
          innerRadius={60}
          strokeWidth={hasData ? 2 : 0}
          outerRadius={hasData ? 90 : 100}
          paddingAngle={hasData ? 2 : 0}
        >
          {hasData && (
            <LabelList
                dataKey="count"
                className="fill-background dark:fill-foreground"
                stroke="none"
                fontSize={12}
                formatter={(value: number) => {
                    if (!totalComments) return ''
                    const percentage = (value / totalComments) * 100
                    return percentage > 5 ? `${Math.round(percentage)}%` : ''
                }}
            />
          )}
          {chartData.map((entry) => (
             <Cell key={entry.name} fill={entry.fill} className={cn(
                "transition-opacity",
                !hasData ? "opacity-20" : "hover:opacity-80"
             )} />
          ))}
        </Pie>
        {hasData && (
            <ChartLegend
            content={<ChartLegendContent nameKey="name" className="data-[align=center]:justify-center" />}
            className="-mt-4"
            />
        )}
      </PieChart>
      {hasData && (
        <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
            style={{pointerEvents: 'none'}}
        >
          <div className="text-3xl font-bold">{totalComments}</div>
          <div className="text-xs text-muted-foreground">Comments</div>
        </div>
        )}
    </ChartContainer>
  )
}
