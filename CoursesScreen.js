import React, { useContext, useState, useEffect } from "react";
import {
  FlatList,
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  TextInput,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { globalStyles, COLORS } from "../styles/globalStyles";

// ── 7 courses as required ─────────────────────────────────────────────────────
const DEFAULT_COURSES = [
  {
    id: "1",
    name: "Mobile App Dev",
    code: "CS-412",
    time: "09:00 AM",
    instructor: "Dr. Ali Khan",
    creditHours: "3",
    room: "Lab 04",
    description: "Build cross-platform apps using React Native and Expo.",
    enrolled: true,
  },
  {
    id: "2",
    name: "Software Engineering",
    code: "CS-301",
    time: "11:00 AM",
    instructor: "Prof. Sarah Ahmed",
    creditHours: "4",
    room: "Room 102",
    description: "SDLC, Agile methodologies, and software architecture.",
    enrolled: true,
  },
  {
    id: "3",
    name: "Web Development",
    code: "CS-205",
    time: "01:00 PM",
    instructor: "Engr. Usman",
    creditHours: "3",
    room: "Lab 01",
    description: "Mastering HTML, CSS, JavaScript, and PHP backend.",
    enrolled: true,
  },
  {
    id: "4",
    name: "Linear Algebra",
    code: "MT-101",
    time: "03:00 PM",
    instructor: "Dr. Hassan",
    creditHours: "3",
    room: "Room 305",
    description: "Vector spaces, matrices, and linear independence.",
    enrolled: true,
  },
  {
    id: "5",
    name: "Automata Theory",
    code: "CS-310",
    time: "04:30 PM",
    instructor: "Prof. Ijaz",
    creditHours: "3",
    room: "Room 202",
    description: "DFA, NFA, and formal language computation.",
    enrolled: false,
  },
  {
    id: "6",
    name: "Database Systems",
    code: "CS-220",
    time: "08:00 AM",
    instructor: "Dr. Fatima Malik",
    creditHours: "3",
    room: "Lab 03",
    description:
      "Relational models, SQL, normalization, and query optimization.",
    enrolled: false,
  },
  {
    id: "7",
    name: "Operating Systems",
    code: "CS-330",
    time: "02:00 PM",
    instructor: "Prof. Kamran",
    creditHours: "3",
    room: "Room 401",
    description: "Process management, memory, scheduling, and file systems.",
    enrolled: false,
  },
];

const SORT_OPTIONS = ["Default", "Time", "Credits", "Name"];

export default function CoursesScreen({ navigation }) {
  const { isDarkMode } = useContext(AppContext);
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Default");
  const [filterEnrolled, setFilterEnrolled] = useState(false);

  // ── Load from AsyncStorage (async/await) ─────────────────────────────────
  useEffect(() => {
    const loadCourses = async () => {
      try {
        const saved = await AsyncStorage.getItem("courses");
        if (saved) setCourses(JSON.parse(saved));
      } catch (_) {}
    };
    loadCourses();
  }, []);

  // ── Toggle enroll — saves via Promise chaining ────────────────────────────
  const toggleEnroll = (id) => {
    const updated = courses.map((c) =>
      c.id === id ? { ...c, enrolled: !c.enrolled } : c,
    );
    setCourses(updated);
    AsyncStorage.setItem("courses", JSON.stringify(updated))
      .then(() => console.log("Courses saved"))
      .catch((e) => console.error("Save error:", e));
  };

  // ── Filtered + sorted list ────────────────────────────────────────────────
  const filtered = courses
    .filter((c) => {
      const q = search.toLowerCase();
      return (
        (c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q)) &&
        (filterEnrolled ? c.enrolled : true)
      );
    })
    .sort((a, b) => {
      if (sortBy === "Time") return a.time.localeCompare(b.time);
      if (sortBy === "Credits")
        return parseInt(b.creditHours) - parseInt(a.creditHours);
      if (sortBy === "Name") return a.name.localeCompare(b.name);
      return 0;
    });

  const totalCredits = courses
    .filter((c) => c.enrolled)
    .reduce((s, c) => s + parseInt(c.creditHours), 0);

  // ── Theme ─────────────────────────────────────────────────────────────────
  const bg = { backgroundColor: isDarkMode ? COLORS.darkBg : COLORS.lightBg };
  const cardStyle = { backgroundColor: isDarkMode ? "#1E1E2E" : "#fff" };
  const textColor = { color: isDarkMode ? "#fff" : "#1A1A2E" };
  const subColor = isDarkMode ? "#aaa" : "#6B7280";
  const inputBg = isDarkMode ? "#1E1E2E" : "#fff";
  const borderColor = isDarkMode ? "#2E2E42" : "#E5EAF0";

  return (
    <><ImageBackground
      source={require("../../assets/pic1.jpeg")}
      style={styles.bg}
    ></ImageBackground><View style={[globalStyles.container, bg, { flex: 1 }]}>
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, textColor]}>My Courses</Text>
          <View
            style={[
              styles.creditBadge,
              { backgroundColor: COLORS.primary + "15" },
            ]}
          >
            <Ionicons name="school-outline" size={13} color={COLORS.primary} />
            <Text style={[styles.creditText, { color: COLORS.primary }]}>
              {totalCredits} credits
            </Text>
          </View>
        </View>

        {/* ── Search Bar ──────────────────────────────────────────────────── */}
        <View
          style={[styles.searchBar, { backgroundColor: inputBg, borderColor }]}
        >
          <Ionicons name="search-outline" size={17} color={subColor} />
          <TextInput
            style={[styles.searchInput, textColor]}
            placeholder="Search by name or code…"
            placeholderTextColor={subColor}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={17} color={subColor} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── Filter chips ────────────────────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
          contentContainerStyle={{ alignItems: "center", gap: 8 }}
        >
          <TouchableOpacity
            style={[
              styles.chip,
              filterEnrolled && { backgroundColor: COLORS.primary },
              { borderColor: COLORS.primary },
            ]}
            onPress={() => setFilterEnrolled((p) => !p)}
          >
            <Text
              style={[
                styles.chipText,
                filterEnrolled ? { color: "#fff" } : { color: COLORS.primary },
              ]}
            >
              Enrolled only
            </Text>
          </TouchableOpacity>
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.chip,
                sortBy === opt && {
                  backgroundColor: isDarkMode ? "#333350" : "#EEF2FF",
                },
                { borderColor },
              ]}
              onPress={() => setSortBy(opt)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: sortBy === opt ? COLORS.primary : subColor },
                ]}
              >
                {opt === "Default" ? "Sort: Default" : `↕ ${opt}`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Course list ─────────────────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={46} color={subColor} />
            <Text style={[styles.emptyText, { color: subColor }]}>
              No courses found
            </Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 30 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.courseCard,
                  cardStyle,
                  { borderLeftColor: item.enrolled ? COLORS.primary : "#ccc" },
                ]}
                activeOpacity={0.75}
                onPress={() => navigation.navigate("CourseDetails", {
                  courseName: item.name,
                  code: item.code,
                  instructor: item.instructor,
                  creditHours: item.creditHours,
                  room: item.room,
                  time: item.time,
                  description: item.description,
                })}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.courseCode}>{item.code}</Text>
                    <Text style={[styles.courseName, textColor]}>
                      {item.name}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.enrollBtn,
                      {
                        backgroundColor: item.enrolled
                          ? "#22C55E15"
                          : "#EF444415",
                        borderColor: item.enrolled ? "#22C55E" : "#EF4444",
                      },
                    ]}
                    onPress={() => toggleEnroll(item.id)}
                  >
                    <Text
                      style={{
                        color: item.enrolled ? "#22C55E" : "#EF4444",
                        fontSize: 10,
                        fontFamily: "Poppins_600SemiBold",
                      }}
                    >
                      {item.enrolled ? "Enrolled" : "Dropped"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.cardFooter}>
                  <FooterItem icon="time-outline" label={item.time} />
                  <FooterItem icon="location-outline" label={item.room} />
                  <FooterItem
                    icon="school-outline"
                    label={`${item.creditHours} cr`} />
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={COLORS.primary}
                    style={{ marginLeft: "auto" }} />
                </View>
              </TouchableOpacity>
            )} />
        )}
      </View></>
  );
}

