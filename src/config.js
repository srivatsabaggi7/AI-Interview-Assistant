// Configuration file for the Interview Assistant application

// Read environment variables
const API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const API_URL = import.meta.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = import.meta.env.GROQ_MODEL || 'openai/gpt-oss-120b';

// Export configuration
const config = {
  groq: {
    apiKey: API_KEY,
    apiUrl: API_URL,
    model: MODEL,
  },
  DEFAULT_TIMEOUT: 30000, // Default timeout for API requests in milliseconds
  MAX_RETRIES: 3, // Maximum number of retries for failed API requests
  RETRY_DELAY: 2000, // Delay between retries in milliseconds
  SUPPORTED_FILE_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], // Supported resume file types
  MAX_FILE_SIZE_MB: 5, // Maximum file size for uploads in megabytes
  INTERVIEW_QUESTIONS: [
    { question: 'What is React and how does it work?', difficulty: 'easy', timeLimit: 20 },
    { question: 'Explain the concept of closures in JavaScript.', difficulty: 'easy', timeLimit: 20 },
    { question: 'What are the key features of Node.js?', difficulty: 'medium', timeLimit: 60 },
    { question: 'How do you manage state in a React application?', difficulty: 'medium', timeLimit: 60 },
    { question: 'What is event delegation in JavaScript?', difficulty: 'hard', timeLimit: 90 },
    { question: 'Explain the concept of middleware in Express.js.', difficulty: 'hard', timeLimit: 90 },
  ], // Predefined interview questions
};

export default config;