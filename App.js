import "react-native-gesture-handler";
import React, { useState, useEffect } from "react";
import { View, ActivityIndicator, Text, StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import * as Font from "expo-font";

// ── Context (own file — no require cycle) ─────────────────────────────────────
import { AppContext } from "./src/context/AppContext";

// ── Screens ───────────────────────────────────────────────────────────────────
import AuthScreen from "./src/screens/AuthScreen";
import HomeScreen from "./src/screens/HomeScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import CoursesScreen from "./src/screens/CoursesScreen";
import CourseDetailsScreen from "./src/screens/CourseDetailsScreen";
import EditProfileScreen from "./src/screens/EditProfileScreen";
import GPACalculatorScreen from "./src/screens/GPACalculatorScreen";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ── Bottom Tab Navigator ──────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const icons = { Home: "home", Courses: "book", Settings: "settings" };
          return (
            <Ionicons name={icons[route.name]} size={size} color={color} />
          );
        },
        tabBarActiveTintColor: "#4A90E2",
        tabBarInactiveTintColor: "gray",
        tabBarLabelStyle: { fontFamily: "Poppins_600SemiBold", fontSize: 11 },
        tabBarStyle: { paddingBottom: 5, height: 60 },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Courses" component={CoursesScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // 1. Load custom Poppins fonts
  useEffect(() => {
    Font.loadAsync({
      Poppins_400Regular: require("./assets/fonts/Poppins-Regular.ttf"),
      Poppins_600SemiBold: require("./assets/fonts/Poppins-SemiBold.ttf"),
      Poppins_700Bold: require("./assets/fonts/Poppins-Bold.ttf"),
    })
      .then(() => setFontsLoaded(true))
      .catch(() => setFontsLoaded(true)); // graceful fallback — app still runs
  }, []);

  // 2. Restore theme + session
  useEffect(() => {
    const initApp = async () => {
      try {
        // Promise.all for concurrent async reads
        const [savedTheme, savedSession] = await Promise.all([
          AsyncStorage.getItem("theme"),
          AsyncStorage.getItem("userSession"),
        ]);

        if (savedTheme) setIsDarkMode(savedTheme === "dark");

        if (savedSession) {
          const sessionUser = JSON.parse(savedSession);
          // Re-validate session against stored record
          const freshRecord = await AsyncStorage.getItem(
            `user_${sessionUser.email}`,
          );
          if (freshRecord) {
            setUser(JSON.parse(freshRecord));
          } else {
            await AsyncStorage.removeItem("userSession");
          }
        }
      } catch (error) {
        console.error("Initialization error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    initApp();
  }, []);

  // 3. Persist theme whenever it changes
  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem("theme", isDarkMode ? "dark" : "light").catch((e) =>
      console.error("Theme save error:", e),
    );
  }, [isDarkMode]);

  // 4. Keep session in sync with user object
  useEffect(() => {
    if (isLoading || user === null) return;
    AsyncStorage.setItem("userSession", JSON.stringify(user)).catch((e) =>
      console.error("Session sync error:", e),
    );
  }, [user]);

  // ── Loading splash ─────────────────────────────────────────────────────────
  if (isLoading || !fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: isDarkMode ? "#121212" : "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={{ marginTop: 12, color: "#4A90E2", fontSize: 14 }}>
          Student Portal Loading...
        </Text>
      </View>
    );
  }

  const headerStyleFor = (dark) => ({
    headerShown: true,
    headerStyle: { backgroundColor: dark ? "#1e1e1e" : "#fff" },
    headerTintColor: dark ? "#fff" : "#000",
    headerTitleStyle: { fontFamily: "Poppins_600SemiBold", fontSize: 16 },
  });

  return (
    <AppContext.Provider value={{ isDarkMode, setIsDarkMode, user, setUser }}>
      <NavigationContainer>
        <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user === null ? (
            <Stack.Screen name="Auth" component={AuthScreen} />
          ) : (
            <>
              <Stack.Screen name="MainTabs" component={MainTabs} />
              <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{
                  ...headerStyleFor(isDarkMode),
                  title: "Edit Profile",
                }}
              />
              <Stack.Screen
                name="CourseDetails"
                component={CourseDetailsScreen}
                options={{
                  ...headerStyleFor(isDarkMode),
                  title: "Course Details",
                }}
              />
              <Stack.Screen
                name="GPACalculator"
                component={GPACalculatorScreen}
                options={{
                  ...headerStyleFor(isDarkMode),
                  title: "GPA Calculator",
                }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AppContext.Provider>
  );
}
