import { createContext } from "react";

// Central context — import THIS file in screens instead of App.js
// Usage: import { AppContext } from "../context/AppContext";
export const AppContext = createContext({
  user: null,
  setUser: () => {},
  isDarkMode: false,
  setIsDarkMode: () => {},
});
