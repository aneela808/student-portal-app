import React, { useContext, useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  StatusBar,
  TextInput,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { globalStyles, COLORS } from "../styles/globalStyles";
import { AppContext } from "../context/AppContext";

// ── Grade rows config ─────────────────────────────────────────────────────────
const GRADE_ITEMS = [
  { key: "midterm", label: "Midterm", maxMarks: 30 },
  { key: "final", label: "Final Exam", maxMarks: 50 },
  { key: "assignments", label: "Assignments", maxMarks: 20 },
];

export default function CourseDetailsScreen({ route, navigation }) {
  const { isDarkMode } = useContext(AppContext);

  const {
    courseName = "Mobile Application Development",
    code = "CS-412",
    instructor = "Dr. Ali Khan",
    creditHours = "3",
    room = "CS Lab 04",
    time = "Mon & Wed, 10:00 AM",
    description = "This course focuses on designing and building dynamic mobile applications using modern frameworks like React Native.",
  } = route.params || {};

  // ── Local state ───────────────────────────────────────────────────────────
  const [notes, setNotes] = useState("");
  const [grades, setGrades] = useState({
    midterm: "",
    final: "",
    assignments: "",
  });
  const [activeTab, setActiveTab] = useState("info"); // "info" | "grades" | "notes"
  const [isSavingNote, setIsSavingNote] = useState(false);

  const storageKey = `course_data_${code}`;

  // ── Load saved notes + grades ─────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          setNotes(parsed.notes || "");
          setGrades(
            parsed.grades || { midterm: "", final: "", assignments: "" },
          );
        }
      } catch (_) {}
    })();
  }, []);

  // ── Save notes + grades ───────────────────────────────────────────────────
  const saveData = async () => {
    setIsSavingNote(true);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify({ notes, grades }));
      Alert.alert("Saved ✅", "Notes and grades saved successfully.");
    } catch (_) {
      Alert.alert("Error", "Could not save. Please try again.");
    } finally {
      setIsSavingNote(false);
    }
  };

  // ── Email instructor ──────────────────────────────────────────────────────
  const emailInstructor = () => {
    const email =
      instructor.toLowerCase().replace(/\s/g, ".") + "@university.edu";
    Linking.openURL(
      `mailto:${email}?subject=Regarding ${code} - ${courseName}`,
    ).catch(() => Alert.alert("Error", "Could not open email client."));
  };

  // ── GPA from grades ───────────────────────────────────────────────────────
  const totalObtained = GRADE_ITEMS.reduce(
    (sum, g) => sum + (parseFloat(grades[g.key]) || 0),
    0,
  );
  const totalMax = GRADE_ITEMS.reduce((sum, g) => sum + g.maxMarks, 0);
  const percentage =
    totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : 0;
  const gradeLabel =
    percentage >= 80
      ? "A"
      : percentage >= 70
        ? "B+"
        : percentage >= 60
          ? "B"
          : percentage >= 50
            ? "C"
            : "F";
  const gradeColor =
    percentage >= 70 ? "#22C55E" : percentage >= 50 ? "#FF9800" : "#EF4444";

  // ── Instructor initials (safe) ────────────────────────────────────────────
  const parts = instructor.split(" ").filter(Boolean);
  const initials = parts.length >= 2 ? parts[1][0] : parts[0][0];

  // ── Animation ─────────────────────────────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ── Theme ─────────────────────────────────────────────────────────────────
  const bgStyle = isDarkMode ? COLORS.darkBg : COLORS.lightBg;
  const cardStyle = { backgroundColor: isDarkMode ? "#1E1E2E" : "#fff" };
  const primaryText = { color: isDarkMode ? "#F0F0F0" : "#1A1A2E" };
  const subText = { color: isDarkMode ? "#aaa" : COLORS.gray };
  const inputBg = isDarkMode ? "#252538" : "#F7F9FC";
  const borderColor = isDarkMode ? "#333350" : "#E0E7F0";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: bgStyle }}
      behavior={Platform.select({ ios: "padding", android: "height" })}
      keyboardVerticalOffset={Platform.select({ ios: 90, android: 0 })}
    >
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 20 }}>
          {/* ── Back ──────────────────────────────────────────────────── */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
            <Text style={styles.backBtnText}>All Courses</Text>
          </TouchableOpacity>

          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* ── Header Card ───────────────────────────────────────────── */}
            <View style={[styles.mainCard, cardStyle]}>
              <View style={styles.iconContainer}>
                <Ionicons name="book" size={38} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.courseCode}>{code}</Text>
                <Text style={[styles.courseTitle, primaryText]}>
                  {courseName}
                </Text>
              </View>
            </View>

            {/* ── Pills ─────────────────────────────────────────────────── */}
            <View style={styles.pillsRow}>
              <Pill
                icon="calendar-clear-outline"
                label={time}
                color={COLORS.primary}
              />
              <Pill
                icon="time-outline"
                label={`${creditHours} Credit Hrs`}
                color={COLORS.secondary}
              />
            </View>

            {/* ── Tab Switcher ──────────────────────────────────────────── */}
            <View style={[styles.tabBar, cardStyle]}>
              {["info", "grades", "notes"].map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tabBtn,
                    activeTab === tab && {
                      borderBottomColor: COLORS.primary,
                      borderBottomWidth: 2,
                    },
                  ]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      activeTab === tab
                        ? { color: COLORS.primary, fontWeight: "700" }
                        : subText,
                    ]}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── INFO TAB ──────────────────────────────────────────────── */}
            {activeTab === "info" && (
              <View style={[globalStyles.card, cardStyle, { marginTop: 0 }]}>
                <InfoRow
                  icon="school"
                  label="Instructor"
                  value={instructor}
                  dynamicText={primaryText}
                />
                <View style={styles.divider} />
                <InfoRow
                  icon="location"
                  label="Room"
                  value={room}
                  dynamicText={primaryText}
                />
                <View style={styles.divider} />
                <Text style={[styles.label, subText]}>Course Synopsis</Text>
                <Text style={[styles.synopsisText, primaryText]}>
                  {description}
                </Text>
              </View>
            )}

            {/* ── GRADES TAB ────────────────────────────────────────────── */}
            {activeTab === "grades" && (
              <View style={[globalStyles.card, cardStyle, { marginTop: 0 }]}>
                <Text style={[styles.sectionSubtitle, subText]}>
                  GRADE TRACKER
                </Text>

                {GRADE_ITEMS.map((g) => (
                  <View key={g.key} style={styles.gradeRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.gradeLabel, primaryText]}>
                        {g.label}
                      </Text>
                      <Text style={[styles.gradeMax, subText]}>
                        Out of {g.maxMarks}
                      </Text>
                    </View>
                    <TextInput
                      style={[
                        styles.gradeInput,
                        {
                          backgroundColor: inputBg,
                          borderColor,
                          color: primaryText.color,
                        },
                      ]}
                      placeholder="0"
                      placeholderTextColor={isDarkMode ? "#555" : "#ccc"}
                      keyboardType="decimal-pad"
                      value={grades[g.key]}
                      onChangeText={(v) =>
                        setGrades((prev) => ({ ...prev, [g.key]: v }))
                      }
                    />
                    <Text style={[styles.gradeMax, subText, { marginLeft: 6 }]}>
                      / {g.maxMarks}
                    </Text>
                  </View>
                ))}

                {/* Summary */}
                <View
                  style={[
                    styles.gradeSummary,
                    {
                      backgroundColor: gradeColor + "15",
                      borderColor: gradeColor,
                    },
                  ]}
                >
                  <View>
                    <Text style={[styles.pctText, { color: gradeColor }]}>
                      {percentage}%
                    </Text>
                    <Text style={[styles.gradeMax, subText]}>
                      Total ({totalObtained}/{totalMax})
                    </Text>
                  </View>
                  <View
                    style={[styles.gradePill, { backgroundColor: gradeColor }]}
                  >
                    <Text
                      style={{ color: "#fff", fontWeight: "800", fontSize: 22 }}
                    >
                      {gradeLabel}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: COLORS.primary }]}
                  onPress={saveData}
                  disabled={isSavingNote}
                >
                  <Ionicons name="save-outline" size={18} color="#fff" />
                  <Text style={styles.saveBtnText}>
                    {isSavingNote ? "Saving…" : "Save Grades"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ── NOTES TAB ─────────────────────────────────────────────── */}
            {activeTab === "notes" && (
              <View style={[globalStyles.card, cardStyle, { marginTop: 0 }]}>
                <Text style={[styles.sectionSubtitle, subText]}>
                  COURSE NOTES
                </Text>
                <TextInput
                  style={[
                    styles.notesInput,
                    {
                      backgroundColor: inputBg,
                      borderColor,
                      color: primaryText.color,
                    },
                  ]}
                  placeholder="Write your notes here…"
                  placeholderTextColor={isDarkMode ? "#555" : "#bbb"}
                  multiline
                  textAlignVertical="top"
                  value={notes}
                  onChangeText={setNotes}
                />
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: COLORS.primary }]}
                  onPress={saveData}
                  disabled={isSavingNote}
                >
                  <Ionicons name="save-outline" size={18} color="#fff" />
                  <Text style={styles.saveBtnText}>
                    {isSavingNote ? "Saving…" : "Save Notes"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ── Instructor Card ───────────────────────────────────────── */}
            <View style={[globalStyles.card, cardStyle, styles.instructorCard]}>
              <View style={styles.avatarPlaceholder}>
                <Text
                  style={{
                    fontWeight: "bold",
                    color: COLORS.primary,
                    fontSize: 16,
                  }}
                >
                  {initials}
                </Text>
              </View>
              <View style={{ flex: 1, paddingHorizontal: 14 }}>
                <Text style={[styles.instName, primaryText]}>{instructor}</Text>
                <Text style={subText}>Faculty of Computer Science</Text>
              </View>
              {/* Functional email button */}
              <TouchableOpacity
                style={styles.mailBtn}
                onPress={emailInstructor}
                activeOpacity={0.8}
              >
                <Ionicons name="mail" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const Pill = ({ icon, label, color }) => (
  <View style={[styles.pill, { backgroundColor: color + "15" }]}>
    <Ionicons name={icon} size={14} color={color} />
    <Text style={[styles.pillText, { color }]}>{label}</Text>
  </View>
);

