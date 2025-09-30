export type Sentiment = 'positive' | 'negative' | 'neutral' | 'suggestive';

export type StakeholderType = 'Company' | 'Professional' | 'Citizen' | 'Association';

export type StakeholderComment = {
  id: string;
  stakeholder: {
    name: string;
    type: StakeholderType;
  };
  comment: string;
  submittedAt: Date;
};

export type ProcessedComment = StakeholderComment & {
  summary: string;
  sentiment: Sentiment;
  sentimentConfidence: number;
};
