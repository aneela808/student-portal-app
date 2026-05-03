import { StyleSheet } from "react-native";

export const COLORS = {
  primary: "#4A90E2",
  secondary: "#50E3C2",
  darkBg: "#121212",
  lightBg: "#F8F9FA",
  white: "#FFFFFF",
  black: "#000000",
  gray: "#A9A9A9",
};

export const globalStyles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
    fontFamily: "System",
  },
  card: {
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 12,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
});
