import { configureStore } from '@reduxjs/toolkit';

import interviewReducer from './features/interviewSlice';
import candidatesReducer from './features/candidatesSlice';


export const store = configureStore({
  reducer: {
    interview: interviewReducer,
    candidates: candidatesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});