# AI-Powered Interview Assistant

A modern web application built with React that serves as an AI-powered interview assistant. This application is designed to streamline the technical interview process by providing both an interviewee-facing chat interface and an interviewer-facing dashboard for comprehensive candidate review.

## Goal

To build a React application that functions as an AI-powered interview assistant with the following core capabilities:
- Provide two synchronized tabs: Interviewee (chat) and Interviewer (dashboard).
- Enable candidates to upload resumes (PDF required, DOCX optional).
- Extract key candidate information (Name, Email, Phone) from resumes, prompting for missing details via chatbot.
- Conduct timed interviews with AI-generated questions and AI-judged answers.
- Offer interviewers a dashboard to list candidates by score, view chat history, profiles, and AI-generated summaries.
- Persist all application data locally to ensure progress is restored upon closing/reopening.
- Support pause/resume functionality with a "Welcome Back" modal for interrupted sessions.

## Features

### Interviewee (Chat) Interface
- **Resume Upload**: Candidates can upload resumes in PDF (required) or DOCX (optional) formats.
- **Information Extraction**: Automatically extracts Name, Email, and Phone number from the uploaded resume.
- **Missing Fields Handling**: If any critical information (Name, Email, Phone) is missing after resume extraction, the chatbot will interactively collect these details from the candidate before the interview commences.
- **Timed Interview Flow**: The AI dynamically generates 6 questions for a full-stack (React/Node) role, presented one by one.
  - **Question Progression**: 2 Easy questions, followed by 2 Medium, and then 2 Hard questions.
  - **Question Timers**: Each question has a specific time limit:
    - Easy: 20 seconds
    - Medium: 60 seconds
    - Hard: 120 seconds
  - **Auto-Submission**: When the timer for a question runs out, the system automatically submits the current answer (or an empty answer if none was provided) and proceeds to the next question.
- **AI Scoring & Summary**: After the 6th question, the AI calculates a final score based on the candidate's answers and generates a concise summary of their performance.
- **Chat History**: Maintains a real-time chat history of questions and candidate answers.

### Interviewer (Dashboard) Interface
- **Candidate List**: Displays a list of all interviewed candidates, ordered by their final AI-generated score.
- **Search and Sort**: Provides functionality to search for specific candidates and sort the list by various criteria (e.g., name, score).
- **Detailed Candidate View**: Clicking on a candidate reveals a comprehensive view including:
  - Candidate's profile (Name, Email, Phone).
  - Full chat history of the interview (questions asked and candidate's responses).
  - Final AI-generated score.
  - AI-generated summary of the candidate's performance.

### General Features
- **Local Data Persistence**: All application data, including resumes, interview progress, chat history, and candidate results, is saved locally. This ensures that closing and reopening the application restores the exact state.
- **Welcome Back Modal**: If a session is interrupted (e.g., browser refresh or close), a modal appears upon reopening, allowing the candidate to resume their unfinished interview.
- **Synchronized Tabs**: Both the Interviewee (chat) and Interviewer (dashboard) tabs remain synchronized, reflecting the latest interview progress and candidate data.
- **Responsive UI**: A clean, responsive user interface designed for various screen sizes.
- **Error Handling**: Implements friendly error handling for scenarios like invalid file uploads or missing required fields.

## Tech Stack

- **Frontend**: React, Vite
- **State Management**: Redux Toolkit, Redux Persist (for local data storage)
- **UI Library**: Ant Design (or similar modern UI library for clean, responsive components)
- **Document Processing**: `pdf-parse` (for PDF extraction), `docx` (for DOCX extraction - optional)
- **AI Integration**: Utilizes AI APIs (e.g., Groq API) for dynamic question generation and answer judging/summarization.
- **Styling**: CSS, Ant Design components

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm, yarn, or pnpm

### Installation
1. Clone the repository
   ```bash
   git clone https://github.com/your-username/swipe-interview-assistant.git
   cd swipe-interview-assistant
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. Start the development server
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. Open your browser and visit `http://localhost:5173`

## Building for Production
1. Create a production build
   ```bash
   npm run build
   # or
   yarn build
   # or
   pnpm build
   ```

2. Preview the production build
   ```bash
   npm run preview
   # or
   yarn preview
   # or
   pnpm preview
   ```

## Usage

### Interviewee Flow
1. Navigate to the "Interviewee" tab.
2. Upload your resume in PDF or DOCX format.
3. If prompted, provide any missing personal details (Name, Email, Phone) via the chat.
4. Begin the interview, answering 6 technical questions within the given time limits.
5. After completing all questions, view your final AI-generated score and summary.

### Interviewer Dashboard
1. Switch to the "Interviewer" tab.
2. Browse the list of interviewed candidates, which are ordered by score.
3. Use the search bar to find specific candidates or sort the list.
4. Click on any candidate to open a detailed view of their interview, including all questions, answers, AI score, and summary.

## Deliverables
1. Public GitHub repository with this `README.md` file.
2. Live demo of the application (e.g., deployed on Vercel/Netlify).
3. A 2–5 minute demo video showcasing the application's features.
4. Submission via the provided Google Form: <mcurl name="Google Forms: Sign-in" url="https://forms.gle/Yx5HGCQzHFmHF1wM6"></mcurl>

## Notes
- Ambiguous aspects of the assignment were addressed by choosing the most practical and effective implementation paths.
- AI APIs were utilized extensively for question generation and summarization.

## Acknowledgments
- Built with React and Vite
- UI components from Ant Design
- State management with Redux Toolkit and Redux Persist
- Document parsing with `pdf-parse` and `docx`
