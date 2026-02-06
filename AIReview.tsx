'use client';

import { useState } from 'react';

interface AIReviewProps {
  getToken: () => string | null;
  articlesCount: number;
}

interface ArticleScore {
  clarity: number;
  completeness: number;
  structure: number;
  assumptions: number;
  examples: number;
  tone: number;
  actionability: number;
}

interface Problem {
  dimension: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  issue: string;
  location: string;
}

interface RewriteSuggestion {
  before: string;
  after: string;
  why_better: string;
}

interface ArticleReview {
  article_number: number;
  title: string;
  category: string;
  overall_score: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  estimated_fix_time_minutes: number;
  scores: ArticleScore;
  problems: Problem[];
  top_3_fixes: string[];
  rewrite_suggestions: RewriteSuggestion;
}

interface KBWideIssues {
  terminology_inconsistencies: string[];
  coverage_gaps: string[];
  redundant_content: string[];
  structure_inconsistencies: string;
}

interface ROIEstimate {
  estimated_support_tickets_prevented_per_month: number;
  estimated_time_to_fix_all_critical: string;
  expected_kb_score_after_fixes: number;
}

interface ReviewResult {
  overall_kb_score: number;
  total_articles: number;
  critical_issues_count: number;
  articles: ArticleReview[];
  kb_wide_issues: KBWideIssues;
  industry_recommendations: string[];
  roi_estimate: ROIEstimate;
}

export default function AIReview({ getToken, articlesCount }: AIReviewProps) {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<ReviewResult | null>(null);
  const [error, setError] = useState('');
  const [industry, setIndustry] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [expandedArticle, setExpandedArticle] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'priority' | 'kb-wide' | 'roi'>('priority');

  const handleReview = async () => {
    if (!industry.trim()) {
      setError('Please select or enter your industry');
      return;
    }

    if (articlesCount === 0) {
      setError('Please add some articles before requesting a review');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setReview(null);

      const token = getToken();
      const response = await fetch('/api/ai/review', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ industry }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Review failed');
      }

      setReview(data.review);
      setShowReview(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            🤖 AI-Powered Knowledge Base Review
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Get intelligent feedback on your knowledge base using Claude AI. Receive industry-specific recommendations and actionable insights to improve your documentation.
          </p>

          {!showReview ? (
            <>
              {/* Industry Selection */}
              <div className="mb-4">
                <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-2">
                  Select Your Industry:
                </label>
                <select
                  id="industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                >
                  <option value="">Choose your industry...</option>
                  <option value="SaaS">SaaS / Software</option>
                  <option value="Healthcare">Healthcare / Medical</option>
                  <option value="IoT">IoT / Hardware</option>
                  <option value="E-commerce">E-commerce / Retail</option>
                  <option value="Financial Services">Financial Services / FinTech</option>
                  <option value="Education">Education / EdTech</option>
                  <option value="Marketing">Marketing / Advertising</option>
                  <option value="Manufacturing">Manufacturing / Industrial</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
                  {error}
                </div>
              )}

              {/* Review Button */}
              <button
                onClick={handleReview}
                disabled={loading || articlesCount === 0}
                className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    ✨ Get AI Review ({articlesCount} articles)
                  </>
                )}
              </button>
            </>
          ) : (
            /* Review Results */
            <div className="space-y-4">
              {/* Overall Score */}
              <div className="bg-white rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">Overall Score</h4>
                  <span className="text-3xl font-bold text-purple-600">{review?.overall_score}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all"
                    style={{ width: `${review?.overall_score}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-2">{review?.summary}</p>
              </div>

              {/* Strengths */}
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <span className="text-green-600">✓</span> Strengths
                </h4>
                <ul className="space-y-1">
                  {review?.strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Improvements */}
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <span className="text-orange-600">⚡</span> Areas for Improvement
                </h4>
                <ul className="space-y-1">
                  {review?.improvements.map((improvement, idx) => (
                    <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-orange-500 mt-0.5">•</span>
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Industry-Specific */}
              {review?.industry_specific && review.industry_specific.length > 0 && (
                <div className="bg-white rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <span className="text-blue-600">🎯</span> Industry-Specific Recommendations
                  </h4>
                  <ul className="space-y-1">
                    {review.industry_specific.map((rec, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {review?.recommendations && review.recommendations.length > 0 && (
                <div className="bg-white rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <span className="text-purple-600">💡</span> Recommended Actions
                  </h4>
                  <ul className="space-y-1">
                    {review.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-purple-500 mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* New Review Button */}
              <button
                onClick={() => {
                  setShowReview(false);
                  setReview(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium text-sm"
              >
                ← Request New Review
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
