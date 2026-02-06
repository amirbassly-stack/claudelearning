'use client';

import { useState } from 'react';

interface ContextWizardProps {
  getToken: () => string | null;
  onComplete: () => void;
  onSkip?: () => void;
}

interface ContextData {
  product_name: string;
  product_description: string;
  user_personas: string[];
  technical_skill_level: string;
  primary_use_case: string;
  industry: string;
  regulatory_requirements: string[];
  company_size: string;
  tone_preference: string;
  current_pain_points: string[];
  biggest_challenge: string;
}

export default function ContextWizard({ getToken, onComplete, onSkip }: ContextWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [data, setData] = useState<ContextData>({
    product_name: '',
    product_description: '',
    user_personas: [],
    technical_skill_level: '',
    primary_use_case: '',
    industry: '',
    regulatory_requirements: [],
    company_size: '',
    tone_preference: '',
    current_pain_points: [],
    biggest_challenge: '',
  });

  const [otherIndustry, setOtherIndustry] = useState('');
  const [otherPersona, setOtherPersona] = useState('');

  const totalSteps = 10;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      setError('');
    } else {
      handleSave();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');

      const token = getToken();
      const response = await fetch('/api/context', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          industry: data.industry === 'other' ? otherIndustry : data.industry,
          completed: true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save context');
      }

      onComplete();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return data.product_name.trim() !== '' && data.product_description.trim() !== '';
      case 2:
        return data.user_personas.length > 0;
      case 3:
        return data.technical_skill_level !== '';
      case 4:
        return data.primary_use_case !== '';
      case 5:
        return data.industry !== '' && (data.industry !== 'other' || otherIndustry.trim() !== '');
      case 6:
        return data.regulatory_requirements.length > 0;
      case 7:
        return data.company_size !== '';
      case 8:
        return data.tone_preference !== '';
      case 9:
        return data.current_pain_points.length > 0;
      case 10:
        return true; // Biggest challenge is optional
      default:
        return false;
    }
  };

  const toggleArrayValue = (array: string[], value: string) => {
    if (array.includes(value)) {
      return array.filter(v => v !== value);
    }
    return [...array, value];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold mb-2">Set Up Your Knowledge Base Context</h2>
          <p className="text-indigo-100 text-sm">
            Help us understand your product and users so we can provide better quality scoring
          </p>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 bg-indigo-800 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              ></div>
            </div>
            <span className="text-sm font-medium">
              {currentStep} of {totalSteps}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Step 1: Product Info */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                What is your product called and what does it do?
              </h3>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Product Name
                </label>
                <input
                  type="text"
                  value={data.product_name}
                  onChange={(e) => setData({ ...data, product_name: e.target.value })}
                  placeholder="e.g., Sweetch Health App"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Product Description
                </label>
                <textarea
                  value={data.product_description}
                  onChange={(e) => setData({ ...data, product_description: e.target.value })}
                  placeholder="e.g., A health app that helps patients track medications and GLP-1 adherence"
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* Step 2: User Personas */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                Who are your primary KB readers?
              </h3>
              <p className="text-sm text-slate-600">Select all that apply</p>
              <div className="space-y-2">
                {[
                  { value: 'end_users', label: 'End users / consumers (using the product)' },
                  { value: 'healthcare', label: 'Healthcare/medical professionals (doctors, nurses)' },
                  { value: 'sales', label: 'Sales/business professionals' },
                  { value: 'technical', label: 'Technical/IT professionals & developers' },
                  { value: 'support', label: 'Support/customer service teams' },
                  { value: 'product', label: 'Product managers / Operations' },
                ].map((persona) => (
                  <label key={persona.value} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.user_personas.includes(persona.value)}
                      onChange={() =>
                        setData({
                          ...data,
                          user_personas: toggleArrayValue(data.user_personas, persona.value),
                        })
                      }
                      className="mt-1"
                    />
                    <span className="text-sm">{persona.label}</span>
                  </label>
                ))}
                <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={data.user_personas.includes('other')}
                    onChange={() =>
                      setData({
                        ...data,
                        user_personas: toggleArrayValue(data.user_personas, 'other'),
                      })
                    }
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <span className="text-sm">Other (please specify):</span>
                    {data.user_personas.includes('other') && (
                      <input
                        type="text"
                        value={otherPersona}
                        onChange={(e) => setOtherPersona(e.target.value)}
                        placeholder="Describe other user type"
                        className="mt-2 w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      />
                    )}
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Step 3: Technical Skill Level */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                What's the technical skill level of most KB readers?
              </h3>
              <div className="space-y-2">
                {[
                  {
                    value: 'non_technical',
                    label: 'Non-technical',
                    description: 'Prefer simple language, step-by-step, avoid technical terms',
                  },
                  {
                    value: 'mixed',
                    label: 'Mixed',
                    description: 'Some technical, some not - need both simple AND advanced',
                  },
                  {
                    value: 'technical',
                    label: 'Technical',
                    description: 'Comfortable with API docs, code samples, advanced concepts',
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      data.technical_skill_level === option.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="skill_level"
                      value={option.value}
                      checked={data.technical_skill_level === option.value}
                      onChange={(e) =>
                        setData({ ...data, technical_skill_level: e.target.value })
                      }
                      className="sr-only"
                    />
                    <div className="font-medium text-slate-900">{option.label}</div>
                    <div className="text-sm text-slate-600 mt-1">{option.description}</div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Primary Use Case */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                Why do users typically read your KB?
              </h3>
              <p className="text-sm text-slate-600">Pick ONE primary reason</p>
              <div className="space-y-2">
                {[
                  { value: 'solve_problem', label: 'Solve a problem (app broken, feature not working)' },
                  { value: 'learn_feature', label: 'Learn how to use a feature (new users understanding)' },
                  { value: 'troubleshoot', label: 'Troubleshoot errors (got an error, need to fix)' },
                  { value: 'optimize', label: 'Optimize / get more value (advanced users)' },
                  { value: 'compliance', label: 'Compliance / regulatory (verify they\'re using correctly)' },
                ].map((useCase) => (
                  <label
                    key={useCase.value}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      data.primary_use_case === useCase.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="use_case"
                      value={useCase.value}
                      checked={data.primary_use_case === useCase.value}
                      onChange={(e) => setData({ ...data, primary_use_case: e.target.value })}
                      className="sr-only"
                    />
                    <div className="text-sm">{useCase.label}</div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Industry */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">What industry are you in?</h3>
              <div className="space-y-2">
                {[
                  { value: 'saas', label: 'SaaS (Software as a Service)' },
                  { value: 'healthcare', label: 'Healthcare / Pharmaceutical' },
                  { value: 'finance', label: 'Finance / Banking / Insurance' },
                  { value: 'iot', label: 'IoT / Hardware / Connected Devices' },
                  { value: 'education', label: 'Education / Training' },
                  { value: 'enterprise', label: 'Enterprise / B2B' },
                ].map((industry) => (
                  <label
                    key={industry.value}
                    className={`block p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      data.industry === industry.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="industry"
                      value={industry.value}
                      checked={data.industry === industry.value}
                      onChange={(e) => setData({ ...data, industry: e.target.value })}
                      className="sr-only"
                    />
                    <div className="text-sm">{industry.label}</div>
                  </label>
                ))}
                <label
                  className={`block p-3 border-2 rounded-lg cursor-pointer transition-all ${
                    data.industry === 'other'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="industry"
                    value="other"
                    checked={data.industry === 'other'}
                    onChange={(e) => setData({ ...data, industry: e.target.value })}
                    className="sr-only"
                  />
                  <div className="text-sm font-medium">Other:</div>
                  {data.industry === 'other' && (
                    <input
                      type="text"
                      value={otherIndustry}
                      onChange={(e) => setOtherIndustry(e.target.value)}
                      placeholder="Specify your industry"
                      className="mt-2 w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                  )}
                </label>
              </div>
            </div>
          )}

          {/* Step 6: Regulatory Requirements */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                Do you have regulatory requirements?
              </h3>
              <p className="text-sm text-slate-600">Check all that apply</p>
              <div className="space-y-2">
                {[
                  { value: 'hipaa', label: 'HIPAA (healthcare)' },
                  { value: 'gdpr', label: 'GDPR (data privacy - EU)' },
                  { value: 'fda', label: 'FDA regulated (medical devices/drugs)' },
                  { value: 'financial', label: 'Financial regulations (PCI, SOX, etc.)' },
                  { value: 'soc2', label: 'SOC 2 / ISO compliance' },
                  { value: 'industry_standards', label: 'Industry-specific standards' },
                  { value: 'none', label: 'No regulatory requirements' },
                ].map((req) => (
                  <label key={req.value} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.regulatory_requirements.includes(req.value)}
                      onChange={() =>
                        setData({
                          ...data,
                          regulatory_requirements: toggleArrayValue(
                            data.regulatory_requirements,
                            req.value
                          ),
                        })
                      }
                    />
                    <span className="text-sm">{req.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 7: Company Size */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">How big is your company?</h3>
              <div className="space-y-2">
                {[
                  { value: 'startup', label: 'Startup (1-50 people)' },
                  { value: 'growth', label: 'Growth (50-250 people)' },
                  { value: 'midmarket', label: 'Mid-market (250-1,000 people)' },
                  { value: 'enterprise', label: 'Enterprise (1,000+ people)' },
                ].map((size) => (
                  <label
                    key={size.value}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      data.company_size === size.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="company_size"
                      value={size.value}
                      checked={data.company_size === size.value}
                      onChange={(e) => setData({ ...data, company_size: e.target.value })}
                      className="sr-only"
                    />
                    <div className="text-sm">{size.label}</div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 8: Tone Preference */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                What tone should your KB have?
              </h3>
              <div className="space-y-2">
                {[
                  {
                    value: 'formal',
                    label: 'Formal / Professional',
                    description: 'Serious, business-like',
                  },
                  {
                    value: 'casual',
                    label: 'Casual / Friendly',
                    description: 'Approachable, conversational',
                  },
                  {
                    value: 'empathetic',
                    label: 'Empathetic / Supportive',
                    description: 'Acknowledge frustration, encouraging',
                  },
                  {
                    value: 'technical',
                    label: 'Technical / Direct',
                    description: 'Precise, no fluff',
                  },
                  {
                    value: 'mixed',
                    label: 'Mixed / Adaptive',
                    description: 'Varies by article type',
                  },
                ].map((tone) => (
                  <label
                    key={tone.value}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      data.tone_preference === tone.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="tone"
                      value={tone.value}
                      checked={data.tone_preference === tone.value}
                      onChange={(e) => setData({ ...data, tone_preference: e.target.value })}
                      className="sr-only"
                    />
                    <div className="font-medium text-slate-900">{tone.label}</div>
                    <div className="text-sm text-slate-600 mt-1">{tone.description}</div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 9: Current Pain Points */}
          {currentStep === 9 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                What are your biggest KB issues right now?
              </h3>
              <p className="text-sm text-slate-600">Select all that apply</p>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {[
                  { value: 'cant_find', label: 'Users can\'t find answers (search doesn\'t work)' },
                  { value: 'outdated', label: 'Articles are outdated / contain wrong info' },
                  { value: 'unclear', label: 'Articles are unclear / confusing' },
                  { value: 'too_long', label: 'Articles are too long / overwhelming' },
                  { value: 'missing', label: 'Missing important articles' },
                  { value: 'poor_structure', label: 'Poor structure / hard to navigate' },
                  { value: 'still_calling', label: 'Users are still calling support despite KB' },
                  { value: 'inconsistent', label: 'Articles use inconsistent terminology' },
                  { value: 'no_troubleshooting', label: 'No troubleshooting / error help' },
                  { value: 'no_metrics', label: 'We don\'t know what\'s working / not working' },
                  { value: 'none', label: 'No major issues (KB is good)' },
                ].map((pain) => (
                  <label key={pain.value} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.current_pain_points.includes(pain.value)}
                      onChange={() =>
                        setData({
                          ...data,
                          current_pain_points: toggleArrayValue(
                            data.current_pain_points,
                            pain.value
                          ),
                        })
                      }
                      className="mt-0.5"
                    />
                    <span className="text-sm">{pain.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 10: Biggest Challenge */}
          {currentStep === 10 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">
                What's the biggest challenge with your KB?
              </h3>
              <p className="text-sm text-slate-600">(Optional - tell us in your own words)</p>
              <textarea
                value={data.biggest_challenge}
                onChange={(e) => setData({ ...data, biggest_challenge: e.target.value })}
                placeholder="e.g., Our support team doesn't have time to keep articles updated, so they become stale"
                rows={6}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <p className="text-sm text-indigo-900">
                  <strong>You're all set!</strong> Click "Save & Continue" to save your context and start getting personalized KB quality analysis.
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 p-6 rounded-b-2xl flex justify-between items-center">
          <div>
            {onSkip && currentStep === 1 && (
              <button
                onClick={onSkip}
                className="text-sm text-slate-600 hover:text-slate-900"
              >
                Skip for now
              </button>
            )}
          </div>
          <div className="flex gap-3">
            {currentStep > 1 && (
              <button
                onClick={handlePrevious}
                className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 font-medium"
              >
                Previous
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!canProceed() || saving}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : currentStep === totalSteps ? 'Save & Continue' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