const InfoRow = ({ icon, label, value, dynamicText }) => (
  <View style={styles.infoRow}>
    <Ionicons
      name={icon}
      size={20}
      color={COLORS.primary}
      style={{ marginRight: 14, marginTop: 2 }}
    />
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, dynamicText]}>{value}</Text>
    </View>
  </View>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  backBtn: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  backBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: "600" },

  mainCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: COLORS.primary + "12",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  courseCode: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  courseTitle: { fontSize: 20, fontWeight: "800", marginTop: 4 },

  pillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  pillText: { fontSize: 13, fontWeight: "600", marginLeft: 6 },

  tabBar: {
    flexDirection: "row",
    borderRadius: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    overflow: "hidden",
  },
  tabBtn: { flex: 1, paddingVertical: 13, alignItems: "center" },
  tabLabel: { fontSize: 13 },

  infoRow: { flexDirection: "row", paddingVertical: 6 },
  label: {
    fontSize: 11,
    color: COLORS.gray,
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: { fontSize: 15, fontWeight: "600" },
  synopsisText: { fontSize: 14, lineHeight: 22, marginTop: 8 },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 10 },

  sectionSubtitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  gradeRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  gradeLabel: { fontSize: 14, fontWeight: "600" },
  gradeMax: { fontSize: 11, marginTop: 2 },
  gradeInput: {
    width: 64,
    textAlign: "center",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
    fontSize: 15,
    fontWeight: "600",
  },
  gradeSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
    marginVertical: 14,
  },
  pctText: { fontSize: 26, fontWeight: "800" },
  gradePill: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },

  notesInput: {
    minHeight: 200,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 14,
  },

  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  instructorCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    padding: 16,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary + "15",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  instName: { fontSize: 15, fontWeight: "700" },
  mailBtn: {
    backgroundColor: COLORS.primary,
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
});
