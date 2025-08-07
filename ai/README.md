# ATS Score Checker

A client-side AI-powered tool that analyzes resumes against job descriptions to provide ATS (Applicant Tracking System) compatibility scores and missing keyword analysis.

## Features

### 🎯 Core Functionality
- **File Upload Support**: PDF, DOCX, DOC, and TXT formats
- **Drag & Drop Interface**: Easy file uploading with visual feedback
- **Text Input Alternative**: Paste content directly if preferred
- **Real-time Analysis**: Client-side processing for privacy and speed

### 📊 Analysis Features
- **ATS Compatibility Score**: Percentage-based scoring with letter grades
- **Keyword Matching**: Identifies matched and missing keywords
- **Phrase Analysis**: Multi-word expression matching
- **Document Similarity**: Overall compatibility assessment
- **Categorized Keywords**: Technical, soft skills, experience, and education

### 📈 Visual Dashboard
- **Interactive Charts**: Pie charts and bar graphs using Recharts
- **Score Breakdown**: Detailed analysis of different scoring components
- **Priority-based Missing Keywords**: High, medium, and low priority classifications
- **Tabbed Results**: Organized display of analysis results

### 💡 Smart Recommendations
- **Actionable Insights**: Specific suggestions for resume improvement
- **Keyword Prioritization**: Focus on high-impact missing keywords
- **Industry Best Practices**: ATS optimization tips

## How It Works

### 1. Client-Side AI Architecture
- **Text Extraction**: Uses PDF.js for PDFs and Mammoth.js for Word documents
- **Natural Language Processing**: Leverages Natural.js for tokenization and stemming
- **Fuzzy Matching**: Fuse.js for finding similar keywords
- **Similarity Algorithms**: Jaccard similarity and TF-IDF analysis

### 2. Analysis Pipeline
```
File Upload → Text Extraction → Preprocessing → Keyword Extraction → 
Categorization → Similarity Analysis → Score Calculation → Results Display
```

### 3. Scoring Algorithm
```javascript
// Weighted scoring formula
Final Score = (Keyword Score × 0.5) + (Phrase Score × 0.3) + (Similarity Score × 0.2)

// Individual component calculations
Keyword Score = (Matched Keywords / Total Job Keywords) × 100
Phrase Score = (Matched Phrases / Total Job Phrases) × 100
Similarity Score = Jaccard Similarity × 100
```

## Installation & Setup

### Prerequisites
- Node.js (v20.19.0 or higher)
- npm or yarn package manager

### Installation Steps
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Usage Guide

### 1. Upload Documents
- **Job Description**: Upload the job posting or paste the text
- **Resume**: Upload your resume or paste the content
- **Supported Formats**: PDF, DOCX, DOC, TXT

### 2. Analysis Process
- Click "Analyze ATS Compatibility"
- Wait for processing (usually 2-5 seconds)
- Review the comprehensive results

### 3. Understanding Results

#### ATS Score
- **A+ (90-100%)**: Excellent match, resume is well-optimized
- **A (80-89%)**: Very good match, minor improvements needed
- **B (70-79%)**: Good match, some optimization required
- **C (60-69%)**: Fair match, significant improvements needed
- **D (50-59%)**: Poor match, major revisions required
- **F (<50%)**: Very poor match, substantial rewrite needed

#### Missing Keywords
- **High Priority**: Keywords appearing 3+ times in job description
- **Medium Priority**: Keywords appearing 2-3 times
- **Low Priority**: Keywords appearing 1-2 times

## Privacy & Security

### Data Protection
- **Client-Side Processing**: All analysis happens in your browser
- **No Server Uploads**: Documents never leave your device
- **Memory Cleanup**: Files are cleared after analysis
- **No Data Storage**: No information is saved or transmitted

## Technical Stack
- React 19.1.1 + Vite 7.1.0
- TailwindCSS for styling
- PDF.js for PDF processing
- Natural.js for NLP
- Recharts for data visualization
- React Dropzone for file uploads

## Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

**Note**: This tool provides estimates and suggestions. Always review recommendations in context of your specific situation and industry requirements.+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
