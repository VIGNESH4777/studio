import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Sentiment } from "@/app/lib/types";
import { Smile, Frown, Meh, Lightbulb } from "lucide-react";

type SentimentBadgeProps = {
  sentiment: Sentiment;
  className?: string;
};

const sentimentConfig: Record<Sentiment, { 
  label: string; 
  icon: React.ElementType; 
  variant: BadgeProps['variant'];
  className: string;
}> = {
  positive: {
    label: 'Positive',
    icon: Smile,
    variant: 'outline',
    className: 'border-green-600/50 text-green-700 bg-green-500/10 dark:text-green-400 dark:border-green-600/30',
  },
  negative: {
    label: 'Negative',
    icon: Frown,
    variant: 'destructive',
    className: 'bg-destructive/10 text-destructive border-destructive/50',
  },
  neutral: {
    label: 'Neutral',
    icon: Meh,
    variant: 'secondary',
    className: 'bg-secondary text-secondary-foreground/80 border-border',
  },
  suggestive: {
    label: 'Suggestive',
    icon: Lightbulb,
    variant: 'default',
    className: 'bg-primary/10 text-primary border-primary/50',
  },
};

export function SentimentBadge({ sentiment, className }: SentimentBadgeProps) {
  const config = sentimentConfig[sentiment];
  if (!config) return null;

  return (
    <Badge variant={config.variant} className={cn("gap-1.5 font-medium", config.className, className)}>
      <config.icon className="h-3.5 w-3.5" />
      <span>{config.label}</span>
    </Badge>
  );
}
