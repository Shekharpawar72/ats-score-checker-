import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ATSAnalyzer } from '../utils/atsAnalyzer';
import { EnhancedATSAnalyzer } from '../utils/enhancedATSAnalyzer';

const ScoreDisplay = ({ results }) => {
  // Try to use enhanced analyzer first, fallback to basic
  const getAnalyzer = () => {
    try {
      return new EnhancedATSAnalyzer();
    } catch (error) {
      console.warn('Using basic analyzer for scoring:', error);
      return new ATSAnalyzer();
    }
  };
  
  const analyzer = getAnalyzer();
  const scoreGrade = analyzer.getScoreGrade(results.score);

  const scoreData = [
    { name: 'Match', value: results.score, color: scoreGrade.color },
    { name: 'Gap', value: 100 - results.score, color: '#E5E7EB' }
  ];

  const breakdownData = [
    { name: 'Keywords', score: results.breakdown.keywordScore, color: '#3B82F6' },
    { name: 'Phrases', score: results.breakdown.phraseScore, color: '#10B981' },
    { name: 'Similarity', score: results.breakdown.similarityScore, color: '#F59E0B' }
  ];

  // Add category score if available (from enhanced analyzer)
  if (results.breakdown.categoryScore !== undefined) {
    breakdownData.push({ name: 'Categories', score: results.breakdown.categoryScore, color: '#8B5CF6' });
  }

  // Add entity score if available (from enhanced analyzer)
  if (results.breakdown.entityScore !== undefined) {
    breakdownData.push({ name: 'Entities', score: results.breakdown.entityScore, color: '#EC4899' });
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-600 p-3 rounded-lg shadow-xl backdrop-blur-sm">
          <p className="font-medium text-white">{`${payload[0].payload.name}: ${payload[0].value}%`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
      {/* Main Score Card */}
      <div className="lg:col-span-1">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-700/50">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center justify-center">
              <span className="text-2xl mr-2">🎯</span>
              ATS Compatibility Score
            </h3>
            
            {/* Score Circle */}
            <div className="relative w-52 h-52 mx-auto mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={scoreData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                  >
                    {scoreData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              
              {/* Score Text Overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-5xl font-bold mb-1" style={{ color: scoreGrade.color }}>
                  {results.score}%
                </div>
                <div className="text-3xl font-bold mb-1" style={{ color: scoreGrade.color }}>
                  {scoreGrade.grade}
                </div>
                <div className="text-sm text-gray-400 text-center font-medium">
                  {scoreGrade.description}
                </div>
              </div>
            </div>

            {/* Score Description */}
            <div className="text-center">
              <p className="text-gray-300 mb-4 text-lg">
                Your resume matches <span className="text-blue-400 font-bold">{results.score}%</span> of the job requirements
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 text-sm">
                <div className="bg-gray-700/50 px-4 py-2 rounded-lg backdrop-blur-sm">
                  <span className="text-gray-400">Keywords: </span>
                  <span className="font-medium text-white">{results.statistics.matchedKeywords}/{results.statistics.totalJobKeywords}</span>
                  {results.statistics.keywordMatchRate && (
                    <span className="text-green-400 ml-2 font-semibold">({results.statistics.keywordMatchRate}%)</span>
                  )}
                </div>
                <div className="bg-gray-700/50 px-4 py-2 rounded-lg backdrop-blur-sm">
                  <span className="text-gray-400">Phrases: </span>
                  <span className="font-medium text-white">{results.statistics.matchedPhrases}/{results.statistics.totalJobPhrases}</span>
                  {results.statistics.phraseMatchRate && (
                    <span className="text-green-400 ml-2 font-semibold">({results.statistics.phraseMatchRate}%)</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="lg:col-span-2">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-700/50">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
            <span className="text-2xl mr-2">📊</span>
            Score Breakdown
          </h3>
          
          <div className="h-72 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  axisLine={{ stroke: '#4B5563' }}
                />
                <YAxis 
                  domain={[0, 100]} 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  axisLine={{ stroke: '#4B5563' }}
                  gridLines={{ stroke: '#374151' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                  {breakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Breakdown Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl backdrop-blur-sm">
              <div className="text-3xl font-bold text-blue-400">{results.breakdown.keywordScore}%</div>
              <div className="text-sm text-blue-300 font-medium">Keyword Match</div>
              <div className="text-xs text-gray-400 mt-1">Individual words</div>
            </div>
            <div className="text-center p-4 bg-green-500/10 border border-green-500/20 rounded-xl backdrop-blur-sm">
              <div className="text-3xl font-bold text-green-400">{results.breakdown.phraseScore}%</div>
              <div className="text-sm text-green-300 font-medium">Phrase Match</div>
              <div className="text-xs text-gray-400 mt-1">Multi-word terms</div>
            </div>
            <div className="text-center p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl backdrop-blur-sm">
              <div className="text-3xl font-bold text-yellow-400">{results.breakdown.similarityScore}%</div>
              <div className="text-sm text-yellow-300 font-medium">Similarity</div>
              <div className="text-xs text-gray-400 mt-1">Overall match</div>
            </div>
            {results.breakdown.categoryScore !== undefined && (
              <div className="text-center p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl backdrop-blur-sm">
                <div className="text-3xl font-bold text-purple-400">{results.breakdown.categoryScore}%</div>
                <div className="text-sm text-purple-300 font-medium">Category Match</div>
                <div className="text-xs text-gray-400 mt-1">Skills by type</div>
              </div>
            )}
          </div>

          {/* Entity Score (if available from enhanced analyzer) */}
          {results.breakdown.entityScore !== undefined && (
            <div className="mt-6">
              <div className="text-center p-4 bg-pink-500/10 border border-pink-500/20 rounded-xl max-w-xs mx-auto backdrop-blur-sm">
                <div className="text-3xl font-bold text-pink-400">{results.breakdown.entityScore}%</div>
                <div className="text-sm text-pink-300 font-medium">Entity Match</div>
                <div className="text-xs text-gray-400 mt-1">Companies & topics</div>
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="mt-8 p-6 bg-gradient-to-r from-gray-700/30 to-gray-600/30 rounded-xl border border-gray-600/30 backdrop-blur-sm">
            <h4 className="font-semibold text-white mb-4 flex items-center">
              <span className="text-xl mr-2">💡</span>
              Key Recommendations
            </h4>
            <ul className="space-y-2">
              {results.recommendations.slice(0, 3).map((rec, index) => (
                <li key={index} className="text-gray-300 flex items-start">
                  <span className="text-blue-400 mr-3 mt-1">•</span>
                  <span dangerouslySetInnerHTML={{ 
                    __html: rec.replace(/[🚨⚠️✅🎉✨💻🤝🔑📋📍🔄📊⚡📝🎯]/g, '<span class="text-lg mr-1">$&</span>') 
                  }}></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreDisplay;
