import { useState } from 'react';
import {
  Search,
  ExternalLink,
  Briefcase,
  MapPin,
  Users,
  HeadphonesIcon,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Globe
} from 'lucide-react';
import {
  JOB_TITLES,
  JOB_BOARDS,
  LOCATION,
  type JobTitle
} from '../data/jobSearchConfig';

interface SearchLink {
  name: string;
  url: string;
  icon?: string;
}

function generateLinkedInSearchUrl(searchTerm: string): string {
  const query = encodeURIComponent(`${searchTerm} ${LOCATION}`);
  return `https://www.linkedin.com/jobs/search/?keywords=${query}&location=Israel`;
}

function generateGoogleSearchUrl(searchTerm: string): string {
  const query = encodeURIComponent(`${searchTerm} ${LOCATION} jobs`);
  return `https://www.google.com/search?q=${query}`;
}

function generateIndeedSearchUrl(searchTerm: string): string {
  const query = encodeURIComponent(searchTerm);
  return `https://il.indeed.com/jobs?q=${query}&l=Israel`;
}

function generateGlassdoorSearchUrl(searchTerm: string): string {
  const query = encodeURIComponent(`${searchTerm}`);
  return `https://www.glassdoor.com/Job/israel-${query.toLowerCase().replace(/\s+/g, '-')}-jobs-SRCH_IL.0,6_IN119_KO7,${7 + query.length}.htm`;
}

function generateAllJobsSearchUrl(searchTerm: string): string {
  const query = encodeURIComponent(searchTerm);
  return `https://www.alljobs.co.il/SearchResultsGuest.aspx?page=1&position=${query}`;
}

function generateStartupNationSearchUrl(searchTerm: string): string {
  const query = encodeURIComponent(searchTerm);
  return `https://finder.startupnationcentral.org/jobs?search=${query}`;
}

function getSearchLinks(jobTitle: JobTitle): SearchLink[] {
  const primaryTerm = jobTitle.searchTerms[0];

  return [
    { name: 'LinkedIn', url: generateLinkedInSearchUrl(primaryTerm) },
    { name: 'Google Jobs', url: generateGoogleSearchUrl(primaryTerm) },
    { name: 'Indeed Israel', url: generateIndeedSearchUrl(primaryTerm) },
    { name: 'Glassdoor', url: generateGlassdoorSearchUrl(primaryTerm) },
    { name: 'AllJobs', url: generateAllJobsSearchUrl(primaryTerm) },
    { name: 'Startup Nation', url: generateStartupNationSearchUrl(primaryTerm) },
  ];
}

function JobTitleCard({ jobTitle }: { jobTitle: JobTitle }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const searchLinks = getSearchLinks(jobTitle);
  const Icon = jobTitle.category === 'customer_success' ? Users : HeadphonesIcon;
  const categoryColor = jobTitle.category === 'customer_success'
    ? 'from-emerald-500 to-teal-500'
    : 'from-blue-500 to-cyan-500';
  const categoryBg = jobTitle.category === 'customer_success'
    ? 'bg-emerald-500/10 border-emerald-500/30'
    : 'bg-blue-500/10 border-blue-500/30';

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-gray-600 transition-all">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${categoryColor} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-1">
                {jobTitle.title}
              </h3>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <MapPin className="w-4 h-4" />
                <span>{LOCATION}</span>
              </div>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${categoryBg} ${
            jobTitle.category === 'customer_success' ? 'text-emerald-400' : 'text-blue-400'
          }`}>
            {jobTitle.category === 'customer_success' ? 'Customer Success' : 'Customer Support'}
          </span>
        </div>

        {/* Quick Search Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {searchLinks.slice(0, 3).map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white text-sm rounded-lg transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {link.name}
              <ExternalLink className="w-3 h-3" />
            </a>
          ))}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-700/50 hover:bg-gray-700 text-gray-400 hover:text-gray-300 text-sm rounded-lg transition-colors"
          >
            {isExpanded ? 'Less' : 'More'}
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Section */}
      {isExpanded && (
        <div className="border-t border-gray-700 p-5 bg-gray-800/50">
          {/* All Search Links */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-400 mb-2">Search on:</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {searchLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-700/50 hover:bg-gray-700 text-gray-300 hover:text-white text-sm rounded-lg transition-colors group"
                >
                  <span>{link.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>

          {/* Alternative Search Terms */}
          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-2">Also search for:</h4>
            <div className="flex flex-wrap gap-2">
              {jobTitle.searchTerms.slice(1).map((term) => (
                <a
                  key={term}
                  href={generateLinkedInSearchUrl(term)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-700/30 hover:bg-gray-700 text-gray-400 hover:text-gray-300 text-xs rounded-md transition-colors"
                >
                  {term}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function JobSearchPage() {
  const [filter, setFilter] = useState<'all' | 'customer_success' | 'customer_support'>('all');

  const filteredJobs = JOB_TITLES.filter(job =>
    filter === 'all' || job.category === filter
  );

  const openAllLinkedIn = () => {
    JOB_TITLES.forEach((job, index) => {
      setTimeout(() => {
        window.open(generateLinkedInSearchUrl(job.searchTerms[0]), '_blank');
      }, index * 500); // Stagger opening to avoid popup blockers
    });
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl mb-4">
          <Briefcase className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Job Search Agent
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Find Customer Success and Support leadership roles in Israel.
          Click on any job board link to search for positions.
        </p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-white">{JOB_TITLES.length}</div>
          <div className="text-gray-400 text-sm">Job Titles</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-emerald-400">
            {JOB_TITLES.filter(j => j.category === 'customer_success').length}
          </div>
          <div className="text-gray-400 text-sm">Customer Success</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-blue-400">
            {JOB_TITLES.filter(j => j.category === 'customer_support').length}
          </div>
          <div className="text-gray-400 text-sm">Customer Support</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            All Roles
          </button>
          <button
            onClick={() => setFilter('customer_success')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'customer_success'
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            Customer Success
          </button>
          <button
            onClick={() => setFilter('customer_support')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'customer_support'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            Customer Support
          </button>
        </div>

        <button
          onClick={openAllLinkedIn}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Open All on LinkedIn
        </button>
      </div>

      {/* Job Title Cards */}
      <div className="space-y-4">
        {filteredJobs.map((jobTitle) => (
          <JobTitleCard key={jobTitle.id} jobTitle={jobTitle} />
        ))}
      </div>

      {/* Job Boards Reference */}
      <div className="mt-10 p-6 bg-gray-800/50 rounded-xl border border-gray-700">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-purple-400" />
          Popular Job Boards in Israel
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {JOB_BOARDS.map((board) => (
            <a
              key={board.name}
              href={`https://${board.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-700/50 hover:bg-gray-700 text-gray-300 hover:text-white text-sm rounded-lg transition-colors group"
            >
              <span>{board.name}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
            </a>
          ))}
        </div>
      </div>

      {/* Tips Section */}
      <div className="mt-6 p-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl border border-purple-500/20">
        <h2 className="text-lg font-semibold text-white mb-3">Search Tips</h2>
        <ul className="space-y-2 text-gray-300 text-sm">
          <li className="flex items-start gap-2">
            <span className="text-purple-400 mt-1">•</span>
            <span>Try different variations like "CSM" instead of "Customer Success Manager"</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 mt-1">•</span>
            <span>Set up job alerts on LinkedIn for each role to get notified of new positions</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 mt-1">•</span>
            <span>Check company career pages directly for Israeli startups and tech companies</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 mt-1">•</span>
            <span>Use Hebrew keywords on local job boards like AllJobs and Drushim</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
