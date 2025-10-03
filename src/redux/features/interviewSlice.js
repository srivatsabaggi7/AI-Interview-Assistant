import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { generateInterviewQuestions, generateInterviewSummary } from '../../utils/aiService';
import { addCandidate } from './candidatesSlice';



// Async thunk to generate interview questions using AI service
export const fetchInterviewQuestions = createAsyncThunk(
  'interview/fetchQuestions',
  async (_, { getState }) => {
    const { interview } = getState();
    const questions = await generateInterviewQuestions(
      interview.extractedData,
      'Software Engineer', // Default job role
      6 // Number of questions
    );
    return questions;
  }
);

// Async thunk to generate interview summary using AI service
export const fetchInterviewSummary = createAsyncThunk(
  'interview/fetchSummary',
  async (_, { getState, dispatch }) => {
    const { interview } = getState();
    
    // Prepare data for summary generation
    const interviewData = {
      name: interview.extractedData.name,
      score: Math.round((interview.questions.filter(q => q.answer.trim() !== '').length / interview.questions.length) * 100),
      answeredQuestionsCount: interview.questions.filter(q => q.answer.trim() !== '').length,
      questions: interview.questions,
      chatHistory: interview.chatHistory
    };
    
    const summaryResult = await generateInterviewSummary(interviewData);

    // Dispatch addCandidate after summary is available
    dispatch(addCandidate({
      name: interview.extractedData.name,
      email: interview.extractedData.email,
      phone: interview.extractedData.phone,
      score: summaryResult.score !== undefined ? summaryResult.score : interviewData.score,
      summary: summaryResult.summary,
      interviewData: {
        questions: interview.questions,
        chatHistory: interview.chatHistory
      },
    }));

    return summaryResult;
  }
);

