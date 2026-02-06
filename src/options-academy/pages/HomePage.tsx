// Home Page Component
import type { Page } from '../components/Navigation';
import { BookOpen, BarChart3, TrendingUp, HelpCircle, ArrowRight, Shield, Target, Zap } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

const features = [
  {
    icon: BookOpen,
    title: 'Comprehensive Lessons',
    description: 'Learn options basics, spreads, Greeks, and advanced strategies through interactive lessons.',
    page: 'learn' as Page,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
  },
  {
    icon: BarChart3,
    title: 'Strategy Explorer',
    description: 'Understand 15+ spread strategies with interactive P&L diagrams and real examples.',
    page: 'strategies' as Page,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
  },
  {
    icon: TrendingUp,
    title: 'Paper Trading',
    description: 'Practice trading with virtual money. No risk, all the learning experience.',
    page: 'practice' as Page,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
  },
  {
    icon: HelpCircle,
    title: 'Knowledge Quizzes',
    description: 'Test your understanding with quizzes covering all difficulty levels.',
    page: 'quiz' as Page,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
  },
];

const benefits = [
  {
    icon: Shield,
    title: 'Risk-Free Learning',
    description: 'Learn to trade options without risking real money',
  },
  {
    icon: Target,
    title: 'Structured Curriculum',
    description: 'Progress from basics to advanced strategies at your own pace',
  },
  {
    icon: Zap,
    title: 'Interactive Tools',
    description: 'Visualize strategies with real-time P&L charts',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-12 md:py-20">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 rounded-full text-purple-400 text-sm mb-6">
          <Shield className="w-4 h-4" />
          Learn to trade options safely
        </div>

        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Master Options
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
            Spread Trading
          </span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
          Learn how to properly trade options spreads through interactive lessons,
          strategy visualizations, and risk-free paper trading.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => onNavigate('learn')}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold text-white transition-colors"
          >
            Start Learning
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => onNavigate('practice')}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl font-semibold text-white transition-colors"
          >
            Try Paper Trading
          </button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-16">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <button
              key={feature.page}
              onClick={() => onNavigate(feature.page)}
              className="text-left bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-xl p-6 transition-all group"
            >
              <div className={`inline-flex p-3 rounded-lg ${feature.bgColor} mb-4`}>
                <Icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-purple-400 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-400 mb-4">{feature.description}</p>
              <div className={`flex items-center gap-1 ${feature.color} text-sm font-medium`}>
                Explore
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Benefits Section */}
      <div className="bg-gray-800 rounded-2xl p-8 md:p-12 border border-gray-700 mb-16">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-8">
          Why Learn Options Spreads?
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div key={index} className="text-center">
                <div className="inline-flex p-4 rounded-full bg-gray-900 mb-4">
                  <Icon className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{benefit.title}</h3>
                <p className="text-gray-400">{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Warning/Disclaimer */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 mb-16">
        <h3 className="text-yellow-400 font-semibold mb-2">Important Disclaimer</h3>
        <p className="text-gray-300 text-sm">
          This application is for educational purposes only. Options trading involves substantial risk
          and is not appropriate for all investors. Before trading options with real money, make sure
          you understand the risks involved and consider seeking advice from a qualified financial advisor.
          Past performance does not guarantee future results.
        </p>
      </div>

      {/* Quick Start */}
      <div className="text-center pb-16">
        <h2 className="text-2xl font-bold text-white mb-4">Ready to Begin?</h2>
        <p className="text-gray-400 mb-6">
          Start with the basics and work your way up to advanced strategies.
        </p>
        <button
          onClick={() => onNavigate('learn')}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-xl font-semibold text-white transition-all"
        >
          <BookOpen className="w-5 h-5" />
          Begin Your Journey
        </button>
      </div>
    </div>
  );
}
