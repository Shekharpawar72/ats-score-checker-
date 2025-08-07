import nlp from 'compromise';
import { removeStopwords, eng } from 'stopword';
import Fuse from 'fuse.js';

export class EnhancedATSAnalyzer {
  constructor() {
    // Enhanced stopwords list
    this.stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
      'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours', 'yourself',
      'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself',
      'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'whose', 'where',
      'when', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
      'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'now'
    ]);
    
    // Skill categories with enhanced keywords and weights
    this.skillCategories = {
      technical: {
        weight: 0.4,
        keywords: [
          // Programming Languages
          'javascript', 'python', 'java', 'csharp', 'c#', 'cpp', 'c++', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'typescript',
          // Frontend Technologies
          'react', 'angular', 'vue', 'html', 'css', 'sass', 'less', 'bootstrap', 'tailwind', 'jquery', 'webpack', 'vite',
          // Backend Technologies
          'nodejs', 'node.js', 'express', 'spring', 'django', 'flask', 'laravel', 'rails', 'asp.net', '.net',
          // Databases
          'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'oracle', 'sqlite', 'cassandra',
          // Cloud & DevOps
          'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'gitlab', 'ci/cd', 'terraform',
          // Data & AI
          'machine learning', 'ml', 'ai', 'artificial intelligence', 'data science', 'analytics', 'tensorflow', 'pytorch',
          // Tools & Platforms
          'jira', 'confluence', 'slack', 'postman', 'figma', 'sketch', 'adobe', 'photoshop', 'illustrator'
        ]
      },
      soft: {
        weight: 0.2,
        keywords: [
          'leadership', 'communication', 'teamwork', 'collaboration', 'problem-solving', 'analytical', 'creative',
          'critical thinking', 'adaptability', 'flexibility', 'time management', 'project management',
          'interpersonal', 'presentation', 'negotiation', 'mentoring', 'coaching', 'strategic thinking'
        ]
      },
      experience: {
        weight: 0.3,
        keywords: [
          'years', 'experience', 'senior', 'junior', 'lead', 'manager', 'director', 'architect', 'principal',
          'expert', 'specialist', 'consultant', 'developer', 'engineer', 'analyst', 'coordinator', 'supervisor'
        ]
      },
      education: {
        weight: 0.1,
        keywords: [
          'degree', 'bachelor', 'master', 'phd', 'doctorate', 'certification', 'university', 'college',
          'diploma', 'certificate', 'training', 'course', 'bootcamp', 'education', 'graduate', 'undergraduate'
        ]
      }
    };
  }

  // Use compromise.js for better tokenization
  tokenize(text) {
    const doc = nlp(text);
    return doc.terms().out('array').filter(term => term.length > 1);
  }

  // Extract entities using compromise.js
  extractEntities(text) {
    const doc = nlp(text);
    return {
      organizations: doc.organizations().out('array'),
      people: doc.people().out('array'),
      places: doc.places().out('array'),
      topics: doc.topics().out('array')
    };
  }

  // Enhanced keyword extraction using compromise.js
  extractKeywords(text, minLength = 2) {
    if (!text) return [];

    const doc = nlp(text);
    
    // Extract nouns, adjectives, and important verbs
    const nouns = doc.nouns().out('array');
    const adjectives = doc.adjectives().out('array');
    const verbs = doc.verbs().out('array').filter(verb => 
      !['is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had'].includes(verb)
    );
    
    // Combine all meaningful words
    const allWords = [...nouns, ...adjectives, ...verbs]
      .map(word => word.toLowerCase())
      .filter(word => 
        word.length >= minLength &&
        !this.stopWords.has(word) &&
        !word.match(/^\d+$/)
      );

    // Remove stopwords using stopword library
    const filteredWords = removeStopwords(allWords, eng);

    // Calculate frequency
    const frequency = {};
    filteredWords.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    // Sort by frequency
    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .map(([word, freq]) => ({ word, frequency: freq }));
  }

  // Enhanced phrase extraction
  extractPhrases(text, phraseLength = 2) {
    if (!text) return [];

    const doc = nlp(text);
    
    // Extract noun phrases and important verb phrases
    const nounPhrases = doc.match('#Noun+ #Noun').out('array');
    const verbPhrases = doc.match('#Verb #Noun+').out('array');
    const adjNounPhrases = doc.match('#Adjective+ #Noun+').out('array');
    
    // Combine all phrases
    const allPhrases = [...nounPhrases, ...verbPhrases, ...adjNounPhrases]
      .map(phrase => phrase.toLowerCase().trim())
      .filter(phrase => 
        phrase.length > 3 && 
        phrase.split(' ').length >= phraseLength &&
        phrase.split(' ').length <= 4 // Limit phrase length
      );

    // Calculate phrase frequency
    const phraseFreq = {};
    allPhrases.forEach(phrase => {
      phraseFreq[phrase] = (phraseFreq[phrase] || 0) + 1;
    });

    return Object.entries(phraseFreq)
      .sort(([,a], [,b]) => b - a)
      .map(([phrase, freq]) => ({ phrase, frequency: freq }));
  }

  // Enhanced keyword categorization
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
      
      for (const [category, data] of Object.entries(this.skillCategories)) {
        if (data.keywords.some(skillKeyword => {
          const keywordLower = keyword.word.toLowerCase();
          const skillLower = skillKeyword.toLowerCase();
          
          // Check for exact matches, partial matches, and stemmed matches
          return keywordLower.includes(skillLower) || 
                 skillLower.includes(keywordLower) ||
                 this.fuzzyMatch(keywordLower, skillLower);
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

  // Simple fuzzy matching for similar keywords
  fuzzyMatch(str1, str2, threshold = 0.8) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length >= threshold;
  }

  // Levenshtein distance calculation
  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  // Enhanced similarity calculation
  calculateSimilarity(text1, text2) {
    const doc1 = nlp(text1);
    const doc2 = nlp(text2);
    
    const words1 = new Set(doc1.terms().out('array').map(w => w.toLowerCase()));
    const words2 = new Set(doc2.terms().out('array').map(w => w.toLowerCase()));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  // Enhanced missing keywords detection with fuzzy matching
  findMissingKeywords(jobKeywords, resumeKeywords) {
    const resumeWords = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
    const missing = jobKeywords.filter(jobKeyword => 
      !resumeWords.has(jobKeyword.word.toLowerCase())
    );

    // Use Fuse.js for better fuzzy matching
    const fuse = new Fuse(resumeKeywords, {
      keys: ['word'],
      threshold: 0.6,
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

  // Main analysis function with enhanced features
  calculateATSScore(jobDescription, resume) {
    try {
      // Extract keywords using enhanced method
      const jobKeywords = this.extractKeywords(jobDescription);
      const resumeKeywords = this.extractKeywords(resume);
      
      // Extract phrases
      const jobPhrases = this.extractPhrases(jobDescription);
      const resumePhrases = this.extractPhrases(resume);

      // Extract entities for additional context
      const jobEntities = this.extractEntities(jobDescription);
      const resumeEntities = this.extractEntities(resume);

      // Calculate keyword match percentage
      const totalJobKeywords = jobKeywords.slice(0, 50);
      const resumeWordSet = new Set(resumeKeywords.map(k => k.word.toLowerCase()));
      
      const matchedKeywords = totalJobKeywords.filter(jobKeyword => 
        resumeWordSet.has(jobKeyword.word.toLowerCase())
      );

      const keywordScore = totalJobKeywords.length > 0 ? 
        (matchedKeywords.length / totalJobKeywords.length) * 100 : 0;

      // Calculate phrase match percentage
      const totalJobPhrases = jobPhrases.slice(0, 20);
      const resumePhraseSet = new Set(resumePhrases.map(p => p.phrase.toLowerCase()));
      
      const matchedPhrases = totalJobPhrases.filter(jobPhrase => 
        resumePhraseSet.has(jobPhrase.phrase.toLowerCase())
      );

      const phraseScore = totalJobPhrases.length > 0 ? 
        (matchedPhrases.length / totalJobPhrases.length) * 100 : 0;

      // Calculate overall similarity
      const overallSimilarity = this.calculateSimilarity(jobDescription, resume) * 100;

      // Calculate entity matching (bonus points)
      const entityScore = this.calculateEntityScore(jobEntities, resumeEntities);

      // Weighted final score with entity bonus
      const baseScore = (keywordScore * 0.5) + (phraseScore * 0.3) + (overallSimilarity * 0.2);
      const finalScore = Math.min(100, baseScore + (entityScore * 0.1)); // Cap at 100%

      // Find missing keywords with enhanced matching
      const missingKeywords = this.findMissingKeywords(totalJobKeywords, resumeKeywords);

      // Categorize keywords
      const jobCategorized = this.categorizeKeywords(jobKeywords.slice(0, 30));
      const resumeCategorized = this.categorizeKeywords(resumeKeywords.slice(0, 30));

      return {
        score: Math.round(finalScore),
        breakdown: {
          keywordScore: Math.round(keywordScore),
          phraseScore: Math.round(phraseScore),
          similarityScore: Math.round(overallSimilarity),
          entityScore: Math.round(entityScore)
        },
        statistics: {
          totalJobKeywords: totalJobKeywords.length,
          matchedKeywords: matchedKeywords.length,
          totalJobPhrases: totalJobPhrases.length,
          matchedPhrases: matchedPhrases.length
        },
        missingKeywords: missingKeywords.slice(0, 20),
        jobKeywords: jobCategorized,
        resumeKeywords: resumeCategorized,
        entities: {
          job: jobEntities,
          resume: resumeEntities
        },
        recommendations: this.generateEnhancedRecommendations(finalScore, missingKeywords, jobCategorized, resumeCategorized)
      };
    } catch (error) {
      console.error('Enhanced ATS Analysis error:', error);
      throw new Error('Failed to analyze documents. Please try again.');
    }
  }

  // Calculate entity matching score
  calculateEntityScore(jobEntities, resumeEntities) {
    let matches = 0;
    let total = 0;

    // Check organization matches
    total += jobEntities.organizations.length;
    matches += jobEntities.organizations.filter(org => 
      resumeEntities.organizations.some(rOrg => 
        rOrg.toLowerCase().includes(org.toLowerCase()) || 
        org.toLowerCase().includes(rOrg.toLowerCase())
      )
    ).length;

    // Check topic matches (skills, technologies)
    total += jobEntities.topics.length;
    matches += jobEntities.topics.filter(topic => 
      resumeEntities.topics.some(rTopic => 
        rTopic.toLowerCase().includes(topic.toLowerCase()) || 
        topic.toLowerCase().includes(rTopic.toLowerCase())
      )
    ).length;

    return total > 0 ? (matches / total) * 100 : 0;
  }

  // Enhanced recommendations
  generateEnhancedRecommendations(score, missingKeywords, jobCategorized, resumeCategorized) {
    const recommendations = [];

    // Score-based recommendations
    if (score < 60) {
      recommendations.push('Your ATS score is below average. Consider significant improvements to your resume.');
      recommendations.push('Focus on adding missing technical skills and relevant experience keywords.');
    } else if (score < 80) {
      recommendations.push('Your ATS score is good but has room for improvement.');
      recommendations.push('Add more industry-specific keywords and technical terms.');
    } else {
      recommendations.push('Excellent ATS score! Your resume is well-optimized for this position.');
    }

    // Missing keywords recommendations
    const highPriorityMissing = missingKeywords.filter(k => k.frequency > 2);
    if (highPriorityMissing.length > 0) {
      recommendations.push(`Add these high-priority keywords: ${highPriorityMissing.slice(0, 5).map(k => k.word).join(', ')}`);
    }

    // Category-specific recommendations
    const jobTech = jobCategorized.technical.length;
    const resumeTech = resumeCategorized.technical.length;
    
    if (jobTech > resumeTech * 1.5) {
      recommendations.push('Add more technical skills and technologies mentioned in the job description.');
    }

    // General recommendations
    recommendations.push('Use exact keywords from the job description where applicable.');
    recommendations.push('Include both acronyms and full terms (e.g., "AI" and "Artificial Intelligence").');
    recommendations.push('Place important keywords in your summary, skills, and experience sections.');

    return recommendations;
  }

  // Score grading system
  getScoreGrade(score) {
    if (score >= 90) return { grade: 'A+', color: '#10B981', description: 'Excellent match' };
    if (score >= 80) return { grade: 'A', color: '#34D399', description: 'Very good match' };
    if (score >= 70) return { grade: 'B', color: '#60A5FA', description: 'Good match' };
    if (score >= 60) return { grade: 'C', color: '#FBBF24', description: 'Fair match' };
    if (score >= 50) return { grade: 'D', color: '#F87171', description: 'Poor match' };
    return { grade: 'F', color: '#EF4444', description: 'Very poor match' };
  }
}
