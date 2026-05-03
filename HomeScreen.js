import React, { useContext, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
  Dimensions,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { COLORS } from "../styles/globalStyles";

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function HomeScreen({ navigation }) {
  const { user, isDarkMode } = useContext(AppContext);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ── Theme ────────────────────────────────────────────────────────────────
  const bg = isDarkMode ? "#0D0D1A" : "#F0F4F8";
  const cardBg = isDarkMode ? "#1A1A2E" : "#FFFFFF";
  const txtColor = isDarkMode ? "#F0F0F0" : "#1A1A2E";
  const subtxtColor = isDarkMode ? "#9090A0" : "#6B7280";
  const divColor = isDarkMode ? "#2E2E42" : "#E5EAF0";
  const accent = COLORS.primary || "#4A90E2";
  const headerBg = isDarkMode ? "#12122A" : "#FFFFFF";

  // ── User data ────────────────────────────────────────────────────────────
  const name = user?.name || "Student";
  const department = user?.department || "Not Selected";
  const semester = user?.semester || "N/A";
  const gpa = parseFloat(user?.gpa) || 0;
  const cgpa = parseFloat(user?.cgpa) || 0;
  const courses = user?.courses || "";
  const profilePic = user?.profilePic || null;

  const courseList = courses
    .split("\n")
    .map((c) => c.trim())
    .filter((c) => c.length > 0)
    .slice(0, 4);

  const quickActions = [
    {
      id: "1",
      icon: "calculator-outline",
      label: "GPA Calc",
      screen: "GPACalculator",
      color: "#6C63FF",
    },
    {
      id: "2",
      icon: "document-text-outline",
      label: "Transcript",
      screen: null,
      color: "#FF6584",
    },
    {
      id: "3",
      icon: "person-circle-outline",
      label: "Profile",
      screen: "EditProfile",
      color: "#43C6AC",
    },
    {
      id: "4",
      icon: "settings-outline",
      label: "Settings",
      screen: null,
      color: "#FF9800",
    },
  ];

  const getGpaColor = (value) => {
    if (value >= 3.5) return "#22C55E";
    if (value >= 2.5) return "#FF9800";
    return "#EF4444";
  };

  const getGpaLabel = (value) => {
    if (value >= 3.5) return "Excellent";
    if (value >= 3.0) return "Very Good";
    if (value >= 2.5) return "Good";
    return "Needs Improvement";
  };

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // ── Components ───────────────────────────────────────────────────────────
  const StatCard = ({ icon, label, value, color, bgColor }) => (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: bgColor || cardBg,
          borderLeftColor: color,
          borderLeftWidth: 3,
        },
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={color}
        style={{ marginBottom: 8 }}
      />
      <Text style={[styles.statValue, { color: txtColor }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: subtxtColor }]}>{label}</Text>
    </View>
  );

  const QuickActionBtn = ({ item }) => (
    <TouchableOpacity
      style={[styles.quickActionBtn, { backgroundColor: cardBg }]}
      activeOpacity={0.75}
      onPress={() => item.screen && navigation.navigate(item.screen)}
    >
      <View
        style={[styles.quickActionIcon, { backgroundColor: item.color + "18" }]}
      >
        <Ionicons name={item.icon} size={22} color={item.color} />
      </View>
      <Text
        style={[styles.quickActionLabel, { color: txtColor }]}
        numberOfLines={1}
      >
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  const CourseChip = ({ course, index }) => {
    const chipColors = ["#6C63FF", "#FF6584", "#43C6AC", "#FF9800"];
    const color = chipColors[index % chipColors.length];
    return (
      <View
        style={[
          styles.courseChip,
          { backgroundColor: color + "15", borderColor: color + "40" },
        ]}
      >
        <Ionicons name="book-outline" size={12} color={color} />
        <Text style={[styles.courseChipText, { color }]}>{course}</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar
        barStyle={isDarkMode ? "light-content" : "dark-content"}
        backgroundColor={headerBg}
      />

      {/* ── Top Header Bar ─────────────────────────────────────────────────── */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: headerBg, borderBottomColor: divColor },
        ]}
      >
        <View>
          <Text style={[styles.topBarTitle, { color: txtColor }]}>
            Dashboard
          </Text>
          <Text style={[styles.topBarSub, { color: subtxtColor }]}>
            Student Portal
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: accent + "15" }]}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={20} color={accent} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        >
          {/* ── Welcome Banner ─────────────────────────────────────────────── */}
          <View style={[styles.welcomeBanner, { backgroundColor: accent }]}>
            <View style={styles.welcomeLeft}>
              <Text style={styles.welcomeGreeting}>Good day,</Text>
              <Text style={styles.welcomeName}>{name.split(" ")[0]}! 👋</Text>
              <View style={styles.semesterBadge}>
                <Ionicons name="calendar-outline" size={11} color="#fff" />
                <Text style={styles.semesterBadgeText}>
                  Semester {semester}
                </Text>
              </View>
            </View>

            {/* Avatar */}
            {profilePic ? (
              <Image source={{ uri: profilePic }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
          </View>

          {/* ── Stats Row ──────────────────────────────────────────────────── */}
          <View style={styles.statsRow}>
            <StatCard
              icon="trending-up-outline"
              label="Current GPA"
              value={gpa.toFixed(2)}
              color={getGpaColor(gpa)}
              bgColor={cardBg}
            />
            <StatCard
              icon="star-outline"
              label="CGPA"
              value={cgpa.toFixed(2)}
              color={accent}
              bgColor={cardBg}
            />
            <StatCard
              icon="layers-outline"
              label="Courses"
              value={courseList.length || "0"}
              color="#FF6584"
              bgColor={cardBg}
            />
          </View>

          {/* ── Academic Card ──────────────────────────────────────────────── */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <View
                style={[
                  styles.cardIconBadge,
                  { backgroundColor: accent + "18" },
                ]}
              >
                <Ionicons name="school-outline" size={16} color={accent} />
              </View>
              <Text style={[styles.cardTitle, { color: txtColor }]}>
                Academic Overview
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("EditProfile")}
                style={styles.cardEditBtn}
              >
                <Ionicons name="pencil-outline" size={14} color={subtxtColor} />
              </TouchableOpacity>
            </View>

            <View style={[styles.divider, { backgroundColor: divColor }]} />

            <View style={styles.infoGrid}>
              <View
                style={[
                  styles.infoBox,
                  { backgroundColor: isDarkMode ? "#12122A" : "#F7F9FC" },
                ]}
              >
                <Ionicons name="business-outline" size={16} color={accent} />
                <Text style={[styles.infoBoxLabel, { color: subtxtColor }]}>
                  Department
                </Text>
                <Text style={[styles.infoBoxValue, { color: txtColor }]}>
                  {department}
                </Text>
              </View>
              <View
                style={[
                  styles.infoBox,
                  { backgroundColor: isDarkMode ? "#12122A" : "#F7F9FC" },
                ]}
              >
                <Ionicons name="id-card-outline" size={16} color="#FF6584" />
                <Text style={[styles.infoBoxLabel, { color: subtxtColor }]}>
                  SAP ID
                </Text>
                <Text style={[styles.infoBoxValue, { color: txtColor }]}>
                  {user?.sapId || "Not Set"}
                </Text>
              </View>
            </View>

            {/* GPA Progress */}
            <View style={styles.gpaSection}>
              <View style={styles.gpaLabelRow}>
                <Text style={[styles.progressLabel, { color: subtxtColor }]}>
                  GPA Progress
                </Text>
                <View
                  style={[
                    styles.gpaBadge,
                    { backgroundColor: getGpaColor(gpa) + "20" },
                  ]}
                >
                  <Text
                    style={[styles.gpaBadgeText, { color: getGpaColor(gpa) }]}
                  >
                    {getGpaLabel(gpa)}
                  </Text>
                </View>
              </View>
              <View
                style={[styles.progressTrack, { backgroundColor: divColor }]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${(gpa / 4) * 100}%`,
                      backgroundColor: getGpaColor(gpa),
                    },
                  ]}
                />
              </View>
              <View style={styles.progressFooter}>
                <Text style={[styles.progressText, { color: subtxtColor }]}>
                  {gpa.toFixed(2)} / 4.0
                </Text>
                <Text
                  style={[styles.progressText, { color: getGpaColor(gpa) }]}
                >
                  {Math.round((gpa / 4) * 100)}%
                </Text>
              </View>
            </View>
          </View>

          {/* ── Enrolled Courses ───────────────────────────────────────────── */}
          {courseList.length > 0 && (
            <View style={[styles.card, { backgroundColor: cardBg }]}>
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.cardIconBadge,
                    { backgroundColor: "#43C6AC18" },
                  ]}
                >
                  <Ionicons name="book-outline" size={16} color="#43C6AC" />
                </View>
                <Text style={[styles.cardTitle, { color: txtColor }]}>
                  Enrolled Courses
                </Text>
                <View
                  style={[
                    styles.countBadge,
                    { backgroundColor: accent + "20" },
                  ]}
                >
                  <Text style={[styles.countBadgeText, { color: accent }]}>
                    {courseList.length}
                  </Text>
                </View>
              </View>
              <View style={[styles.divider, { backgroundColor: divColor }]} />
              <View style={styles.coursesContainer}>
                {courseList.map((course, idx) => (
                  <CourseChip key={idx} course={course} index={idx} />
                ))}
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate("Courses")}
                style={[styles.viewAllBtn, { borderColor: divColor }]}
              >
                <Text style={[styles.viewAllText, { color: accent }]}>
                  View all courses
                </Text>
                <Ionicons
                  name="arrow-forward-outline"
                  size={14}
                  color={accent}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* ── Quick Actions ──────────────────────────────────────────────── */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <View
                style={[styles.cardIconBadge, { backgroundColor: "#FF658418" }]}
              >
                <Ionicons name="flash-outline" size={16} color="#FF6584" />
              </View>
              <Text style={[styles.cardTitle, { color: txtColor }]}>
                Quick Actions
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: divColor }]} />
            <View style={styles.quickActionsGrid}>
              {quickActions.map((action) => (
                <QuickActionBtn key={action.id} item={action} />
              ))}
            </View>
          </View>

          {/* ── Study Tip ──────────────────────────────────────────────────── */}
          <View
            style={[
              styles.tipCard,
              { backgroundColor: accent + "12", borderColor: accent + "30" },
            ]}
          >
            <View style={styles.tipHeader}>
              <Ionicons name="bulb" size={18} color={accent} />
              <Text style={[styles.tipTitle, { color: accent }]}>
                Study Tip
              </Text>
            </View>
            <Text style={[styles.tipText, { color: subtxtColor }]}>
              Maintain consistent study habits. Review your notes daily and aim
              to improve your GPA each semester. 🎯
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // ── Top Bar ───────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  topBarTitle: {
    fontSize: 18,
    fontFamily: "Poppins_700Bold",
  },
  topBarSub: {
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
    marginTop: 1,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  notifDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    borderWidth: 1.5,
    borderColor: "#fff",
  },

  scrollContent: {
    padding: 16,
    paddingTop: 14,
  },

  // ── Welcome Banner ────────────────────────────────────────────────────────
  welcomeBanner: {
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  welcomeLeft: { flex: 1 },
  welcomeGreeting: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    fontFamily: "Poppins_400Regular",
  },
  welcomeName: {
    fontSize: 22,
    color: "#fff",
    fontFamily: "Poppins_700Bold",
    marginBottom: 8,
  },
  semesterBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  semesterBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Poppins_500Medium",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitials: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Poppins_700Bold",
  },

  // ── Stats Row ─────────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  statValue: {
    fontSize: 18,
    fontFamily: "Poppins_700Bold",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 9,
    fontFamily: "Poppins_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  // ── Cards ─────────────────────────────────────────────────────────────────
  card: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  cardIconBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
    letterSpacing: 0.2,
  },
  cardEditBtn: {
    padding: 4,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    fontSize: 11,
    fontFamily: "Poppins_600SemiBold",
  },
  divider: {
    height: 1,
    marginBottom: 12,
  },

  // ── Info Grid ─────────────────────────────────────────────────────────────
  infoGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  infoBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    gap: 4,
  },
  infoBoxLabel: {
    fontSize: 9,
    fontFamily: "Poppins_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 4,
  },
  infoBoxValue: {
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
  },

  // ── GPA Section ───────────────────────────────────────────────────────────
  gpaSection: { marginTop: 4 },
  gpaLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 10,
    fontFamily: "Poppins_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  gpaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  gpaBadgeText: {
    fontSize: 10,
    fontFamily: "Poppins_600SemiBold",
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  progressFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  progressText: {
    fontSize: 10,
    fontFamily: "Poppins_400Regular",
  },

  // ── Courses ───────────────────────────────────────────────────────────────
  coursesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  courseChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  courseChipText: {
    fontSize: 11,
    fontFamily: "Poppins_500Medium",
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  viewAllText: {
    fontSize: 12,
    fontFamily: "Poppins_600SemiBold",
  },

  // ── Quick Actions ─────────────────────────────────────────────────────────
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickActionBtn: {
    width: (SCREEN_WIDTH - 60) / 2,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
  },
  quickActionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 11,
    fontFamily: "Poppins_600SemiBold",
    textAlign: "center",
  },

  // ── Tip Card ──────────────────────────────────────────────────────────────
  tipCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 6,
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  tipTitle: {
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
  },
  tipText: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
    lineHeight: 20,
  },
});
