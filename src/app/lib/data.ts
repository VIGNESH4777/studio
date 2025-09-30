import type { StakeholderComment } from './types';

export const stakeholderComments: StakeholderComment[] = [
  {
    id: 'comment-1',
    stakeholder: { name: 'Tech Solutions Inc.', type: 'Company' },
    comment: 'The proposed changes to Section 135 are a step in the right direction. We believe this will streamline compliance for large corporations and encourage more meaningful CSR activities. Our only concern is the ambiguity in reporting requirements, which should be clarified.',
    submittedAt: new Date('2023-10-26T10:00:00Z'),
  },
  {
    id: 'comment-2',
    stakeholder: { name: 'Ananya Sharma', type: 'Professional' },
    comment: 'I strongly object to the amendment in Rule 8. This will place an undue burden on small and medium-sized practitioners. The financial implications have not been thought through, and it seems to favor larger firms exclusively. This is unacceptable and needs a complete rethink.',
    submittedAt: new Date('2023-10-26T11:30:00Z'),
  },
  {
    id: 'comment-3',
    stakeholder: { name: 'Ravi Kumar', type: 'Citizen' },
    comment: 'The document is quite long, but I read through it. It seems okay for the most part. I don\'t have any major issues with it.',
    submittedAt: new Date('2023-10-27T14:00:00Z'),
  },
  {
    id: 'comment-4',
    stakeholder: { name: 'All India Merchants Association', type: 'Association' },
    comment: 'We appreciate the opportunity to provide feedback. Regarding the proposed GST integration, we suggest developing a phased rollout. Starting with a pilot program for select industries could help identify and resolve potential technical glitches before a nationwide implementation. This would ensure a smoother transition for everyone involved.',
    submittedAt: new Date('2023-10-28T09:45:00Z'),
  },
  {
    id: 'comment-5',
    stakeholder: { name: 'Priya Desai', type: 'Professional' },
    comment: 'The removal of the mandatory board meeting for minor resolutions is a welcome change. It simplifies governance. However, what about the mechanism for shareholder dissent in such cases? It might be beneficial to introduce a digital voting window of 48 hours for shareholders to register objections if any.',
    submittedAt: new Date('2023-10-28T16:20:00Z'),
  },
  {
    id: 'comment-6',
    stakeholder: { name: 'Global Exports Ltd.', type: 'Company' },
    comment: 'This is a disaster. The new export documentation protocol adds three extra steps without any clear benefit. It will increase our turnaround time by at least two business days, making us less competitive internationally. We cannot support this amendment in its current form.',
    submittedAt: new Date('2023-10-29T12:00:00Z'),
  },
  {
    id: 'comment-7',
    stakeholder: { name: 'Citizen Voice Forum', type: 'Association' },
    comment: 'The focus on transparency is commendable. We support the initiative to make beneficial ownership data public. This will enhance corporate accountability.',
    submittedAt: new Date('2023-10-30T18:00:00Z'),
  },
];
