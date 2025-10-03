// AI Service Integration for Interview Assistant
// This module handles integration with Groq API for generating interview questions and summaries

import config from '../config.js';

/**
 * Generate interview questions based on resume content and job role using Groq API
 * @param {Object} resumeData - Extracted data from the resume
 * @param {string} jobRole - Target job role for the interview
 * @returns {Promise<Array>} Array of generated interview questions
 */
export const generateInterviewQuestions = async (resumeData, jobRole = 'Software Engineer') => {
  try {
    // Always generate exactly 6 React/Node.js questions (2 easy, 2 medium, 2 hard)
    const numQuestions = 6;
    
    console.log('Generating interview questions with Groq API for:', {
      resumeData,
      jobRole
    });

    // If Groq API key is not configured or is placeholder, use fallback questions
    if (!config.groq.apiKey || config.groq.apiKey === 'your_groq_api_key_here') {
      console.warn('Groq API key is not configured or is using placeholder value. Using enhanced fallback questions.');
      return generateFallbackQuestions(jobRole, resumeData);
    }

    // Prepare resume data for the prompt
    const resumeSummary = resumeData && resumeData.text
      ? `The candidate's resume includes: ${resumeData.text.substring(0, 300)}...`
      : 'No resume data available';

    // Create prompt for generating exactly 6 React/Node.js questions with specific difficulty levels
    const prompt = `
      You are an interviewer for a ${jobRole} position. Generate exactly 6 interview questions focused on React and Node.js.
      
      Job Role: ${jobRole}
      Candidate Resume: ${resumeSummary}
      
      IMPORTANT: You must generate exactly 2 easy, 2 medium, and 2 hard questions that assess the candidate's technical knowledge of React and Node.js.
      
      Format your response as a JSON array with each object containing:
      - text: The question text (must be React or Node.js related)
      - difficulty: 'easy', 'medium', or 'hard' (exactly 2 of each)
      - timeLimit: Recommended time in seconds to answer the question (easy: 60-90s, medium: 90-120s, hard: 120-180s)
      
      Ensure the questions are relevant to the job role and if possible, personalized to the candidate's resume.
      
      Do not include any explanations or text outside of the JSON array.
    `;

    // Prepare request payload
    const requestBody = {
      model: config.groq.model,
      messages: [
        { role: 'system', content: 'You are a technical interviewer helping to generate interview questions.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 1000
    };
    console.log('Groq API Request Body:', requestBody);
    // Make API call to Groq
    const response = await fetch(config.groq.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.groq.apiKey}`
      },
      body: JSON.stringify(requestBody)
    });
    console.log('Groq API Response Status:', response.status);
    const responseText = await response.text();
    console.log('Groq API Response Text:', responseText);
    if (!response.ok) {
      throw new Error(`Groq API request failed with status: ${response.status} - ${responseText}`);
    }
    const data = JSON.parse(responseText);
    const generatedContent = data.choices[0]?.message?.content;

    if (!generatedContent) {
      throw new Error('No content generated from Groq API');
    }

    // Parse the JSON response
    const questions = JSON.parse(generatedContent);
    
    // Validate and clean up questions
    return questions
      .slice(0, numQuestions)
      .map(q => ({
        ...q,
        answer: ""
      }));
  } catch (error) {
    console.error('Error generating interview questions with Groq API:', error);
    // Fallback to default questions if AI service fails
    return generateFallbackQuestions(jobRole, resumeData);
  }
};

/**
 * Generate fallback questions when Groq API is unavailable
 * @param {string} jobRole - Target job role for the interview
 * @param {Object} resumeData - Extracted data from the resume
 * @returns {Array} Array of fallback interview questions
 */
const generateFallbackQuestions = (jobRole, resumeData) => {
  // Always ensure exactly 6 questions - 2 easy, 2 medium, 2 hard
  // Focus exclusively on React and Node.js topics
  
  // React questions by difficulty level
  const reactQuestions = {
    easy: [
      { text: "Explain what React is and what are its main features.", difficulty: "easy", timeLimit: 60 },
      { text: "What is the difference between useState and useReducer hooks in React? When would you use each?", difficulty: "easy", timeLimit: 70 },
      { text: "Explain the difference between controlled and uncontrolled components in React.", difficulty: "easy", timeLimit: 65 },
      { text: "What is JSX and why is it used in React?", difficulty: "easy", timeLimit: 60 }
    ],
    medium: [
      { text: "How would you implement authentication in a React application using JWT?", difficulty: "medium", timeLimit: 90 },
      { text: "Explain the concept of state management in a React application. What are the different approaches you've used?", difficulty: "medium", timeLimit: 120 },
      { text: "What are React hooks and how have they changed React development?", difficulty: "medium", timeLimit: 100 },
      { text: "Explain the component lifecycle in React and provide examples of lifecycle methods.", difficulty: "medium", timeLimit: 110 }
    ],
    hard: [
      { text: "How would you optimize a React application for performance? Provide specific techniques.", difficulty: "hard", timeLimit: 150 },
      { text: "Explain the architecture of a full-stack React application and how the frontend and backend communicate.", difficulty: "hard", timeLimit: 180 },
      { text: "What are Higher Order Components (HOCs) and Render Props? When would you use each?", difficulty: "hard", timeLimit: 130 },
      { text: "How would you implement server-side rendering with React and Next.js?", difficulty: "hard", timeLimit: 140 }
    ]
  };
  
  // Node.js questions by difficulty level
  const nodeQuestions = {
    easy: [
      { text: "What is Node.js and why is it used for backend development?", difficulty: "easy", timeLimit: 60 },
      { text: "What are middleware functions in Express and how do you use them?", difficulty: "easy", timeLimit: 70 },
      { text: "Explain the difference between require() and import statements in Node.js.", difficulty: "easy", timeLimit: 65 },
      { text: "What is npm and what is it used for in Node.js development?", difficulty: "easy", timeLimit: 60 }
    ],
    medium: [
      { text: "Explain the event loop in Node.js and how it enables asynchronous operations.", difficulty: "medium", timeLimit: 90 },
      { text: "How would you handle errors in a Node.js application?", difficulty: "medium", timeLimit: 100 },
      { text: "What is the difference between synchronous and asynchronous APIs in Node.js?", difficulty: "medium", timeLimit: 95 },
      { text: "Explain how to connect a Node.js application to a MongoDB database.", difficulty: "medium", timeLimit: 110 }
    ],
    hard: [
      { text: "Explain how to secure a Node.js API against common vulnerabilities.", difficulty: "hard", timeLimit: 150 },
      { text: "How would you optimize the performance of a Node.js application?", difficulty: "hard", timeLimit: 120 },
      { text: "What is clustering in Node.js and when would you use it?", difficulty: "hard", timeLimit: 130 },
      { text: "Explain the concept of streams in Node.js and provide examples of their usage.", difficulty: "hard", timeLimit: 140 }
    ]
  };
  
  // Fixed selection to ensure exactly 6 questions (2 easy, 2 medium, 2 hard)
  const selectedQuestions = [
    // 2 easy questions (1 React, 1 Node.js)
    reactQuestions.easy[0],
    nodeQuestions.easy[0],
    
    // 2 medium questions (1 React, 1 Node.js)
    reactQuestions.medium[0],
    nodeQuestions.medium[0],
    
    // 2 hard questions (1 React, 1 Node.js)
    reactQuestions.hard[0],
    nodeQuestions.hard[0]
  ];
  
  // Shuffle the questions to randomize the order of difficulty levels
  const shuffledQuestions = [...selectedQuestions].sort(() => Math.random() - 0.5);
  
  // Add personalized details if we have resume data
  if (resumeData && resumeData.name) {
    // Add candidate's name to some questions to personalize
    const personalizeIndex = Math.floor(Math.random() * shuffledQuestions.length);
    shuffledQuestions[personalizeIndex].text = `Can you explain ${shuffledQuestions[personalizeIndex].text.toLowerCase().replace(/^explain /, '')}, ${resumeData.name}?`;
  }
  
  // Add answer field and fallback flag to all questions
  return shuffledQuestions.map(q => ({
    ...q,
    answer: "",
    isFallback: true
  }));
};

/**
 * Generate a summary of the interview based on the candidate's answers
 * @param {Object} interviewData - Data from the completed interview
 * @returns {Promise<string>} Generated summary text
 */
export const generateInterviewSummary = async (interviewData) => {
  // Defensive: ensure answers is always an array
  let { answers, resumeData, jobRole } = interviewData;
  if (!Array.isArray(answers)) {
    // Try to build answers from questions if available
    if (interviewData.questions) {
      answers = interviewData.questions.map(q => ({
        question: { content: q.text },
        content: q.answer || ''
      }));
    } else {
      answers = [];
    }
  }
  console.log('Groq Summary Request - interviewData:', { ...interviewData, answers });

  try {
    // Check if Groq API key is configured
    if (!config.groq.apiKey || config.groq.apiKey === 'your_groq_api_key_here') {
      console.warn('Groq API key is not configured or is using placeholder value. Using fallback summary generation.');
      return generateFallbackSummary({ ...interviewData, answers });
    }

    // Prepare prompt for Groq API
    const prompt = `
      You are an experienced interview evaluator. Please evaluate the following interview based on the candidate's resume data, job role, and their answers to the interview questions.
      
      Resume Data: ${JSON.stringify(resumeData || {})}
      Job Role: ${jobRole || 'Not specified'}
      
      Candidate's Answers:
      ${answers.map((answer, index) => {
        const questionData = answer.question || { content: `Question ${index + 1}` };
        return `Q${index + 1}: ${questionData.content}\nA: ${answer.content}`;
      }).join('\n\n')}
      
      Please provide a detailed evaluation with:
      1. An overall score (0-100)
      2. Strengths identified during the interview
      3. Areas for improvement
      4. A recommendation (Strongly Recommended, Recommended, Recommended with Reservations, Not Recommended)
      5. A brief summary paragraph
      
      Format your response as a JSON object with the following structure:
      {
        "score": number,
        "percentage": number,
        "strengths": "string",
        "areasForImprovement": "string",
        "recommendation": "string",
        "summary": "string"
      }
    `;

    const requestPayload = {
      model: config.groq.model,
      messages: [
        {
          role: 'system',
          content: 'You are an experienced interview evaluator who provides structured feedback.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
      response_format: { type: "json_object" }
    };
    console.log('Groq Summary Request Payload:', requestPayload);
    const response = await fetch(config.groq.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.groq.apiKey}`
      },
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error(`Groq API request failed with status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Groq Summary Response:', data);
    const summary = JSON.parse(data.choices[0].message.content);
    console.log('Groq Parsed Summary:', summary);
    return summary;
  } catch (error) {
    console.error('Error generating interview summary with Groq API:', error);
    // Fall back to mock implementation if API call fails
    return generateFallbackSummary({ ...interviewData, answers });
  }
};

// Fallback function to generate a summary when Groq API is not available
const generateFallbackSummary = (interviewData) => {
  const { answers, resumeData, jobRole } = interviewData;
  const totalQuestions = answers.length;
  const maxScore = totalQuestions * 10;
  
  // Generate a random score for demo purposes
  const score = Math.floor(Math.random() * (maxScore - totalQuestions * 5)) + totalQuestions * 5;
  const percentage = Math.round((score / maxScore) * 100);
  
  // Generate a mock summary based on the score
  let strengths = '';
  let areasForImprovement = '';
  let recommendation = '';

  if (percentage >= 80) {
    strengths = 'Strong technical knowledge and excellent problem-solving abilities. Clear communication and good fit for the role requirements.';
    areasForImprovement = 'Minor suggestions for deeper specialization in specific technical areas mentioned in the job description.';
    recommendation = 'Highly recommended for the position. Candidate demonstrates exceptional skills and experience.';
  } else if (percentage >= 60) {
    strengths = 'Solid understanding of core concepts and relevant experience. Good potential for growth in the role.';
    areasForImprovement = 'Could benefit from further development in key technical areas highlighted in the job requirements.';
    recommendation = 'Recommended with reservations. Candidate shows promise but may require additional training.';
  } else {
    strengths = 'Basic understanding of fundamental concepts. Willingness to learn.';
    areasForImprovement = 'Needs significant development in multiple technical areas required for the role.';
    recommendation = 'Not recommended at this time. Candidate may need more experience before being ready for this position.';
  }

  return {
    score,
    percentage,
    strengths,
    areasForImprovement,
    recommendation,
    summary: `Interview Summary for ${resumeData?.name || 'Candidate'}\n\nOverall Score: ${score}/${maxScore} (${percentage}%)\n\nStrengths: ${strengths}\n\nAreas for Improvement: ${areasForImprovement}\n\nRecommendation: ${recommendation}`
  };
};

/**
 * Configure the AI service with API keys and other settings
 * @param {Object} config - Configuration options for the AI service
 */
export const configureAIService = (config) => {
  // Store configuration for future use
  console.log('Configuring AI service with:', config);
  // In a real app, this would validate and store API keys securely
};

/**
 * Check if the AI service is properly configured and available
 * @returns {Promise<boolean>} Whether the AI service is ready to use
 */
export const isAIServiceAvailable = async () => {
  try {
    // Simulate checking service availability
    await new Promise(resolve => setTimeout(resolve, 500));
    // In a real app, this would ping the AI service to check connectivity
    return true;
  } catch (error) {
    console.error('AI service check failed:', error);
    return false;
  }
};