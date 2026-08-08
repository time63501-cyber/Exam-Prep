import { DescriptiveEvaluationCriteria, EvaluationResult } from '../types';

/**
 * Smart Client-Side Evaluator for Descriptive CA Inter / Professional Exam Answers
 * No API key required - matches keywords, statutory sections, numerical figures, and key concepts.
 */
export function evaluateDescriptiveAnswer(
  userAnswer: string,
  criteria: DescriptiveEvaluationCriteria
): EvaluationResult {
  if (!userAnswer || userAnswer.trim().length === 0) {
    return {
      score: 0,
      rating: 'Needs Revision',
      matchedKeywords: [],
      missingKeywords: criteria.mandatoryKeywords,
      conceptMatchScore: 0,
      feedbackText: 'No answer provided. Please enter your reasoning or provision analysis.',
    };
  }

  const normalizedUserText = userAnswer.toLowerCase().replace(/[^\w\s\-\.]/g, ' ');

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  // 1. Check Mandatory Keywords / Statutory Sections / Figures
  criteria.mandatoryKeywords.forEach((kw) => {
    const cleanKw = kw.toLowerCase().trim();
    // Check if phrase or word exists in user text
    if (normalizedUserText.includes(cleanKw)) {
      matchedKeywords.push(kw);
    } else {
      // Check partial token match (e.g. section numbers or key root words)
      const kwTokens = cleanKw.split(/\s+/).filter(t => t.length > 2);
      const allTokensPresent = kwTokens.length > 0 && kwTokens.every(t => normalizedUserText.includes(t));
      if (allTokensPresent) {
        matchedKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    }
  });

  // 2. Check Key Concept Phrases
  let conceptMatchCount = 0;
  criteria.keyConcepts.forEach((concept) => {
    const conceptTokens = concept.toLowerCase().split(/\s+/).filter(t => t.length > 3);
    if (conceptTokens.length === 0) return;
    
    let tokenHits = 0;
    conceptTokens.forEach((token) => {
      if (normalizedUserText.includes(token)) {
        tokenHits++;
      }
    });

    const ratio = tokenHits / conceptTokens.length;
    if (ratio >= 0.5) {
      conceptMatchCount++;
    }
  });

  // 3. Check Numerical / Specific Provisions
  let numericalBonus = 0;
  if (criteria.numericalValues && criteria.numericalValues.length > 0) {
    let numMatched = 0;
    criteria.numericalValues.forEach((num) => {
      const cleanNum = num.toLowerCase().replace(/[^0-9a-z]/g, '');
      const cleanUser = normalizedUserText.replace(/[^0-9a-z]/g, '');
      if (cleanUser.includes(cleanNum)) {
        numMatched++;
      }
    });
    numericalBonus = (numMatched / criteria.numericalValues.length) * 15;
  }

  // 4. Calculate Scores
  const totalKeywords = criteria.mandatoryKeywords.length || 1;
  const keywordScore = (matchedKeywords.length / totalKeywords) * 55;

  const totalConcepts = criteria.keyConcepts.length || 1;
  const conceptScore = (conceptMatchCount / totalConcepts) * 30;

  // Length factor (gives small weight if user wrote a reasonably detailed response)
  const wordCount = userAnswer.trim().split(/\s+/).length;
  const lengthScore = Math.min(15, Math.floor(wordCount / 4));

  let finalScore = Math.min(100, Math.round(keywordScore + conceptScore + numericalBonus + lengthScore));

  let rating: 'Correct' | 'Partially Correct' | 'Needs Revision';
  if (finalScore >= 70) {
    rating = 'Correct';
  } else if (finalScore >= 40) {
    rating = 'Partially Correct';
  } else {
    rating = 'Needs Revision';
  }

  let feedbackText = '';
  if (rating === 'Correct') {
    feedbackText = `Outstanding answer! You successfully identified key provisions (${matchedKeywords.join(', ')}) and demonstrated solid conceptual understanding.`;
  } else if (rating === 'Partially Correct') {
    feedbackText = `Good effort! You captured core concepts, but missed some statutory provisions/keywords like: ${missingKeywords.slice(0, 3).join(', ')}.`;
  } else {
    feedbackText = `Needs strengthening. Your response missed key provisions (${missingKeywords.slice(0, 4).join(', ')}). Review the model solution and flashcard below.`;
  }

  return {
    score: finalScore,
    rating,
    matchedKeywords,
    missingKeywords,
    conceptMatchScore: Math.round((conceptMatchCount / totalConcepts) * 100),
    feedbackText,
  };
}
