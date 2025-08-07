import nlp from 'compromise';
import { removeStopwords, eng } from 'stopword';
import Fuse from 'fuse.js';

export class ATSAnalyzer {
  constructor() {
    // Browser-compatible stopwords
    this.stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
      'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours', 'yourself',
      'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself'
    ]);
    
    // Skill categories with enhanced keywords and weights
    this.skillCategories = {
      technical: {
        weight: 0.4,
        keywords: [
          // Programming Languages
          'javascript', 'python', 'java', 'csharp', 'c#', 'cpp', 'c++', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'typescript', 'scala', 'perl', 'r', 'matlab', 'sql',
          // Frontend Technologies
          'react', 'angular', 'vue', 'html', 'css', 'sass', 'less', 'bootstrap', 'tailwind', 'jquery', 'webpack', 'vite', 'next.js', 'nuxt', 'svelte',
          // Backend Technologies
          'nodejs', 'node.js', 'express', 'spring', 'django', 'flask', 'laravel', 'rails', 'asp.net', '.net', 'fastapi', 'gin', 'fiber',
          // Databases
          'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'oracle', 'sqlite', 'cassandra', 'dynamodb', 'firebase', 'supabase',
          // Cloud & DevOps
          'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'gitlab', 'ci/cd', 'terraform', 'ansible', 'puppet',
          // Data & AI
          'machine learning', 'ml', 'ai', 'artificial intelligence', 'data science', 'analytics', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn',
          // Tools & Frameworks
          'jira', 'confluence', 'slack', 'postman', 'figma', 'sketch', 'adobe', 'photoshop', 'illustrator', 'microservices', 'api', 'rest', 'graphql'
        ]
      },
      soft: {
        weight: 0.25,
        keywords: [
          'leadership', 'communication', 'teamwork', 'collaboration', 'problem-solving', 'analytical', 'creative',
          'critical thinking', 'adaptability', 'flexibility', 'time management', 'project management',
          'interpersonal', 'presentation', 'negotiation', 'mentoring', 'coaching', 'strategic thinking',
          'decision making', 'conflict resolution', 'customer service', 'attention to detail'
        ]
      },
      experience: {
        weight: 0.25,
        keywords: [
          'years', 'experience', 'senior', 'junior', 'lead', 'manager', 'director', 'architect', 'principal',
          'expert', 'specialist', 'consultant', 'developer', 'engineer', 'analyst', 'coordinator', 'supervisor',
          'team lead', 'project manager', 'scrum master', 'product owner', 'technical lead'
        ]
      },
      education: {
        weight: 0.1,
        keywords: [
          'degree', 'bachelor', 'master', 'phd', 'doctorate', 'certification', 'university', 'college',
          'diploma', 'certificate', 'training', 'course', 'bootcamp', 'education', 'graduate', 'undergraduate',
          'computer science', 'engineering', 'mathematics', 'statistics', 'business', 'mba'
        ]
      }
    };
  }

  // Enhanced tokenization with better word boundary detection
  tokenize(text) {
    return text
      .toLowerCase()
      // Preserve important punctuation in technical terms
      .replace(/([a-z])\.([a-z])/g, '$1_DOT_$2') // Preserve .NET, etc.
      .replace(/([a-z])\+\+/g, '$1_PLUS_PLUS') // Preserve C++, etc.
      .replace(/([a-z])#/g, '$1_SHARP') // Preserve C#, etc.
      .replace(/[^\w\s_]/g, ' ')
      .replace(/_DOT_/g, '.')
      .replace(/_PLUS_PLUS/g, '++')
      .replace(/_SHARP/g, '#')
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  // Improved stemming with technical term preservation
  stem(word) {
    // Don't stem technical terms
    const technicalTerms = ['javascript', 'typescript', 'nodejs', 'react', 'angular', 'python', 'java'];
    if (technicalTerms.some(term => word.toLowerCase().includes(term))) {
      return word.toLowerCase();
    }

    // Basic stemming rules
    const suffixes = [
      { suffix: 'ies', replacement: 'y' },
      { suffix: 'ied', replacement: 'y' },
      { suffix: 'ying', replacement: 'y' },
      { suffix: 'ing', replacement: '' },
      { suffix: 'ed', replacement: '' },
      { suffix: 'er', replacement: '' },
      { suffix: 'est', replacement: '' },
      { suffix: 'ly', replacement: '' },
      { suffix: 'tion', replacement: '' },
      { suffix: 'ness', replacement: '' },
      { suffix: 'ment', replacement: '' },
      { suffix: 'es', replacement: '' },
      { suffix: 's', replacement: '' }
    ];
    
    for (const { suffix, replacement } of suffixes) {
      if (word.endsWith(suffix) && word.length > suffix.length + 2) {
        return word.slice(0, -suffix.length) + replacement;
      }
    }
    
    return word;
  }

  preprocessText(text) {
    if (!text) return '';
    
    // Convert to lowercase and remove special characters
    let processed = text.toLowerCase();
    processed = processed.replace(/[^a-zA-Z0-9\s]/g, ' ');
    processed = processed.replace(/\s+/g, ' ').trim();
    
    return processed;
  }

  extractKeywords(text, minLength = 2) {
    const processed = this.preprocessText(text);
    const tokens = this.tokenize(processed);
    
    // Remove stopwords using stopword library and our custom list
    const filteredTokens = removeStopwords(tokens, eng).filter(token => 
      token.length >= minLength &&
      !token.match(/^\d+$/) && // Remove pure numbers
      !this.stopWords.has(token)
    );

    // Calculate frequency with improved stemming
    const frequency = {};
    const originalWords = {}; // Keep track of original words
    
    filteredTokens.forEach(token => {
      const stemmed = this.stem(token);
      frequency[stemmed] = (frequency[stemmed] || 0) + 1;
      // Keep the most common original form
      if (!originalWords[stemmed] || token.length > originalWords[stemmed].length) {
        originalWords[stemmed] = token;
      }
    });

    // Sort by frequency and return with original words
    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .map(([stemmed, freq]) => ({ 
        word: originalWords[stemmed], 
        stemmed: stemmed,
        frequency: freq 
      }));
  }

  extractPhrases(text, phraseLength = 2) {
    const processed = this.preprocessText(text);
    const tokens = this.tokenize(processed);
    
    // Remove stopwords first but keep position info
    const tokensWithStops = removeStopwords(tokens, eng);
    const phrases = [];

    // Extract both 2-word and 3-word phrases
    for (let len = 2; len <= 3; len++) {
      for (let i = 0; i <= tokensWithStops.length - len; i++) {
        const phrase = tokensWithStops.slice(i, i + len).join(' ');
        if (phrase.length > 3 && !phrase.match(/^\d+/)) {
          phrases.push(phrase);
        }
      }
    }

    // Calculate phrase frequency
    const phraseFreq = {};
    phrases.forEach(phrase => {
      phraseFreq[phrase] = (phraseFreq[phrase] || 0) + 1;
    });

    return Object.entries(phraseFreq)
      .sort(([,a], [,b]) => b - a)
      .map(([phrase, freq]) => ({ phrase, frequency: freq }));
  }

  categorizeKeywords(keywords) {
    const categorized = {
      technical: [],
      soft: [],
      experience: [],
      education: [],
      other: []
    };

    keywords.forEach(keyword => {
      let categorized_flag = false;
      const keywordLower = keyword.word.toLowerCase();
      
      for (const [category, data] of Object.entries(this.skillCategories)) {
        if (data.keywords.some(skillKeyword => {
          const skillLower = skillKeyword.toLowerCase();
          
          // Exact match
          if (keywordLower === skillLower) return true;
          
          // Partial match (keyword contains skill or vice versa)
          if (keywordLower.includes(skillLower) || skillLower.includes(keywordLower)) return true;
          
          // Handle common variations
          if (this.areVariations(keywordLower, skillLower)) return true;
          
          return false;
        })) {
          categorized[category].push(keyword);
          categorized_flag = true;
          break;
        }
      }
      
      if (!categorized_flag) {
        categorized.other.push(keyword);
      }
    });

    return categorized;
  }

  // Check if two words are variations of each other
  areVariations(word1, word2) {
    const variations = {
      'js': 'javascript',
      'ts': 'typescript',
      'py': 'python',
      'css3': 'css',
      'html5': 'html',
      'nodejs': 'node.js',
      'reactjs': 'react',
      'angularjs': 'angular',
      'vuejs': 'vue',
      'ai': 'artificial intelligence',
      'ml': 'machine learning',
      'db': 'database',
      'api': 'application programming interface'
    };

    return variations[word1] === word2 || variations[word2] === word1;
  }

  calculateSimilarity(text1, text2) {
    const words1 = new Set(this.tokenize(this.preprocessText(text1)));
    const words2 = new Set(this.tokenize(this.preprocessText(text2)));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size; // Jaccard similarity
  }

  findMissingKeywords(jobKeywords, resumeKeywords) {
    const resumeWords = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
    const resumeStems = new Set(resumeKeywords.map(k => k.stemmed || this.stem(k.word)));
    
    const missing = jobKeywords.filter(jobKeyword => {
      const jobWordLower = jobKeyword.word.toLowerCase();
      const jobStemmed = jobKeyword.stemmed || this.stem(jobKeyword.word);
      
      // Check exact match
      if (resumeWords.has(jobWordLower)) return false;
      
      // Check stemmed match
      if (resumeStems.has(jobStemmed)) return false;
      
      // Check variations
      if (resumeKeywords.some(rk => this.areVariations(jobWordLower, rk.word.toLowerCase()))) return false;
      
      return true;
    });

    // Use Fuse.js for better fuzzy matching
    const fuse = new Fuse(resumeKeywords, {
      keys: ['word'],
      threshold: 0.4, // More strict threshold
      includeScore: true
    });

    const missingWithSuggestions = missing.map(missingKeyword => {
      const similar = fuse.search(missingKeyword.word);
      return {
        ...missingKeyword,
        similar: similar.length > 0 ? {
          word: similar[0].item.word,
          score: similar[0].score
        } : null
      };
    });

    return missingWithSuggestions;
  }

  calculateATSScore(jobDescription, resume) {
    try {
      const jobKeywords = this.extractKeywords(jobDescription);
      const resumeKeywords = this.extractKeywords(resume);
      
      const jobPhrases = this.extractPhrases(jobDescription);
      const resumePhrases = this.extractPhrases(resume);

      // Use more keywords for better analysis
      const totalJobKeywords = jobKeywords.slice(0, 75); // Increased from 50
      const resumeWordSet = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
      const resumeStemSet = new Set(resumeKeywords.map(k => k.stemmed || this.stem(k.word)));
      
      // Enhanced keyword matching with stemming and variations
      const matchedKeywords = totalJobKeywords.filter(jobKeyword => {
        const jobWordLower = jobKeyword.word.toLowerCase();
        const jobStemmed = jobKeyword.stemmed || this.stem(jobKeyword.word);
        
        // Direct match
        if (resumeWordSet.has(jobWordLower)) return true;
        
        // Stemmed match
        if (resumeStemSet.has(jobStemmed)) return true;
        
        // Variation match
        return resumeKeywords.some(rk => 
          this.areVariations(jobWordLower, rk.word.toLowerCase())
        );
      });

      // Weighted keyword scoring based on frequency
      const totalJobWeight = totalJobKeywords.reduce((sum, kw) => sum + kw.frequency, 0);
      const matchedWeight = matchedKeywords.reduce((sum, kw) => sum + kw.frequency, 0);
      
      const keywordScore = totalJobWeight > 0 ? (matchedWeight / totalJobWeight) * 100 : 0;

      // Enhanced phrase matching
      const totalJobPhrases = jobPhrases.slice(0, 30); // Increased from 20
      const resumePhraseSet = new Set(resumePhrases.map(p => p.phrase.toLowerCase()));
      
      const matchedPhrases = totalJobPhrases.filter(jobPhrase => {
        const jobPhraseLower = jobPhrase.phrase.toLowerCase();
        
        // Direct match
        if (resumePhraseSet.has(jobPhraseLower)) return true;
        
        // Partial phrase match
        return resumePhrases.some(rp => 
          rp.phrase.toLowerCase().includes(jobPhraseLower) ||
          jobPhraseLower.includes(rp.phrase.toLowerCase())
        );
      });

      const phraseScore = totalJobPhrases.length > 0 ? 
        (matchedPhrases.length / totalJobPhrases.length) * 100 : 0;

      // Calculate overall similarity with improved algorithm
      const overallSimilarity = this.calculateEnhancedSimilarity(jobDescription, resume) * 100;

      // Category-based analysis
      const jobCategorized = this.categorizeKeywords(totalJobKeywords);
      const resumeCategorized = this.categorizeKeywords(resumeKeywords.slice(0, 50));
      
      const categoryScore = this.calculateCategoryScore(jobCategorized, resumeCategorized);

      // Final weighted score with category bonus
      const baseScore = (keywordScore * 0.4) + (phraseScore * 0.25) + (overallSimilarity * 0.2) + (categoryScore * 0.15);
      const finalScore = Math.min(100, baseScore);

      // Find missing keywords with enhanced matching
      const missingKeywords = this.findMissingKeywords(totalJobKeywords, resumeKeywords);

      return {
        score: Math.round(finalScore),
        breakdown: {
          keywordScore: Math.round(keywordScore),
          phraseScore: Math.round(phraseScore),
          similarityScore: Math.round(overallSimilarity),
          categoryScore: Math.round(categoryScore)
        },
        statistics: {
          totalJobKeywords: totalJobKeywords.length,
          matchedKeywords: matchedKeywords.length,
          totalJobPhrases: totalJobPhrases.length,
          matchedPhrases: matchedPhrases.length,
          keywordMatchRate: Math.round((matchedKeywords.length / totalJobKeywords.length) * 100),
          phraseMatchRate: Math.round((matchedPhrases.length / totalJobPhrases.length) * 100)
        },
        missingKeywords: missingKeywords.slice(0, 25), // Increased for better feedback
        jobKeywords: jobCategorized,
        resumeKeywords: resumeCategorized,
        analysis: {
          strengths: this.identifyStrengths(resumeCategorized, jobCategorized),
          weaknesses: this.identifyWeaknesses(resumeCategorized, jobCategorized),
          categoryAnalysis: this.analyzeCategoryGaps(jobCategorized, resumeCategorized)
        },
        recommendations: this.generateEnhancedRecommendations(finalScore, missingKeywords, jobCategorized, resumeCategorized)
      };
    } catch (error) {
      console.error('ATS Analysis error:', error);
      throw new Error('Failed to analyze documents. Please try again.');
    }
  }

  // Enhanced similarity calculation
  calculateEnhancedSimilarity(text1, text2) {
    const words1 = new Set(this.tokenize(this.preprocessText(text1)));
    const words2 = new Set(this.tokenize(this.preprocessText(text2)));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    // Jaccard similarity with length penalty for very different document sizes
    const jaccard = intersection.size / union.size;
    const lengthPenalty = Math.min(text1.length, text2.length) / Math.max(text1.length, text2.length);
    
    return jaccard * (0.7 + 0.3 * lengthPenalty);
  }

  // Calculate category-specific scores
  calculateCategoryScore(jobCategorized, resumeCategorized) {
    let totalScore = 0;
    let totalWeight = 0;

    for (const [category, categoryData] of Object.entries(this.skillCategories)) {
      const jobKeywords = jobCategorized[category] || [];
      const resumeKeywords = resumeCategorized[category] || [];
      
      if (jobKeywords.length > 0) {
        const resumeSet = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
        const matches = jobKeywords.filter(jk => resumeSet.has(jk.word.toLowerCase()));
        const categoryScore = (matches.length / jobKeywords.length) * 100;
        
        totalScore += categoryScore * categoryData.weight;
        totalWeight += categoryData.weight;
      }
    }

    return totalWeight > 0 ? totalScore / totalWeight : 0;
  }

  // Identify strengths in the resume
  identifyStrengths(resumeCategorized, jobCategorized) {
    const strengths = [];
    
    for (const [category, resumeKeywords] of Object.entries(resumeCategorized)) {
      const jobKeywords = jobCategorized[category] || [];
      if (resumeKeywords.length > 0 && jobKeywords.length > 0) {
        const resumeSet = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
        const matches = jobKeywords.filter(jk => resumeSet.has(jk.word.toLowerCase()));
        
        if (matches.length / jobKeywords.length > 0.7) {
          strengths.push(`Strong ${category} skills match`);
        }
      }
    }
    
    return strengths;
  }

  // Identify weaknesses in the resume
  identifyWeaknesses(resumeCategorized, jobCategorized) {
    const weaknesses = [];
    
    for (const [category, jobKeywords] of Object.entries(jobCategorized)) {
      const resumeKeywords = resumeCategorized[category] || [];
      if (jobKeywords.length > 0) {
        const resumeSet = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
        const matches = jobKeywords.filter(jk => resumeSet.has(jk.word.toLowerCase()));
        
        if (matches.length / jobKeywords.length < 0.3) {
          weaknesses.push(`Missing ${category} skills`);
        }
      }
    }
    
    return weaknesses;
  }

  // Analyze gaps in each category
  analyzeCategoryGaps(jobCategorized, resumeCategorized) {
    const analysis = {};
    
    for (const [category, jobKeywords] of Object.entries(jobCategorized)) {
      const resumeKeywords = resumeCategorized[category] || [];
      const resumeSet = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
      
      const missing = jobKeywords.filter(jk => !resumeSet.has(jk.word.toLowerCase()));
      const matched = jobKeywords.filter(jk => resumeSet.has(jk.word.toLowerCase()));
      
      analysis[category] = {
        total: jobKeywords.length,
        matched: matched.length,
        missing: missing.length,
        matchRate: jobKeywords.length > 0 ? (matched.length / jobKeywords.length) * 100 : 0,
        topMissing: missing.slice(0, 5).map(k => k.word)
      };
    }
    
    return analysis;
  }

  generateEnhancedRecommendations(score, missingKeywords, jobCategorized, resumeCategorized) {
    const recommendations = [];

    // Score-based recommendations
    if (score < 50) {
      recommendations.push('🚨 Critical: Your ATS score is very low. Major resume restructuring needed.');
      recommendations.push('📝 Consider rewriting your resume to better match the job requirements.');
    } else if (score < 65) {
      recommendations.push('⚠️ Your ATS score is below average. Significant improvements required.');
      recommendations.push('🎯 Focus on adding missing technical skills and relevant keywords.');
    } else if (score < 80) {
      recommendations.push('✅ Good ATS score with room for improvement.');
      recommendations.push('🔧 Fine-tune your resume by adding industry-specific terms.');
    } else {
      recommendations.push('🎉 Excellent ATS score! Your resume is well-optimized.');
      recommendations.push('✨ Minor tweaks could make it even better.');
    }

    // Category-specific recommendations
    const techMissing = jobCategorized.technical?.length - (resumeCategorized.technical?.length || 0);
    if (techMissing > 5) {
      recommendations.push(`💻 Add ${techMissing} more technical skills from the job description.`);
    }

    const softMissing = jobCategorized.soft?.length - (resumeCategorized.soft?.length || 0);
    if (softMissing > 3) {
      recommendations.push(`🤝 Include ${softMissing} more soft skills in your experience descriptions.`);
    }

    // High-priority missing keywords
    const highPriorityMissing = missingKeywords.filter(k => k.frequency > 3);
    if (highPriorityMissing.length > 0) {
      const topMissing = highPriorityMissing.slice(0, 3).map(k => k.word).join(', ');
      recommendations.push(`🔑 Priority keywords to add: ${topMissing}`);
    }

    // Medium-priority missing keywords
    const mediumPriorityMissing = missingKeywords.filter(k => k.frequency > 1 && k.frequency <= 3);
    if (mediumPriorityMissing.length > 0) {
      const topMissing = mediumPriorityMissing.slice(0, 3).map(k => k.word).join(', ');
      recommendations.push(`📋 Consider adding: ${topMissing}`);
    }

    // Structural recommendations
    recommendations.push('📍 Place important keywords in your professional summary.');
    recommendations.push('🔄 Use both acronyms and full forms (e.g., "AI" and "Artificial Intelligence").');
    recommendations.push('📊 Quantify your achievements where possible (e.g., "Improved performance by 25%").');
    
    if (missingKeywords.length > 15) {
      recommendations.push('⚡ Focus on the most frequent missing keywords first for maximum impact.');
    }

    // Specific actionable advice
    if (score < 70) {
      recommendations.push('📝 Rewrite job descriptions using terminology from the job posting.');
      recommendations.push('🎯 Tailor your skills section to match required qualifications.');
    }

    return recommendations;
  }

  getScoreGrade(score) {
    if (score >= 90) return { grade: 'A+', color: '#10B981', description: 'Excellent match' };
    if (score >= 80) return { grade: 'A', color: '#34D399', description: 'Very good match' };
    if (score >= 70) return { grade: 'B', color: '#60A5FA', description: 'Good match' };
    if (score >= 60) return { grade: 'C', color: '#FBBF24', description: 'Fair match' };
    if (score >= 50) return { grade: 'D', color: '#F87171', description: 'Poor match' };
    return { grade: 'F', color: '#EF4444', description: 'Very poor match' };
  }
}
