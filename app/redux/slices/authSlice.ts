import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Interface
import { User } from "@/app/interfaces/user.interfaces";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: "login" | "register";
  isShopLocationModalOpen: boolean;
  shopLocationRedirectTo: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isAuthModalOpen: false,
  authModalTab: "login",
  isShopLocationModalOpen: false,
  shopLocationRedirectTo: null,
};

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
    },
    openAuthModal: (state, action: PayloadAction<"login" | "register">) => {
      state.isAuthModalOpen = true;
      if (action.payload) state.authModalTab = action.payload;
    },
    closeAuthModal: (state) => {
      state.isAuthModalOpen = false;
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
  openShopLocationModal,
  closeShopLocationModal,
} = authSlice.actions;
export default authSlice.reducer;