const FooterItem = ({ icon, label }) => (
  <View
    style={{
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      marginRight: 12,
    }}
  >
    <Ionicons name={icon} size={12} color={COLORS.gray} />
    <Text
      style={{
        fontSize: 11,
        color: COLORS.gray,
        fontFamily: "Poppins_400Regular",
      }}
    >
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  screenTitle: { fontSize: 22, fontFamily: "Poppins_700Bold" },
  creditBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  creditText: { fontSize: 12, fontFamily: "Poppins_600SemiBold" },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1.5,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },
  searchInput: { flex: 1, fontSize: 13, fontFamily: "Poppins_400Regular" },

  filterRow: { marginBottom: 12, flexGrow: 0 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 11, fontFamily: "Poppins_600SemiBold" },

  courseCard: {
    padding: 14,
    marginBottom: 12,
    borderRadius: 14,
    borderLeftWidth: 5,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  courseCode: {
    fontSize: 10,
    fontFamily: "Poppins_700Bold",
    color: COLORS.primary,
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  courseName: { fontSize: 15, fontFamily: "Poppins_700Bold" },
  enrollBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
    borderWidth: 1.5,
    marginLeft: 8,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    paddingTop: 9,
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 60,
  },
  emptyText: { fontSize: 14, fontFamily: "Poppins_400Regular" },
});
