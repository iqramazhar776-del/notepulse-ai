import { Meeting } from '../types';

export const SAMPLE_MEETINGS: Meeting[] = [
  {
    id: 'sample-1',
    title: 'Q3 Product Sprint Planning & AI Features Roadmap',
    date: 'Dec 7, 2026 • 10:00 AM',
    duration: '24m 15s',
    sourceType: 'sample',
    language: 'English',
    executiveSummary: 'The core product and engineering team convened to review Q3 sprint velocity and prioritize upcoming AI-powered features for NotePulse AI. Key consensus was reached on launching real-time audio streaming transcription and enhanced multi-language export capabilities by end of month. Resource bottlenecks in frontend state caching were addressed with assigned task owners.',
    participants: ['Sarah Jenkins (Product Lead)', 'Alex Rivera (Engineering)', 'Devon Vance (Design)', 'Priya Patel (AI Research)'],
    keyTopics: [
      'Sprint velocity and backlog refinement',
      'Real-time audio streaming architecture',
      'UI/UX consistency with Linear & Notion guidelines',
      'API rate limiting and cost optimization for Gemini 2.5 flash'
    ],
    keyDecisions: [
      'Adopt @google/genai SDK with structured JSON schemas for 100% reliable UI parsing.',
      'Prioritize dark mode and multi-language support across all 8 core languages.',
      'Set up weekly sync every Monday at 10 AM.'
    ],
    actionItems: [
      { id: 'act-1', task: 'Finalize OpenAPI schema for Gemini structured meeting output', assignee: 'Alex Rivera', priority: 'High', dueDate: 'Dec 10, 2026', completed: false },
      { id: 'act-2', task: 'Design sleek dropdown menus for theme and language selection', assignee: 'Devon Vance', priority: 'Medium', dueDate: 'Dec 12, 2026', completed: true },
      { id: 'act-3', task: 'Benchmark latency on audio base64 payload uploads', assignee: 'Priya Patel', priority: 'High', dueDate: 'Dec 14, 2026', completed: false }
    ],
    transcript: [
      { speaker: 'Sarah Jenkins', timestamp: '00:00', text: 'Good morning everyone. Let us kick off our Q3 sprint planning and review our roadmap priorities.' },
      { speaker: 'Alex Rivera', timestamp: '01:15', text: 'Backend endpoints for Gemini 2.5 flash are fully stable. We are seeing sub-second response times on structured JSON parsing.' },
      { speaker: 'Devon Vance', timestamp: '05:40', text: 'The Linear/Notion minimalist aesthetic is locked in. Single row sticky header with dropdowns looks extremely clean.' },
      { speaker: 'Priya Patel', timestamp: '12:20', text: 'Audio recording via MediaRecorder API converts cleanly to base64 inlineData for the model.' },
      { speaker: 'Sarah Jenkins', timestamp: '22:00', text: 'Fantastic work team. Let us review the action items and wrap up.' }
    ],
    createdAt: Date.now() - 86400000 * 2
  },
  {
    id: 'sample-2',
    title: 'Enterprise Client Discovery: Apex Global Logistics',
    date: 'Dec 6, 2026 • 2:30 PM',
    duration: '45m 10s',
    sourceType: 'sample',
    language: 'English',
    executiveSummary: 'Discovery session with Apex Global Logistics executives regarding enterprise deployment of automated meeting transcription across 500+ remote managers. Client emphasized strict data privacy, SOC2 compliance, and direct integration with Slack and Notion workspaces. Follow-up security review scheduled for Thursday.',
    participants: ['Marcus Sterling (Apex VP Ops)', 'Elena Rostova (Apex IT)', 'Sarah Jenkins (NotePulse AI)'],
    keyTopics: [
      'Enterprise deployment scale (500+ seats)',
      'Security, encryption, and data residency requirements',
      'Custom webhook integrations for Slack and Jira'
    ],
    keyDecisions: [
      'Agreed to provide custom enterprise security whitepaper by Wednesday.',
      'Scheduled a live sandbox demonstration for next week.'
    ],
    actionItems: [
      { id: 'act-201', task: 'Send enterprise SOC2 compliance documentation to Elena', assignee: 'Sarah Jenkins', priority: 'High', dueDate: 'Dec 9, 2026', completed: false },
      { id: 'act-202', task: 'Prepare custom sandbox instance with SSO enabled', assignee: 'Alex Rivera', priority: 'Medium', dueDate: 'Dec 11, 2026', completed: false }
    ],
    transcript: [
      { speaker: 'Marcus Sterling', timestamp: '00:05', text: 'Thanks for meeting with us. Our managers spend upwards of 15 hours a week in meetings without structured follow-ups.' },
      { speaker: 'Elena Rostova', timestamp: '08:30', text: 'Our primary concern is data privacy. How is audio and transcript data handled?' },
      { speaker: 'Sarah Jenkins', timestamp: '14:10', text: 'All data is processed securely via enterprise APIs with strict zero data retention guarantees for model training.' },
      { speaker: 'Marcus Sterling', timestamp: '35:00', text: 'That sounds promising. Let us proceed with the security review.' }
    ],
    createdAt: Date.now() - 86400000 * 5
  },
  {
    id: 'sample-3',
    title: 'Weekly Engineering & Infrastructure Standup',
    date: 'Dec 5, 2026 • 9:00 AM',
    duration: '18m 40s',
    sourceType: 'sample',
    language: 'English',
    executiveSummary: 'Weekly engineering sync covering cloud deployment stability, database migration metrics, and client bug reports. Zero critical incidents reported over the weekend. CDN cache optimization resulted in 35% faster load times globally.',
    participants: ['Alex Rivera', 'Priya Patel', 'Tom Chen'],
    keyTopics: [
      'Server uptime and error rates',
      'Vite build optimizations',
      'LocalStorage persistence testing'
    ],
    keyDecisions: [
      'Merge PR #412 for enhanced mobile responsive padding.'
    ],
    actionItems: [
      { id: 'act-301', task: 'Upgrade Tailwind packages and test production build bundle', assignee: 'Alex Rivera', priority: 'Medium', dueDate: 'Dec 8, 2026', completed: true }
    ],
    transcript: [
      { speaker: 'Alex Rivera', timestamp: '00:02', text: 'Morning team. Quick round-robin update. Systems are green.' },
      { speaker: 'Tom Chen', timestamp: '05:12', text: 'LocalStorage persistence is working smoothly across sessions.' },
      { speaker: 'Priya Patel', timestamp: '12:30', text: 'No issues on AI generation endpoints.' }
    ],
    createdAt: Date.now() - 86400000 * 7
  }
];
