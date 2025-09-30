import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ProcessedComment } from "@/app/lib/types";
import { formatDistanceToNow } from "date-fns";
import { User, Building, Users, University } from "lucide-react";
import { SentimentBadge } from "./sentiment-badge";

const stakeholderIcons = {
  Company: Building,
  Professional: User,
  Citizen: User,
  Association: Users,
};

export function CommentCard({ comment }: { comment: ProcessedComment }) {
  const StakeholderIcon = stakeholderIcons[comment.stakeholder.type] || University;
  const stakeholderInitial = comment.stakeholder.name.charAt(0).toUpperCase();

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
        <p className="text-base font-semibold leading-relaxed text-primary/90">{`"${comment.summary}"`}</p>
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
      <CardFooter>
        <SentimentBadge sentiment={comment.sentiment} />
      </CardFooter>
    </Card>
  );
}
