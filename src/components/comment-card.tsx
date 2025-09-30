import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ProcessedComment, StakeholderComment } from "@/app/lib/types";
import { formatDistanceToNow } from "date-fns";
import { User, Building, Users, University, Sparkles } from "lucide-react";
import { SentimentBadge } from "./sentiment-badge";
import { Skeleton } from "./ui/skeleton";

const stakeholderIcons = {
  Company: Building,
  Professional: User,
  Citizen: User,
  Association: Users,
};

// Check if a comment has been processed by checking for the sentiment property
function isProcessedComment(comment: StakeholderComment | ProcessedComment): comment is ProcessedComment {
  return 'sentiment' in comment;
}


export function CommentCard({ comment }: { comment: StakeholderComment | ProcessedComment }) {
  const StakeholderIcon = stakeholderIcons[comment.stakeholder.type] || University;
  const stakeholderInitial = comment.stakeholder.name.charAt(0).toUpperCase();

  const processed = isProcessedComment(comment);

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarFallback className="bg-secondary">
                <StakeholderIcon className="h-5 w-5 text-secondary-foreground" />
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">{comment.stakeholder.name}</CardTitle>
              <CardDescription>{comment.stakeholder.type}</CardDescription>
            </div>
          </div>
          <p className="text-sm text-muted-foreground flex-shrink-0">
            {formatDistanceToNow(comment.submittedAt, { addSuffix: true })}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {processed ? (
           <p className="text-base font-semibold leading-relaxed text-primary/90">{`"${comment.summary}"`}</p>
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted-foreground italic">
            <Sparkles className="h-4 w-4 text-primary/50" />
            <span>AI summary will be generated for this comment.</span>
          </div>
        )}
        
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1" className="border-none">
            <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline [&[data-state=open]>svg]:text-primary">
              View original comment
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-sm text-foreground/80 whitespace-pre-wrap">{comment.comment}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
      {processed && (
        <CardFooter>
            <SentimentBadge sentiment={comment.sentiment} />
        </CardFooter>
      )}
    </Card>
  );
}
