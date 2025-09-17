import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface User {
  _id: string;
  email: string;
  name: {
    first: string;
    last: string;
  };
  role: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
};

// Configure axios defaults
const API_URL = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_BASE 
  ? process.env.NEXT_PUBLIC_API_BASE 
  : 'http://localhost:5000';
axios.defaults.baseURL = `${API_URL}/api/v1`;

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/auth/login', {
        identifier: email,
        password,
      });

      const { tokens, user: userData } = response.data.data;
      const newToken = tokens.accessToken;
      
      // Check if user has admin privileges
      if (!['admin', 'super_admin'].includes(userData.role)) {
        throw new Error('Access denied. Admin privileges required.');
      }

      // Set axios authorization header
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      // Store token in localStorage
      localStorage.setItem('admin_token', newToken);
      
      return { user: userData, token: newToken };
    } catch (error: any) {
      // Clear any existing invalid tokens
      localStorage.removeItem('admin_token');
      delete axios.defaults.headers.common['Authorization'];
      
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const validateToken = createAsyncThunk(
  'auth/validateToken',
  async (token: string, { rejectWithValue }) => {
    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const response = await axios.get('/auth/me');
      const userData = response.data.data.user;
      
      // Check if user has admin privileges
      if (!['admin', 'super_admin'].includes(userData.role)) {
        throw new Error('Insufficient privileges');
      }
      
      return { user: userData, token };
    } catch (error: any) {
      // Clear invalid token from storage
      localStorage.removeItem('admin_token');
      delete axios.defaults.headers.common['Authorization'];
      
      const errorMessage = error.response?.data?.message || error.message || 'Token validation failed';
      return rejectWithValue(errorMessage);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem('admin_token');
      delete axios.defaults.headers.common['Authorization'];
    },
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.error = action.payload as string;
      })
      // Token validation cases
      .addCase(validateToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(validateToken.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(validateToken.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError, setLoading } = authSlice.actions;
export default authSlice.reducer;