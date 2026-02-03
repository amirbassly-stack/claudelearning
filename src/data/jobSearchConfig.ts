// Job Search Configuration for Israel-based Customer Success/Support roles

export interface JobTitle {
  id: string;
  title: string;
  searchTerms: string[]; // Alternative search terms including abbreviations
  category: 'customer_success' | 'customer_support';
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  source: string;
  postedDate?: string;
  description?: string;
  matchedSearchTerm: string;
}

export interface SearchResult {
  jobTitleId: string;
  listings: JobListing[];
  searchedAt: Date;
  status: 'pending' | 'searching' | 'completed' | 'error';
  error?: string;
}

export const JOB_TITLES: JobTitle[] = [
  {
    id: 'head-cs',
    title: 'Head of Customer Success',
    searchTerms: [
      'Head of Customer Success',
      'Head of CS',
      'Head of CSM',
      'VP Customer Success',
      'Director Customer Success',
    ],
    category: 'customer_success',
  },
  {
    id: 'head-support',
    title: 'Head of Customer Support',
    searchTerms: [
      'Head of Customer Support',
      'Head of Support',
      'VP Customer Support',
      'Director Customer Support',
    ],
    category: 'customer_support',
  },
  {
    id: 'tl-cs',
    title: 'Team Lead Customer Success',
    searchTerms: [
      'Team Lead Customer Success',
      'Team Leader Customer Success',
      'TL Customer Success',
      'Customer Success Team Lead',
      'CSM Team Lead',
      'CS Team Lead',
    ],
    category: 'customer_success',
  },
  {
    id: 'tl-support',
    title: 'Team Lead Customer Support',
    searchTerms: [
      'Team Lead Customer Support',
      'Team Leader Customer Support',
      'TL Customer Support',
      'Customer Support Team Lead',
      'Support Team Lead',
    ],
    category: 'customer_support',
  },
  {
    id: 'senior-cs',
    title: 'Senior Customer Success',
    searchTerms: [
      'Senior Customer Success',
      'Senior Customer Success Manager',
      'Senior CSM',
      'Sr Customer Success',
      'Sr CSM',
      'Senior CS Manager',
    ],
    category: 'customer_success',
  },
];

export const LOCATION = 'Israel';

// Job board URLs for reference (these are commonly used in Israel)
export const JOB_BOARDS = [
  { name: 'LinkedIn', domain: 'linkedin.com' },
  { name: 'Glassdoor', domain: 'glassdoor.com' },
  { name: 'Indeed', domain: 'indeed.com' },
  { name: 'Comeet', domain: 'comeet.com' },
  { name: 'Greenhouse', domain: 'greenhouse.io' },
  { name: 'AllJobs', domain: 'alljobs.co.il' },
  { name: 'Drushim', domain: 'drushim.co.il' },
  { name: 'Jobmaster', domain: 'jobmaster.co.il' },
  { name: 'StartupJobs Israel', domain: 'startupjobs.co.il' },
];

// Generate search queries for job boards
export function generateSearchQueries(jobTitle: JobTitle): string[] {
  return jobTitle.searchTerms.map(term => `${term} ${LOCATION}`);
}
