// Placeholder module for future authentication integration
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const useAuth = () => {
  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
  };
};