const initialState = {
  resume: null,
  extractedData: {
    name: '',
    email: '',
    phone: '',
  },
  isResumeUploaded: false,
  isMissingFields: false,
  currentStep: 'upload', // 'upload', 'collect-fields', 'interview', 'completed'
  chatHistory: [],
  currentQuestion: null,
  questionIndex: 0,
  timer: {
    timeLeft: 0,
    isRunning: false,
  },
  score: 0,
  summary: '',
  questions: [],
  status: 'idle', // idle, loading, succeeded, failed
  error: null,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setResume: (state, action) => {
      // Create a new object to avoid mutation
      state.resume = { ...action.payload };
      state.isResumeUploaded = true;
    },
    setExtractedData: (state, action) => {
      state.extractedData = action.payload;
      // Check if any required fields are missing
      state.isMissingFields = !state.extractedData.name || !state.extractedData.email || !state.extractedData.phone;
    },
    updateExtractedData: (state, action) => {
      state.extractedData = { ...state.extractedData, ...action.payload };
      state.isMissingFields = !state.extractedData.name || !state.extractedData.email || !state.extractedData.phone;
    },
    setCurrentStep: (state, action) => {
      state.currentStep = action.payload;
    },
    startInterview: (state) => {
      state.currentStep = 'interview';
      state.status = 'loading';
      state.error = null;
    },
    
    // Handle successful question fetch
    fetchQuestionsSuccess: (state, action) => {
      state.status = 'succeeded';
      state.questions = action.payload;
      state.questionIndex = 0;
      
      if (state.questions.length > 0) {
        state.currentQuestion = state.questions[0];
        state.timer.timeLeft = state.currentQuestion.timeLimit;
        state.timer.isRunning = true;
      }
    },
    
    // Handle failed question fetch
    fetchQuestionsFailed: (state, action) => {
      state.status = 'failed';
      state.error = action.payload;
      // Fallback to default questions
      state.questions = [
        { text: "Tell me about yourself and your experience.", difficulty: "easy", timeLimit: 60, answer: "" },
        { text: "What programming languages are you most comfortable with?", difficulty: "easy", timeLimit: 60, answer: "" },
        { text: "Can you describe a project you're particularly proud of?", difficulty: "medium", timeLimit: 90, answer: "" },
        { text: "How do you approach problem-solving when faced with technical challenges?", difficulty: "medium", timeLimit: 120, answer: "" },
        { text: "What are your thoughts on the latest trends in your field?", difficulty: "hard", timeLimit: 150, answer: "" },
        { text: "Where do you see yourself in 5 years in your career?", difficulty: "hard", timeLimit: 180, answer: "" }
      ];
      state.questionIndex = 0;
      state.currentQuestion = state.questions[0];
      state.timer.timeLeft = state.currentQuestion.timeLimit;
      state.timer.isRunning = true;
    },
    nextQuestion: (state) => {
      if (state.questionIndex < state.questions.length - 1) {
        state.questionIndex += 1;
        state.currentQuestion = state.questions[state.questionIndex];
        state.timer.timeLeft = state.currentQuestion.timeLimit;
        state.timer.isRunning = true;
      } else {
        state.currentStep = 'completed';
        state.timer.isRunning = false;
        // Calculate score
        const answeredQuestions = state.questions.filter(q => q.answer.trim() !== '');
        state.score = Math.round((answeredQuestions.length / state.questions.length) * 100);
        // Summary will be generated by the async thunk

        // The actual summary generation will be handled by the component via the fetchInterviewSummary thunk
      }
    },
    setAnswer: (state, action) => {
      if (state.currentQuestion) {
        state.questions[state.questionIndex].answer = action.payload;
        // Add to chat history
        state.chatHistory.push({
          type: 'user',
          text: action.payload,
          timestamp: new Date().toISOString(),
        });
        state.chatHistory.push({
          type: 'system',
          text: 'Your answer has been submitted.',
          timestamp: new Date().toISOString(),
        });
        // Move to next question after answer is submitted
        setTimeout(() => {
          // This will be handled in the component
        }, 1000);
      }
    },
    updateTimer: (state) => {
      if (state.timer.isRunning && state.timer.timeLeft > 0) {
        state.timer.timeLeft -= 1;
      } else if (state.timer.isRunning && state.timer.timeLeft === 0) {
        // Time's up, submit empty answer and move to next question
        if (state.questions[state.questionIndex].answer.trim() === '') {
          state.questions[state.questionIndex].answer = '(No answer provided)';
          state.chatHistory.push({
            type: 'system',
            text: 'Time is up! Moving to the next question.',
            timestamp: new Date().toISOString(),
          });
        }
        setTimeout(() => {
          // This will be handled in the component
        }, 1000);
      }
    },
    pauseTimer: (state) => {
      state.timer.isRunning = false;
    },
    resumeTimer: (state) => {
      state.timer.isRunning = true;
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push({
        type: action.payload.type,
        text: action.payload.text,
        timestamp: new Date().toISOString(),
      });
    },
    resetInterview: () => initialState,
  },
  extraReducers: (builder) => {
    // Handle async question fetching
    builder
      .addCase(fetchInterviewQuestions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.questions = action.payload;
        state.questionIndex = 0;
        state.error = null;
        if (state.questions.length > 0) {
          state.currentQuestion = state.questions[0];
          state.timer.timeLeft = state.currentQuestion.timeLimit;
          state.timer.isRunning = true;
        }
      })
      .addCase(fetchInterviewQuestions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to generate questions from Groq API. Fallback questions are being used.';
        // Fallback to default questions
        state.questions = [
          { text: "Tell me about yourself and your experience.", difficulty: "easy", timeLimit: 60, answer: "" },
          { text: "What programming languages are you most comfortable with?", difficulty: "easy", timeLimit: 60, answer: "" },
          { text: "Can you describe a project you're particularly proud of?", difficulty: "medium", timeLimit: 90, answer: "" },
          { text: "How do you approach problem-solving when faced with technical challenges?", difficulty: "medium", timeLimit: 120, answer: "" },
          { text: "What are your thoughts on the latest trends in your field?", difficulty: "hard", timeLimit: 150, answer: "" },
          { text: "Where do you see yourself in 5 years in your career?", difficulty: "hard", timeLimit: 180, answer: "" }
        ];
        state.questionIndex = 0;
        state.currentQuestion = state.questions[0];
        state.timer.timeLeft = state.currentQuestion.timeLimit;
        state.timer.isRunning = true;
      })
      .addCase(fetchInterviewSummary.fulfilled, (state, action) => {
          state.status = 'succeeded';
          state.score = action.payload.score !== undefined ? action.payload.score : state.score;
          state.summary = action.payload.summary;
          state.error = null;
        });
  },
});


export const {
  setResume,
  setExtractedData,
  updateExtractedData,
  setCurrentStep,
  startInterview,
  nextQuestion,
  setAnswer,
  updateTimer,
  pauseTimer,
  resumeTimer,
  addChatMessage,
  resetInterview,
  fetchQuestionsSuccess,
  fetchQuestionsFailed
} = interviewSlice.actions;

export default interviewSlice.reducer;