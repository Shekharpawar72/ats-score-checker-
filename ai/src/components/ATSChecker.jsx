import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { TextExtractor } from '../utils/textExtractor';
import { ATSAnalyzer } from '../utils/atsAnalyzer';
import { EnhancedATSAnalyzer } from '../utils/enhancedATSAnalyzer';
import ScoreDisplay from './ScoreDisplay';
import ResultsDisplay from './ResultsDisplay';

const ATSChecker = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState('');
  const [jobFile, setJobFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [useEnhanced, setUseEnhanced] = useState(true);

  // Try enhanced analyzer first, fallback to basic if needed
  const getAnalyzer = () => {
    try {
      return useEnhanced ? new EnhancedATSAnalyzer() : new ATSAnalyzer();
    } catch (error) {
      console.warn('Enhanced analyzer failed, using basic analyzer:', error);
      setUseEnhanced(false);
      return new ATSAnalyzer();
    }
  };

  // Job Description Dropzone
  const onJobDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      TextExtractor.validateFile(file);
      setJobFile(file);
      setError('');
      
      setProgress(10);
      const text = await TextExtractor.extractFromFile(file);
      setJobDescription(text);
      setProgress(0);
    } catch (err) {
      setError(`Job Description: ${err.message}`);
      setJobFile(null);
      setProgress(0);
    }
  }, []);

  // Resume Dropzone
  const onResumeDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      TextExtractor.validateFile(file);
      setResumeFile(file);
      setError('');
      
      setProgress(10);
      const text = await TextExtractor.extractFromFile(file);
      setResume(text);
      setProgress(0);
    } catch (err) {
      setError(`Resume: ${err.message}`);
      setResumeFile(null);
      setProgress(0);
    }
  }, []);

  const { getRootProps: getJobRootProps, getInputProps: getJobInputProps, isDragActive: isJobDragActive } = useDropzone({
    onDrop: onJobDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt']
    },
    multiple: false
  });

  const { getRootProps: getResumeRootProps, getInputProps: getResumeInputProps, isDragActive: isResumeDragActive } = useDropzone({
    onDrop: onResumeDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt']
    },
    multiple: false
  });

  const analyzeDocuments = async () => {
    if (!jobDescription.trim() || !resume.trim()) {
      setError('Please provide both job description and resume');
      return;
    }

    setIsAnalyzing(true);
    setError('');
    setProgress(0);

    try {
      setProgress(25);
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate processing time
      
      setProgress(50);
      const analyzer = getAnalyzer();
      const analysisResults = analyzer.calculateATSScore(jobDescription, resume);
      
      setProgress(75);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setProgress(100);
      setResults(analysisResults);
      
      setTimeout(() => setProgress(0), 1000);
    } catch (err) {
      setError(`Analysis failed: ${err.message}`);
      setProgress(0);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setResults(null);
    setError('');
    setJobDescription('');
    setResume('');
    setJobFile(null);
    setResumeFile(null);
    setProgress(0);
  };

  if (results) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <div className="w-full min-h-screen px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-6 lg:mb-8 max-w-4xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4">
              ATS Analysis Results
            </h1>
            <button
              onClick={resetAnalysis}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              🔄 Analyze New Documents
            </button>
          </div>
          
          <div className="w-full max-w-7xl mx-auto space-y-6 lg:space-y-8">
            <ScoreDisplay results={results} />
            <ResultsDisplay results={results} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="w-full min-h-screen px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8 lg:mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-6">
            ATS Score Checker
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Upload your job description and resume to get an instant ATS compatibility score with 
            <span className="text-blue-400 font-semibold"> AI-powered analysis</span> and missing keywords detection.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-900/50 border border-red-500/50 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-300">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {progress > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-300">Processing documents...</span>
              <span className="text-sm font-medium text-blue-400">{progress}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500 ease-out relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
              </div>
            </div>
          </div>
        )}

        {/* Upload Areas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8 lg:mb-10 w-full max-w-7xl mx-auto">
          {/* Job Description Upload */}
          <div className="space-y-6 w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-white flex items-center">
              <span className="text-2xl mr-3">📋</span>Job Description
            </h2>
            <div
              {...getJobRootProps()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 backdrop-blur-sm ${
                isJobDragActive 
                  ? 'border-blue-400 bg-blue-500/20 scale-105' 
                  : jobFile 
                    ? 'border-green-400 bg-green-500/20 shadow-lg shadow-green-500/20' 
                    : 'border-gray-600 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-800/70'
              }`}
            >
              <input {...getJobInputProps()} />
              {jobFile ? (
                <div className="space-y-3">
                  <svg className="mx-auto h-16 w-16 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-lg text-green-400 font-medium">{jobFile.name}</p>
                  <p className="text-sm text-gray-400">File uploaded successfully ✨</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <svg className="mx-auto h-16 w-16 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div>
                    <p className="text-lg text-gray-300 mb-2">
                      {isJobDragActive ? '📂 Drop the job description here' : '📂 Drop job description here, or click to select'}
                    </p>
                    <p className="text-sm text-gray-500">PDF, DOCX, DOC, or TXT files (max 10MB)</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Text input alternative */}
            <div className="relative">
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Or paste job description here..."
                rows={8}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none backdrop-blur-sm transition-all duration-200"
              />
              {jobDescription && (
                <div className="absolute top-3 right-3 bg-blue-500/20 text-blue-400 text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                  {jobDescription.split(' ').length} words
                </div>
              )}
            </div>
          </div>

          {/* Resume Upload */}
          <div className="space-y-6 w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-white flex items-center">
              <span className="text-2xl mr-3">📄</span>Resume
            </h2>
            <div
              {...getResumeRootProps()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 backdrop-blur-sm ${
                isResumeDragActive 
                  ? 'border-blue-400 bg-blue-500/20 scale-105' 
                  : resumeFile 
                    ? 'border-green-400 bg-green-500/20 shadow-lg shadow-green-500/20' 
                    : 'border-gray-600 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-800/70'
              }`}
            >
              <input {...getResumeInputProps()} />
              {resumeFile ? (
                <div className="space-y-3">
                  <svg className="mx-auto h-16 w-16 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-lg text-green-400 font-medium">{resumeFile.name}</p>
                  <p className="text-sm text-gray-400">File uploaded successfully ✨</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <svg className="mx-auto h-16 w-16 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div>
                    <p className="text-lg text-gray-300 mb-2">
                      {isResumeDragActive ? '📄 Drop the resume here' : '📄 Drop resume here, or click to select'}
                    </p>
                    <p className="text-sm text-gray-500">PDF, DOCX, DOC, or TXT files (max 10MB)</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Text input alternative */}
            <div className="relative">
              <textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Or paste resume content here..."
                rows={8}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none backdrop-blur-sm transition-all duration-200"
              />
              {resume && (
                <div className="absolute top-3 right-3 bg-blue-500/20 text-blue-400 text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                  {resume.split(' ').length} words
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Analyze Button */}
        <div className="text-center mb-8 lg:mb-12 w-full max-w-4xl mx-auto">
          <button
            onClick={analyzeDocuments}
            disabled={!jobDescription.trim() || !resume.trim() || isAnalyzing}
            className={`w-full sm:w-auto px-8 sm:px-12 py-4 rounded-2xl font-bold text-lg transition-all duration-300 ${
              !jobDescription.trim() || !resume.trim() || isAnalyzing
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white transform hover:scale-105 shadow-lg hover:shadow-2xl'
            }`}
          >
            {isAnalyzing ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                🤖 Analyzing Documents...
              </div>
            ) : (
              '🚀 Analyze ATS Compatibility'
            )}
          </button>
        </div>

        {/* Info Section */}
        <div className="w-full max-w-7xl mx-auto bg-gradient-to-r from-blue-900/50 to-purple-900/50 rounded-2xl p-6 lg:p-8 backdrop-blur-sm border border-blue-500/20">
          <h3 className="text-xl lg:text-2xl font-semibold text-white mb-6 text-center">🤖 How AI Analysis Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 text-gray-300">
            <div className="text-center p-4 lg:p-6 bg-gray-800/50 rounded-xl">
              <div className="text-3xl lg:text-4xl mb-4">📤</div>
              <h4 className="font-semibold text-white mb-2">1. Upload Documents</h4>
              <p className="text-sm">Provide job description and your resume in PDF, DOCX, or text format</p>
            </div>
            <div className="text-center p-4 lg:p-6 bg-gray-800/50 rounded-xl">
              <div className="text-3xl lg:text-4xl mb-4">🧠</div>
              <h4 className="font-semibold text-white mb-2">2. AI Analysis</h4>
              <p className="text-sm">Our AI analyzes keyword matches, phrases, and overall compatibility using NLP</p>
            </div>
            <div className="text-center p-4 lg:p-6 bg-gray-800/50 rounded-xl">
              <div className="text-3xl lg:text-4xl mb-4">📊</div>
              <h4 className="font-semibold text-white mb-2">3. Get Results</h4>
              <p className="text-sm">Receive your ATS score and actionable recommendations for improvement</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ATSChecker;
