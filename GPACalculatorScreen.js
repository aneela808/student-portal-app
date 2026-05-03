import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../styles/globalStyles";
import { AppContext } from "../context/AppContext";

// ── GPA scale ─────────────────────────────────────────────────────────────────
const toGradePoint = (pct) => {
  if (pct >= 90) return { point: 4.0, letter: "A+" };
  if (pct >= 85) return { point: 4.0, letter: "A" };
  if (pct >= 80) return { point: 3.7, letter: "A-" };
  if (pct >= 75) return { point: 3.3, letter: "B+" };
  if (pct >= 70) return { point: 3.0, letter: "B" };
  if (pct >= 65) return { point: 2.7, letter: "B-" };
  if (pct >= 60) return { point: 2.3, letter: "C+" };
  if (pct >= 55) return { point: 2.0, letter: "C" };
  if (pct >= 50) return { point: 1.7, letter: "C-" };
  if (pct >= 45) return { point: 1.3, letter: "D+" };
  if (pct >= 40) return { point: 1.0, letter: "D" };
  return { point: 0.0, letter: "F" };
};

const gradeColor = (letter) => {
  if (letter.startsWith("A")) return "#22C55E";
  if (letter.startsWith("B")) return "#4A90E2";
  if (letter.startsWith("C")) return "#FF9800";
  return "#EF4444";
};

const emptySubject = () => ({
  id: Date.now().toString(),
  name: "",
  marks: "",
  credits: "",
});

