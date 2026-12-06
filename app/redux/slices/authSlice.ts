import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Interface
import { User } from "@/app/interfaces/user.interfaces";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: "login" | "register";
  authRedirectTo: string | null;
  isShopLocationModalOpen: boolean;
  shopLocationRedirectTo: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isAuthModalOpen: false,
  authModalTab: "login",
  authRedirectTo: null,
  isShopLocationModalOpen: false,
  shopLocationRedirectTo: null,
};

type OpenAuthPayload =
  | "login"
  | "register"
  | { tab?: "login" | "register"; redirectTo?: string | null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.authRedirectTo = null;
    },
    openAuthModal: (state, action: PayloadAction<OpenAuthPayload>) => {
      state.isAuthModalOpen = true;
      if (typeof action.payload === "string") {
        state.authModalTab = action.payload;
      } else if (action.payload) {
        if (action.payload.tab) state.authModalTab = action.payload.tab;
        if (action.payload.redirectTo !== undefined) {
          state.authRedirectTo = action.payload.redirectTo;
        }
      }
    },
    closeAuthModal: (state) => {
      state.isAuthModalOpen = false;
    },
    clearAuthRedirect: (state) => {
      state.authRedirectTo = null;
    },
    openShopLocationModal: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      state.isShopLocationModalOpen = true;
      state.shopLocationRedirectTo = action.payload || null;
    },
    closeShopLocationModal: (state) => {
      state.isShopLocationModalOpen = false;
      state.shopLocationRedirectTo = null;
    },
  },
});

export const {
  setUser,
  setLoading,
  logout,
  openAuthModal,
  closeAuthModal,
  clearAuthRedirect,
  openShopLocationModal,
  closeShopLocationModal,
} = authSlice.actions;
export default authSlice.reducer;
