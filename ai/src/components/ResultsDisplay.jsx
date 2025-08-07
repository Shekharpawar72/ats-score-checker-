import React, { useState } from 'react';

const ResultsDisplay = ({ results }) => {
  const [activeTab, setActiveTab] = useState('missing');

  const TabButton = ({ id, label, isActive, onClick }) => (
    <button
      onClick={() => onClick(id)}
      className={`px-6 py-3 font-medium text-sm rounded-t-lg transition-all duration-300 ${
        isActive
          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
      }`}
    >
      {label}
    </button>
  );

  const KeywordBadge = ({ keyword, frequency, category = 'other', showFreq = true }) => {
    const categoryColors = {
      technical: 'bg-blue-900/30 text-blue-300 border border-blue-600/30',
      soft: 'bg-green-900/30 text-green-300 border border-green-600/30',
      experience: 'bg-purple-900/30 text-purple-300 border border-purple-600/30',
      education: 'bg-yellow-900/30 text-yellow-300 border border-yellow-600/30',
      other: 'bg-gray-700/50 text-gray-300 border border-gray-600/30'
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${categoryColors[category]} mr-2 mb-2`}>
        {keyword}
        {showFreq && frequency && (
          <span className="ml-1 bg-white bg-opacity-20 rounded-full px-2 py-0.5 text-xs">
            {frequency}
          </span>
        )}
      </span>
    );
  };

  const MissingKeywordsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          Missing Keywords ({results.missingKeywords.length})
        </h3>
        <span className="text-sm text-gray-400">
          Frequency indicates importance in job description
        </span>
      </div>

      {results.missingKeywords.length === 0 ? (
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="mt-2 text-lg font-medium text-green-400">Excellent!</p>
          <p className="text-gray-400">Your resume contains most of the important keywords from the job description.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* High Priority Missing Keywords */}
          {results.missingKeywords.filter(k => k.frequency > 2).length > 0 && (
            <div>
              <h4 className="font-medium text-red-400 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                High Priority Missing Keywords
              </h4>
              <div className="bg-red-900/20 border border-red-600/30 p-4 rounded-lg backdrop-blur-sm">
                {results.missingKeywords
                  .filter(k => k.frequency > 2)
                  .map((keyword, index) => (
                    <KeywordBadge
                      key={index}
                      keyword={keyword.word}
                      frequency={keyword.frequency}
                      category="technical"
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Medium Priority Missing Keywords */}
          {results.missingKeywords.filter(k => k.frequency <= 2 && k.frequency > 1).length > 0 && (
            <div>
              <h4 className="font-medium text-yellow-400 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Medium Priority Missing Keywords
              </h4>
              <div className="bg-yellow-900/20 border border-yellow-600/30 p-4 rounded-lg backdrop-blur-sm">
                {results.missingKeywords
                  .filter(k => k.frequency <= 2 && k.frequency > 1)
                  .map((keyword, index) => (
                    <KeywordBadge
                      key={index}
                      keyword={keyword.word}
                      frequency={keyword.frequency}
                      category="experience"
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Low Priority Missing Keywords */}
          {results.missingKeywords.filter(k => k.frequency <= 1).length > 0 && (
            <div>
              <h4 className="font-medium text-gray-400 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                Low Priority Missing Keywords
              </h4>
              <div className="bg-gray-800/30 border border-gray-600/30 p-4 rounded-lg backdrop-blur-sm">
                {results.missingKeywords
                  .filter(k => k.frequency <= 1)
                  .slice(0, 15)
                  .map((keyword, index) => (
                    <KeywordBadge
                      key={index}
                      keyword={keyword.word}
                      frequency={keyword.frequency}
                      category="other"
                    />
                  ))}
                {results.missingKeywords.filter(k => k.frequency <= 1).length > 15 && (
                  <span className="text-sm text-gray-500 italic">
                    +{results.missingKeywords.filter(k => k.frequency <= 1).length - 15} more keywords...
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const JobKeywordsTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Job Description Keywords</h3>
      
      {Object.entries(results.jobKeywords).map(([category, keywords]) => (
        keywords.length > 0 && (
          <div key={category}>
            <h4 className="font-medium text-gray-300 mb-3 capitalize">
              {category} Skills ({keywords.length})
            </h4>
            <div className="bg-gray-800/50 border border-gray-600/30 p-4 rounded-lg backdrop-blur-sm">
              {keywords.slice(0, 10).map((keyword, index) => (
                <KeywordBadge
                  key={index}
                  keyword={keyword.word}
                  frequency={keyword.frequency}
                  category={category}
                />
              ))}
              {keywords.length > 10 && (
                <span className="text-sm text-gray-400 italic">
                  +{keywords.length - 10} more keywords...
                </span>
              )}
            </div>
          </div>
        )
      ))}
    </div>
  );

  const ResumeKeywordsTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Resume Keywords Found</h3>
      
      {Object.entries(results.resumeKeywords).map(([category, keywords]) => (
        keywords.length > 0 && (
          <div key={category}>
            <h4 className="font-medium text-gray-300 mb-3 capitalize">
              {category} Skills ({keywords.length})
            </h4>
            <div className="bg-green-900/20 border border-green-600/30 p-4 rounded-lg backdrop-blur-sm">
              {keywords.slice(0, 10).map((keyword, index) => (
                <KeywordBadge
                  key={index}
                  keyword={keyword.word}
                  frequency={keyword.frequency}
                  category={category}
                />
              ))}
              {keywords.length > 10 && (
                <span className="text-sm text-gray-400 italic">
                  +{keywords.length - 10} more keywords...
                </span>
              )}
            </div>
          </div>
        )
      ))}
    </div>
  );

  const RecommendationsTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Improvement Recommendations</h3>
      
      <div className="space-y-4">
        {results.recommendations.map((recommendation, index) => (
          <div key={index} className="flex items-start p-4 bg-blue-900/20 border border-blue-600/30 rounded-lg backdrop-blur-sm">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-600/30 rounded-full flex items-center justify-center mr-3 mt-0.5">
              <span className="text-xs font-bold text-blue-300">{index + 1}</span>
            </div>
            <p className="text-blue-200" dangerouslySetInnerHTML={{ __html: recommendation.replace(/[🚨⚠️✅🎉✨💻🤝🔑📋📍🔄📊⚡📝🎯]/g, '<span class="text-lg mr-1">$&</span>') }}></p>
          </div>
        ))}
      </div>

      {/* Enhanced Analysis Section */}
      {results.analysis && (
        <div className="mt-8 space-y-6">
          {/* Strengths */}
          {results.analysis.strengths && results.analysis.strengths.length > 0 && (
            <div className="bg-green-900/20 border border-green-600/30 p-6 rounded-lg backdrop-blur-sm">
              <h4 className="font-semibold text-green-300 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Your Strengths
              </h4>
              <ul className="space-y-2">
                {results.analysis.strengths.map((strength, index) => (
                  <li key={index} className="text-green-200 flex items-center">
                    <span className="text-green-400 mr-2">✓</span>
                    {strength}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {results.analysis.weaknesses && results.analysis.weaknesses.length > 0 && (
            <div className="bg-red-900/20 border border-red-600/30 p-6 rounded-lg backdrop-blur-sm">
              <h4 className="font-semibold text-red-300 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Areas for Improvement
              </h4>
              <ul className="space-y-2">
                {results.analysis.weaknesses.map((weakness, index) => (
                  <li key={index} className="text-red-200 flex items-center">
                    <span className="text-red-400 mr-2">!</span>
                    {weakness}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Category Analysis */}
          {results.analysis.categoryAnalysis && (
            <div className="bg-gray-800/50 border border-gray-600/30 p-6 rounded-lg backdrop-blur-sm">
              <h4 className="font-semibold text-white mb-4">Detailed Category Analysis</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(results.analysis.categoryAnalysis).map(([category, data]) => (
                  data.total > 0 && (
                    <div key={category} className="bg-gray-700/50 border border-gray-600/30 p-4 rounded backdrop-blur-sm">
                      <h5 className="font-medium text-gray-200 capitalize mb-2">{category} Skills</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Match Rate:</span>
                          <span className={`font-medium ${data.matchRate > 70 ? 'text-green-400' : data.matchRate > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {Math.round(data.matchRate)}%
                          </span>
                        </div>
                        <div className="flex justify-between text-gray-300">
                          <span>Matched:</span>
                          <span>{data.matched}/{data.total}</span>
                        </div>
                        {data.topMissing.length > 0 && (
                          <div className="mt-2">
                            <span className="text-gray-400">Top missing:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {data.topMissing.map((keyword, idx) => (
                                <span key={idx} className="bg-red-900/30 text-red-300 text-xs px-2 py-1 rounded border border-red-600/30">
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Additional Tips */}
      <div className="bg-gray-800/50 border border-gray-600/30 p-6 rounded-lg backdrop-blur-sm">
        <h4 className="font-semibold text-white mb-4">Pro Tips for ATS Optimization</h4>
        <ul className="space-y-2 text-sm text-gray-300">
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">💡</span>
            Use standard section headings like "Experience", "Skills", "Education"
          </li>
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">💡</span>
            Include both technical skills and years of experience
          </li>
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">💡</span>
            Use simple formatting - avoid complex layouts, images, or graphics
          </li>
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">💡</span>
            Spell out abbreviations at least once (e.g., "Search Engine Optimization (SEO)")
          </li>
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">💡</span>
            Include relevant keywords in context, not just as a list
          </li>
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">💡</span>
            Save your resume as both PDF and Word format for different ATS systems
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-600/30 rounded-lg shadow-xl">
      {/* Tabs */}
      <div className="border-b border-gray-600/30 px-6 py-4">
        <div className="flex flex-wrap gap-2">
          <TabButton
            id="missing"
            label={`Missing Keywords (${results.missingKeywords.length})`}
            isActive={activeTab === 'missing'}
            onClick={setActiveTab}
          />
          <TabButton
            id="job"
            label="Job Keywords"
            isActive={activeTab === 'job'}
            onClick={setActiveTab}
          />
          <TabButton
            id="resume"
            label="Resume Keywords"
            isActive={activeTab === 'resume'}
            onClick={setActiveTab}
          />
          <TabButton
            id="recommendations"
            label="Recommendations"
            isActive={activeTab === 'recommendations'}
            onClick={setActiveTab}
          />
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'missing' && <MissingKeywordsTab />}
        {activeTab === 'job' && <JobKeywordsTab />}
        {activeTab === 'resume' && <ResumeKeywordsTab />}
        {activeTab === 'recommendations' && <RecommendationsTab />}
      </div>
    </div>
  );
};

export default ResultsDisplay;