export default function GPACalculatorScreen() {
  const { isDarkMode } = useContext(AppContext);

  const [subjects, setSubjects] = useState([emptySubject()]);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [targetGPA, setTargetGPA] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [showTarget, setShowTarget] = useState(false);

  // ── Load history ──────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const h = await AsyncStorage.getItem("gpa_history");
        if (h) setHistory(JSON.parse(h));
      } catch (_) {}
    })();
  }, []);

  // ── Theme ─────────────────────────────────────────────────────────────────
  const bg = isDarkMode ? COLORS.darkBg : COLORS.lightBg;
  const cardBg = isDarkMode ? "#1E1E2E" : "#fff";
  const txtColor = isDarkMode ? "#F0F0F0" : "#1A1A2E";
  const subColor = isDarkMode ? "#aaa" : "#6B7280";
  const inputBg = isDarkMode ? "#252538" : "#F7F9FC";
  const borderColor = isDarkMode ? "#333350" : "#DDE3EC";

  // ── Add / remove row ──────────────────────────────────────────────────────
  const addSubject = () => setSubjects((prev) => [...prev, emptySubject()]);
  const removeSubject = (id) => {
    if (subjects.length === 1) return;
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };
  const updateSubject = (id, field, value) =>
    setSubjects((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );

  // ── Calculate GPA ─────────────────────────────────────────────────────────
  const calculate = async () => {
    const rows = subjects.filter((s) => s.marks !== "" && s.credits !== "");
    if (rows.length === 0) {
      Alert.alert("Missing Data", "Please fill in at least one subject.");
      return;
    }

    let totalWeighted = 0;
    let totalCredits = 0;
    const breakdown = [];

    for (const s of rows) {
      const m = parseFloat(s.marks);
      const c = parseFloat(s.credits);
      if (isNaN(m) || isNaN(c) || c <= 0 || m < 0 || m > 100) {
        Alert.alert(
          "Invalid Input",
          `Check marks/credits for "${s.name || "a subject"}".`,
        );
        return;
      }
      const { point, letter } = toGradePoint(m);
      totalWeighted += point * c;
      totalCredits += c;
      breakdown.push({
        name: s.name || `Subject ${breakdown.length + 1}`,
        marks: m,
        credits: c,
        point,
        letter,
      });
    }

    const gpa = (totalWeighted / totalCredits).toFixed(2);
    const newResult = {
      gpa,
      totalCredits,
      breakdown,
      date: new Date().toLocaleDateString(),
    };
    setResult(newResult);

    // Save to history
    const updatedHistory = [newResult, ...history].slice(0, 10);
    setHistory(updatedHistory);
    await AsyncStorage.setItem("gpa_history", JSON.stringify(updatedHistory));
  };

  // ── Target GPA calculator ─────────────────────────────────────────────────
  const computeTarget = () => {
    const target = parseFloat(targetGPA);
    if (isNaN(target) || target < 0 || target > 4.0) {
      Alert.alert("Invalid", "Enter a target GPA between 0.0 and 4.0.");
      return;
    }
    // Find what % you need (reverse lookup)
    let neededPct = null;
    const scale = [
      { min: 90, point: 4.0 },
      { min: 85, point: 3.7 },
      { min: 80, point: 3.3 },
      { min: 75, point: 3.3 },
      { min: 70, point: 3.0 },
      { min: 65, point: 2.7 },
      { min: 60, point: 2.3 },
      { min: 55, point: 2.0 },
      { min: 50, point: 1.7 },
      { min: 40, point: 1.0 },
      { min: 0, point: 0.0 },
    ];
    for (const s of scale) {
      if (target >= s.point) {
        neededPct = s.min;
        break;
      }
    }
    Alert.alert(
      "Target GPA",
      `To achieve a GPA of ${target}, you need approximately ${neededPct}% or above in your exams.`,
    );
  };

  // ── Clear history ─────────────────────────────────────────────────────────
  const clearHistory = async () => {
    Alert.alert("Clear History", "Remove all saved calculations?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          setHistory([]);
          await AsyncStorage.removeItem("gpa_history");
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.screenTitle, { color: txtColor }]}>
          GPA Calculator
        </Text>
        <Text style={[styles.screenSub, { color: subColor }]}>
          Enter marks for each subject
        </Text>

        {/* ── Subject Rows ───────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          {/* Column headers */}
          <View style={styles.colHeader}>
            <Text style={[styles.colLabel, { color: subColor, flex: 2 }]}>
              Subject
            </Text>
            <Text style={[styles.colLabel, { color: subColor, flex: 1.2 }]}>
              Marks %
            </Text>
            <Text style={[styles.colLabel, { color: subColor, flex: 1 }]}>
              Credits
            </Text>
            <View style={{ width: 32 }} />
          </View>

          {subjects.map((s, idx) => (
            <View key={s.id} style={styles.subjectRow}>
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 2,
                    backgroundColor: inputBg,
                    borderColor,
                    color: txtColor,
                  },
                ]}
                placeholder={`Subject ${idx + 1}`}
                placeholderTextColor={isDarkMode ? "#555" : "#bbb"}
                value={s.name}
                onChangeText={(v) => updateSubject(s.id, "name", v)}
              />
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 1.2,
                    backgroundColor: inputBg,
                    borderColor,
                    color: txtColor,
                  },
                ]}
                placeholder="0–100"
                placeholderTextColor={isDarkMode ? "#555" : "#bbb"}
                keyboardType="decimal-pad"
                value={s.marks}
                onChangeText={(v) => updateSubject(s.id, "marks", v)}
              />
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 1,
                    backgroundColor: inputBg,
                    borderColor,
                    color: txtColor,
                  },
                ]}
                placeholder="3"
                placeholderTextColor={isDarkMode ? "#555" : "#bbb"}
                keyboardType="decimal-pad"
                value={s.credits}
                onChangeText={(v) => updateSubject(s.id, "credits", v)}
              />
              <TouchableOpacity
                onPress={() => removeSubject(s.id)}
                style={styles.removeBtn}
              >
                <Ionicons
                  name="close-circle"
                  size={22}
                  color={subjects.length === 1 ? "#ccc" : "#EF4444"}
                />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity
            style={[styles.addBtn, { borderColor: COLORS.primary }]}
            onPress={addSubject}
          >
            <Ionicons
              name="add-circle-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text
              style={{
                color: COLORS.primary,
                fontWeight: "600",
                fontSize: 14,
                marginLeft: 6,
              }}
            >
              Add Subject
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Calculate Button ────────────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.calcBtn, { backgroundColor: COLORS.primary }]}
          onPress={calculate}
          activeOpacity={0.85}
        >
          <Ionicons name="calculator-outline" size={20} color="#fff" />
          <Text style={styles.calcBtnText}>Calculate GPA</Text>
        </TouchableOpacity>

        {/* ── Result Card ─────────────────────────────────────────────────── */}
        {result && (
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.resultHeader}>
              <View>
                <Text style={[styles.gpaValue, { color: COLORS.primary }]}>
                  {result.gpa}
                </Text>
                <Text style={[styles.resultLabel, { color: subColor }]}>
                  Semester GPA · {result.totalCredits} credits
                </Text>
              </View>
              <View
                style={[styles.gpaCircle, { backgroundColor: COLORS.primary }]}
              >
                <Text style={styles.gpaCircleText}>{result.gpa}</Text>
                <Text style={styles.gpaCircleSub}>/ 4.0</Text>
              </View>
            </View>

            {/* Per-subject breakdown */}
            <Text style={[styles.breakdownTitle, { color: subColor }]}>
              BREAKDOWN
            </Text>
            {result.breakdown.map((b, i) => (
              <View
                key={i}
                style={[
                  styles.breakdownRow,
                  { borderColor: isDarkMode ? "#2E2E42" : "#F0F0F0" },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      { fontSize: 14, fontWeight: "600" },
                      { color: txtColor },
                    ]}
                  >
                    {b.name}
                  </Text>
                  <Text
                    style={[
                      { fontSize: 12, marginTop: 2 },
                      { color: subColor },
                    ]}
                  >
                    {b.marks}% · {b.credits} cr
                  </Text>
                </View>
                <Text
                  style={[styles.letterGrade, { color: gradeColor(b.letter) }]}
                >
                  {b.letter}
                </Text>
                <Text
                  style={[styles.pointGrade, { color: gradeColor(b.letter) }]}
                >
                  {b.point.toFixed(1)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Target GPA Predictor ─────────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.toggleSection, { backgroundColor: cardBg }]}
          onPress={() => setShowTarget((p) => !p)}
        >
          <Ionicons name="flag-outline" size={18} color={COLORS.secondary} />
          <Text style={[styles.toggleLabel, { color: txtColor }]}>
            Target GPA Predictor
          </Text>
          <Ionicons
            name={showTarget ? "chevron-up" : "chevron-down"}
            size={18}
            color={subColor}
          />
        </TouchableOpacity>

        {showTarget && (
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <Text style={[styles.targetHint, { color: subColor }]}>
              Enter your desired GPA and we'll tell you what marks you need.
            </Text>
            <View
              style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
            >
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 1,
                    backgroundColor: inputBg,
                    borderColor,
                    color: txtColor,
                  },
                ]}
                placeholder="e.g. 3.5"
                placeholderTextColor={isDarkMode ? "#555" : "#bbb"}
                keyboardType="decimal-pad"
                value={targetGPA}
                onChangeText={setTargetGPA}
              />
              <TouchableOpacity
                style={[
                  styles.smallBtn,
                  { backgroundColor: COLORS.secondary + "30" },
                ]}
                onPress={computeTarget}
              >
                <Text style={{ color: COLORS.secondary, fontWeight: "700" }}>
                  Predict
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── Calculation History ──────────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.toggleSection, { backgroundColor: cardBg }]}
          onPress={() => setShowHistory((p) => !p)}
        >
          <Ionicons name="time-outline" size={18} color={COLORS.primary} />
          <Text style={[styles.toggleLabel, { color: txtColor }]}>
            Calculation History
          </Text>
          <Text
            style={[
              { fontSize: 12, marginLeft: "auto", marginRight: 8 },
              { color: subColor },
            ]}
          >
            {history.length} saved
          </Text>
          <Ionicons
            name={showHistory ? "chevron-up" : "chevron-down"}
            size={18}
            color={subColor}
          />
        </TouchableOpacity>

        {showHistory && (
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            {history.length === 0 ? (
              <Text
                style={[{ textAlign: "center", color: subColor, padding: 12 }]}
              >
                No history yet
              </Text>
            ) : (
              <>
                {history.map((h, i) => (
                  <View
                    key={i}
                    style={[
                      styles.historyRow,
                      { borderColor: isDarkMode ? "#2E2E42" : "#F0F0F0" },
                    ]}
                  >
                    <Text style={[{ fontSize: 13, color: subColor }]}>
                      {h.date}
                    </Text>
                    <Text
                      style={[
                        {
                          fontSize: 15,
                          fontWeight: "700",
                          color: COLORS.primary,
                        },
                      ]}
                    >
                      GPA {h.gpa}
                    </Text>
                    <Text style={[{ fontSize: 12, color: subColor }]}>
                      {h.totalCredits} credits
                    </Text>
                  </View>
                ))}
                <TouchableOpacity
                  onPress={clearHistory}
                  style={styles.clearBtn}
                >
                  <Ionicons name="trash-outline" size={15} color="#EF4444" />
                  <Text
                    style={{
                      color: "#EF4444",
                      fontSize: 13,
                      fontWeight: "600",
                      marginLeft: 5,
                    }}
                  >
                    Clear History
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenTitle: { fontSize: 26, fontWeight: "800", marginBottom: 4 },
  screenSub: { fontSize: 14, marginBottom: 20 },

  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },

  colHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  colLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
  },
  removeBtn: { width: 32, alignItems: "center" },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 4,
  },

  calcBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    marginBottom: 16,
    elevation: 5,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  calcBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  gpaValue: { fontSize: 48, fontWeight: "800" },
  resultLabel: { fontSize: 13, marginTop: 2 },
  gpaCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  gpaCircleText: { color: "#fff", fontSize: 20, fontWeight: "800" },
  gpaCircleSub: { color: "rgba(255,255,255,0.7)", fontSize: 11 },

  breakdownTitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  letterGrade: { fontSize: 16, fontWeight: "800", marginHorizontal: 12 },
  pointGrade: {
    fontSize: 14,
    fontWeight: "600",
    minWidth: 28,
    textAlign: "right",
  },

  toggleSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  toggleLabel: { fontSize: 15, fontWeight: "600" },

  targetHint: { fontSize: 13, marginBottom: 14, lineHeight: 20 },
  smallBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },

  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
});
