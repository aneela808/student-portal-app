import React, { useContext, useState } from "react";
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { COLORS } from "../styles/globalStyles";

const APP_VERSION = "1.0.0";

export default function SettingsScreen({ navigation }) {
  const { isDarkMode, setIsDarkMode, setUser, user } = useContext(AppContext);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [fontSize, setFontSize] = useState("medium"); // "small" | "medium" | "large"
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // ── Theme ─────────────────────────────────────────────────────────────────
  const bgStyle = isDarkMode ? "#121212" : "#F8F9FA";
  const textPrimary = { color: isDarkMode ? "#FFFFFF" : "#1A1A2E" };
  const textSecondary = { color: isDarkMode ? "#AAAAAA" : "#6B7280" };
  const cardStyle = { backgroundColor: isDarkMode ? "#1E1E2E" : "#FFFFFF" };
  const dividerStyle = { backgroundColor: isDarkMode ? "#2E2E42" : "#EEEEEE" };

  // ── Logout (with confirmation and error handling) ────────────────────────
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          setIsLoggingOut(true);
          try {
            // Remove userSession from AsyncStorage
            await AsyncStorage.removeItem("userSession");

            // Clear user from context (triggers navigation to Auth)
            setUser(null);

            // Success feedback
            Alert.alert("Success", "You have been logged out successfully.");
          } catch (error) {
            Alert.alert("Error", "Failed to logout. Please try again.", [
              { text: "OK", style: "default" },
            ]);
            console.error("Logout error:", error);
          } finally {
            setIsLoggingOut(false);
          }
        },
      },
    ]);
  };

  // ── Reset (with double confirmation and error handling) ──────────────────
  const handleReset = () => {
    Alert.alert(
      "Reset All Data",
      "This will permanently delete your profile, courses, GPA history, and all saved data. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Reset",
          style: "destructive",
          onPress: () => {
            // Second confirmation alert
            Alert.alert(
              "Are you absolutely sure?",
              "All data will be wiped. This action cannot be undone!",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Wipe Everything",
                  style: "destructive",
                  onPress: async () => {
                    setIsResetting(true);
                    try {
                      // Clear all AsyncStorage data
                      await AsyncStorage.clear();

                      // Reset app state
                      setIsDarkMode(false);
                      setFontSize("medium");

                      // Clear user from context (triggers navigation to Auth)
                      setUser(null);

                      // Success feedback
                      Alert.alert(
                        "Success",
                        "All data has been reset. The app will now restart.",
                      );
                    } catch (error) {
                      Alert.alert(
                        "Error",
                        "Could not reset data. Please try again.",
                        [{ text: "OK", style: "default" }],
                      );
                      console.error("Reset error:", error);
                    } finally {
                      setIsResetting(false);
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  // ── Change password (navigate to EditProfile) ───────────────────────────
  const handleChangePassword = () => {
    navigation.navigate("EditProfile");
    // In a full implementation, you'd deep-link to the password field
  };

  // ── Font size cycle with persistence ───────────────────────────────────
  const cycleFontSize = async () => {
    try {
      const options = ["small", "medium", "large"];
      const currentIndex = options.indexOf(fontSize);
      const nextIndex = (currentIndex + 1) % options.length;
      const next = options[nextIndex];

      // Update local state
      setFontSize(next);

      // Persist to AsyncStorage
      await AsyncStorage.setItem("fontSize", next);

      console.log("Font size changed to:", next);
    } catch (error) {
      Alert.alert("Error", "Could not save font size preference.", [
        { text: "OK", style: "default" },
      ]);
      console.error("Font size save error:", error);
    }
  };

  // ── Dark mode toggle with error handling ───────────────────────────────
  const handleDarkModeToggle = async (val) => {
    try {
      // Update context first for immediate UI response
      setIsDarkMode(val);

      // Persist to AsyncStorage
      await AsyncStorage.setItem("theme", val ? "dark" : "light");

      console.log("Theme changed to:", val ? "dark" : "light");
    } catch (error) {
      // Revert on error
      setIsDarkMode(!val);

      Alert.alert(
        "Error",
        "Could not save theme preference. Please try again.",
        [{ text: "OK", style: "default" }],
      );
      console.error("Theme save error:", error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bgStyle }]}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <View
        style={[
          styles.header,
          { borderBottomColor: isDarkMode ? "#2E2E42" : "rgba(0,0,0,0.05)" },
        ]}
      >
        <Text style={[styles.headerTitle, textPrimary]}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── User summary ────────────────────────────────────────────────── */}
        <View style={[styles.userCard, cardStyle]}>
          <View
            style={[
              styles.userAvatar,
              { backgroundColor: COLORS.primary + "20" },
            ]}
          >
            <Text style={[styles.userInitial, { color: COLORS.primary }]}>
              {user?.name ? user.name[0].toUpperCase() : "?"}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.userName, textPrimary]}>
              {user?.name || "Student"}
            </Text>
            <Text style={[styles.userEmail, textSecondary]}>
              {user?.email || "—"}
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate("EditProfile")}>
            <Ionicons name="pencil-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* ── Appearance ──────────────────────────────────────────────────── */}
        <SectionLabel label="Appearance" color={textSecondary.color} />

        <SettingCard
          icon={isDarkMode ? "moon" : "sunny"}
          iconColor={COLORS.primary}
          title="Dark Mode"
          subtitle={isDarkMode ? "Currently dark" : "Currently light"}
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          rightElement={
            <Switch
              value={isDarkMode}
              onValueChange={handleDarkModeToggle}
              trackColor={{ false: "#ccc", true: COLORS.primary + "60" }}
              thumbColor={isDarkMode ? COLORS.primary : "#f4f3f4"}
              disabled={isLoggingOut || isResetting}
            />
          }
        />

        <SettingCard
          icon="text-outline"
          iconColor="#9C27B0"
          title="Font Size"
          subtitle={`Currently: ${fontSize.charAt(0).toUpperCase() + fontSize.slice(1)}`}
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          onPress={cycleFontSize}
          rightElement={
            <View style={[styles.fontBadge, { backgroundColor: "#9C27B020" }]}>
              <Text
                style={{ color: "#9C27B0", fontWeight: "700", fontSize: 12 }}
              >
                {fontSize === "small"
                  ? "Aa"
                  : fontSize === "medium"
                    ? "AA"
                    : "A+"}
              </Text>
            </View>
          }
        />

        <View style={[styles.divider, dividerStyle]} />

        {/* ── Notifications ───────────────────────────────────────────────── */}
        <SectionLabel label="Notifications" color={textSecondary.color} />

        <SettingCard
          icon="notifications-outline"
          iconColor="#4A90E2"
          title="Push Notifications"
          subtitle="Deadlines, class reminders"
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          rightElement={
            <Switch
              value={notifEnabled}
              onValueChange={setNotifEnabled}
              trackColor={{ false: "#ccc", true: "#4A90E260" }}
              thumbColor={notifEnabled ? "#4A90E2" : "#f4f3f4"}
              disabled={isLoggingOut || isResetting}
            />
          }
        />

        <View style={[styles.divider, dividerStyle]} />

        {/* ── Account ─────────────────────────────────────────────────────── */}
        <SectionLabel label="Account" color={textSecondary.color} />

        <SettingCard
          icon="lock-closed-outline"
          iconColor="#22C55E"
          title="Change Password"
          subtitle="Update your login password"
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          onPress={handleChangePassword}
          rightElement={
            <Ionicons name="chevron-forward" size={18} color="#ccc" />
          }
        />

        <SettingCard
          icon="shield-checkmark-outline"
          iconColor="#9C27B0"
          title="Privacy & Security"
          subtitle="Manage account protection"
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          onPress={() =>
            Alert.alert(
              "Coming Soon",
              "Privacy settings will be available in the next update.",
              [{ text: "OK", style: "default" }],
            )
          }
          rightElement={
            <Ionicons name="chevron-forward" size={18} color="#ccc" />
          }
        />

        <View style={[styles.divider, dividerStyle]} />

        {/* ── Support ─────────────────────────────────────────────────────── */}
        <SectionLabel label="Support" color={textSecondary.color} />

        <SettingCard
          icon="headset-outline"
          iconColor="#FF9800"
          title="Help & Support"
          subtitle="Get help when needed"
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          onPress={() =>
            Alert.alert("Support", "Email us at: support@studentapp.com", [
              { text: "OK", style: "default" },
            ])
          }
          rightElement={
            <Ionicons name="chevron-forward" size={18} color="#ccc" />
          }
        />

     

        {/* ── Danger Zone ─────────────────────────────────────────────────── */}
        <SectionLabel label="Danger Zone" color="#EF4444" />

        <View style={[styles.dangerCard, cardStyle]}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <View
              style={[styles.iconContainer, { backgroundColor: "#FF444420" }]}
            >
              <Ionicons name="warning-outline" size={22} color="#FF4444" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.dangerTitle, textPrimary]}>
                Reset All Data
              </Text>
              <Text style={[styles.dangerSub, textSecondary]}>
                Permanently wipes everything
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.dangerBtn, { opacity: isResetting ? 0.6 : 1 }]}
            onPress={handleReset}
            activeOpacity={0.8}
            disabled={isResetting}
          >
            <Ionicons name="trash-outline" size={16} color="#fff" />
            <Text style={styles.dangerBtnText}>
              {isResetting ? "Resetting..." : "Reset All Data"}
            </Text>
          </TouchableOpacity>
        </View>

        <SettingCard
          icon="log-out-outline"
          iconColor="#EF4444"
          title="Logout"
          subtitle="Sign out of your account"
          cardStyle={cardStyle}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          onPress={handleLogout}
          rightElement={
            <Ionicons
              name={isLoggingOut ? "hourglass" : "chevron-forward"}
              size={18}
              color="#EF4444"
            />
          }
        />
      </ScrollView>
    </View>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
