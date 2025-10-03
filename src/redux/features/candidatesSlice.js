import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  candidates: [],
  searchQuery: '',
  sortBy: 'score', // 'score', 'name', 'date'
  sortOrder: 'desc', // 'asc', 'desc'
};

const candidatesSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    addCandidate: (state, action) => {
      const candidate = {
        id: Date.now().toString(),
        ...action.payload,
        date: new Date().toISOString(),
      };
      state.candidates.push(candidate);
    },
    updateCandidate: (state, action) => {
      const index = state.candidates.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.candidates[index] = {
          ...state.candidates[index],
          ...action.payload,
        };
      }
    },
    deleteCandidate: (state, action) => {
      state.candidates = state.candidates.filter(c => c.id !== action.payload);
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSortBy: (state, action) => {
      if (state.sortBy === action.payload) {
        // Toggle sort order if the same field is clicked
        state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortBy = action.payload;
        state.sortOrder = 'desc'; // Default to descending for new sort fields
      }
    },
  },
});

// Selectors
import { createSelector } from '@reduxjs/toolkit';

export const selectFilteredAndSortedCandidates = createSelector(
  [state => state.candidates.candidates, state => state.candidates.searchQuery, state => state.candidates.sortBy, state => state.candidates.sortOrder],
  (candidates, searchQuery, sortBy, sortOrder) => {
    // Filter candidates based on search query
    const filtered = candidates.filter(candidate => 
      candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.phone.includes(searchQuery)
    );
    // Sort candidates
    return [...filtered].sort((a, b) => {
      let compareValue = 0;
      switch (sortBy) {
        case 'score':
          compareValue = b.score - a.score;
          break;
        case 'name':
          compareValue = a.name.localeCompare(b.name);
          break;
        case 'date':
          compareValue = new Date(b.date) - new Date(a.date);
          break;
        default:
          compareValue = 0;
      }
      // Apply sort order
      return sortOrder === 'asc' ? compareValue : -compareValue;
    });
  }
);

export const { addCandidate, updateCandidate, deleteCandidate, setSearchQuery, setSortBy } = candidatesSlice.actions;

export default candidatesSlice.reducer;