const SectionLabel = ({ label, color }) => (
  <Text style={[styles.sectionLabel, { color }]}>{label.toUpperCase()}</Text>
);

const SettingCard = ({
  icon,
  iconColor,
  title,
  subtitle,
  rightElement,
  onPress,
  cardStyle,
  textPrimary,
  textSecondary,
}) => (
  <TouchableOpacity
    style={[styles.settingCard, cardStyle]}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.iconContainer, { backgroundColor: iconColor + "18" }]}>
      <Ionicons name={icon} size={21} color={iconColor} />
    </View>
    <View style={styles.textContainer}>
      <Text style={[styles.titleText, textPrimary]}>{title}</Text>
      <Text style={[styles.subtitleText, textSecondary]}>{subtitle}</Text>
    </View>
    {rightElement}
  </TouchableOpacity>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 22, fontWeight: "800" },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },

  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  userInitial: { fontSize: 22, fontWeight: "800" },
  userName: { fontSize: 16, fontWeight: "700" },
  userEmail: { fontSize: 13, marginTop: 2 },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 4,
  },
  divider: { height: 1, marginVertical: 16 },

  settingCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },
  textContainer: { flex: 1, paddingHorizontal: 14 },
  titleText: { fontSize: 15, fontWeight: "600" },
  subtitleText: { fontSize: 12, marginTop: 2 },

  fontBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },

  aboutCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  aboutTitle: { fontSize: 15, fontWeight: "600" },
  aboutSub: { fontSize: 12, marginTop: 2 },

  dangerCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  dangerTitle: { fontSize: 15, fontWeight: "600" },
  dangerSub: { fontSize: 12, marginTop: 2 },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FF4444",
    paddingVertical: 13,
    borderRadius: 12,
  },
  dangerBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
