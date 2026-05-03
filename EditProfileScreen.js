import React, { useState, useContext, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
  Image,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import { COLORS } from "../styles/globalStyles";

const DEPARTMENTS = [
  "Computer Science",
  "Software Engineering",
  "Business",
  "Mathematics",
  "Electrical Eng.",
  "Other",
];

export default function EditProfileScreen({ navigation }) {
  const { user, setUser, isDarkMode } = useContext(AppContext);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState(user?.password || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [department, setDepartment] = useState(user?.department || "");
  const [semester, setSemester] = useState(user?.semester || "");
  const [gpa, setGpa] = useState(user?.gpa?.toString() || "");
  const [cgpa, setCgpa] = useState(user?.cgpa?.toString() || "");
  const [profilePic, setProfilePic] = useState(user?.profilePic || null);
  const [showPass, setShowPass] = useState(false);
  const [showDeptPicker, setShowDeptPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // ── Refs ───────────────────────────────────────────────────────────────────
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const phoneRef = useRef(null);
  const semesterRef = useRef(null);
  const gpaRef = useRef(null);
  const cgpaRef = useRef(null);
  const bioRef = useRef(null);

  // ── Detect any change for unsaved-changes guard ───────────────────────────
  useEffect(() => {
    const changed =
      name !== (user?.name || "") ||
      email !== (user?.email || "") ||
      phone !== (user?.phone || "") ||
      bio !== (user?.bio || "") ||
      department !== (user?.department || "") ||
      semester !== (user?.semester || "") ||
      gpa !== (user?.gpa?.toString() || "") ||
      cgpa !== (user?.cgpa?.toString() || "") ||
      profilePic !== (user?.profilePic || null);
    setHasChanges(changed);
  }, [name, email, phone, bio, department, semester, gpa, cgpa, profilePic]);

  // ── Handle back with unsaved changes ──────────────────────────────────────
  const handleBack = () => {
    if (hasChanges) {
      Alert.alert(
        "Unsaved Changes",
        "You have unsaved changes. Discard them?",
        [
          { text: "Keep Editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } else {
      navigation.goBack();
    }
  };

  // ── Image picker ──────────────────────────────────────────────────────────
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Gallery access is required to change your photo.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setProfilePic(result.assets[0].uri);
  };

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Full name is required.";
    else if (name.trim().length < 3)
      e.name = "Name must be at least 3 characters.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      e.email = "Enter a valid email address.";
    if (password && password.length < 6)
      e.password = "Password must be at least 6 characters.";
    if (phone && !/^\+?[\d\s\-]{7,15}$/.test(phone.trim()))
      e.phone = "Enter a valid phone number.";
    const gpaNum = parseFloat(gpa),
      cgpaNum = parseFloat(cgpa);
    if (gpa && (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0))
      e.gpa = "GPA must be 0.0 – 4.0.";
    if (cgpa && (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 4.0))
      e.cgpa = "CGPA must be 0.0 – 4.0.";
    return e;
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleUpdate = async () => {
    Keyboard.dismiss();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setIsSaving(true);

    const updatedUser = {
      ...user,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone.trim(),
      bio: bio.trim(),
      department,
      semester: semester.trim(),
      gpa: gpa ? parseFloat(gpa) : null,
      cgpa: cgpa ? parseFloat(cgpa) : null,
      profilePic,
    };

    try {
      await AsyncStorage.setItem(
        `user_${updatedUser.email}`,
        JSON.stringify(updatedUser),
      );
      await AsyncStorage.setItem("userSession", JSON.stringify(updatedUser));
      if (user?.email && user.email !== updatedUser.email) {
        await AsyncStorage.removeItem(`user_${user.email}`);
      }
      setUser(updatedUser);
      setHasChanges(false);
      Alert.alert("Success ✅", "Profile updated successfully!", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (_) {
      Alert.alert("Error", "Failed to save changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // ── GPA progress bar ──────────────────────────────────────────────────────
  const gpaNum = parseFloat(gpa) || 0;
  const cgpaNum = parseFloat(cgpa) || 0;
  const gpaColor =
    gpaNum >= 3.5 ? "#22C55E" : gpaNum >= 2.5 ? "#FF9800" : "#EF4444";

  // ── Theme ─────────────────────────────────────────────────────────────────
  const bg = isDarkMode ? COLORS.darkBg : "#F0F4F8";
  const cardBg = isDarkMode ? "#1E1E2E" : "#FFFFFF";
  const txtColor = isDarkMode ? "#F0F0F0" : "#1A1A2E";
  const phColor = isDarkMode ? "#555" : "#ABABAB";
  const lblColor = isDarkMode ? "#9E9EC8" : "#6B7280";
  const dividerColor = isDarkMode ? "#2E2E42" : "#E5EAF0";
  const accentColor = COLORS.primary;

  const inputStyle = (hasErr) => ({
    borderWidth: 1.5,
    borderRadius: 12,
    borderColor: hasErr ? "#FF5A5A" : isDarkMode ? "#333350" : "#DDE3EC",
    backgroundColor: isDarkMode ? "#252538" : "#F7F9FC",
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 13 : 11,
    fontSize: 15,
    color: txtColor,
    marginBottom: 2,
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: bg }}
      behavior={Platform.select({ ios: "padding", android: "height" })}
      keyboardVerticalOffset={Platform.select({ ios: 90, android: 0 })}
    >
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 80 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={true}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={handleBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[
              styles.backBtn,
              { backgroundColor: isDarkMode ? "#252538" : "#EEF2FF" },
            ]}
          >
            <Ionicons name="chevron-back" size={22} color={accentColor} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: txtColor }]}>
            Edit Profile
          </Text>
          {/* Unsaved indicator */}
          <View style={{ width: 38, alignItems: "center" }}>
            {hasChanges && <View style={styles.unsavedDot} />}
          </View>
        </View>

        {/* ── Profile Picture ──────────────────────────────────────────────── */}
        <View style={styles.avatarSection}>
          <TouchableOpacity
            onPress={pickImage}
            style={styles.imageContainer}
            activeOpacity={0.8}
          >
            {profilePic ? (
              <Image source={{ uri: profilePic }} style={styles.profileImg} />
            ) : (
              <View
                style={[
                  styles.placeholderImg,
                  { backgroundColor: isDarkMode ? "#252538" : "#EEF2FF" },
                ]}
              >
                <Ionicons name="person" size={52} color={accentColor} />
              </View>
            )}
            <View
              style={[styles.editIconBadge, { backgroundColor: accentColor }]}
            >
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={[styles.tapToChange, { color: lblColor }]}>
            Tap to change photo
          </Text>
        </View>

        {/* ── GPA Progress Snapshot ────────────────────────────────────────── */}
        {(gpaNum > 0 || cgpaNum > 0) && (
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <Ionicons
                name="bar-chart-outline"
                size={18}
                color={accentColor}
              />
              <Text style={[styles.sectionTitle, { color: accentColor }]}>
                Academic Progress
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: dividerColor }]} />

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                marginBottom: 10,
              }}
            >
              <ProgressCircle label="GPA" value={gpaNum} color={gpaColor} />
              <ProgressCircle
                label="CGPA"
                value={cgpaNum}
                color={COLORS.primary}
              />
            </View>

            {/* GPA bar */}
            <Text style={[styles.barLabel, { color: lblColor }]}>
              GPA Progress
            </Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${(gpaNum / 4.0) * 100}%`,
                    backgroundColor: gpaColor,
                  },
                ]}
              />
            </View>
            <Text style={[styles.barLabel, { color: lblColor, marginTop: 8 }]}>
              CGPA Progress
            </Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${(cgpaNum / 4.0) * 100}%`,
                    backgroundColor: COLORS.primary,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {/* ── Personal Information ──────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <View style={styles.cardHeader}>
            <Ionicons
              name="person-circle-outline"
              size={18}
              color={accentColor}
            />
            <Text style={[styles.sectionTitle, { color: accentColor }]}>
              Personal Information
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: dividerColor }]} />

          <FormLabel label="Full Name" color={lblColor} />
          <TextInput
            style={inputStyle(errors.name)}
            value={name}
            onChangeText={(v) => {
              setName(v);
              setErrors((p) => ({ ...p, name: null }));
            }}
            placeholder="Enter full name"
            placeholderTextColor={phColor}
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            blurOnSubmit={false}
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

          <FormLabel label="Email Address" color={lblColor} />
          <TextInput
            ref={emailRef}
            style={inputStyle(errors.email)}
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setErrors((p) => ({ ...p, email: null }));
            }}
            placeholder="Enter email"
            placeholderTextColor={phColor}
            autoCapitalize="none"
            keyboardType="email-address"
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
            blurOnSubmit={false}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

          <FormLabel label="Phone Number" color={lblColor} />
          <TextInput
            ref={phoneRef}
            style={inputStyle(errors.phone)}
            value={phone}
            onChangeText={(v) => {
              setPhone(v);
              setErrors((p) => ({ ...p, phone: null }));
            }}
            placeholder="e.g. +92 300 1234567"
            placeholderTextColor={phColor}
            keyboardType="phone-pad"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            blurOnSubmit={false}
          />
          {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

          <FormLabel label="Password" color={lblColor} />
          <View style={{ position: "relative" }}>
            <TextInput
              ref={passwordRef}
              style={inputStyle(errors.password)}
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setErrors((p) => ({ ...p, password: null }));
              }}
              placeholder="Enter new password (optional)"
              placeholderTextColor={phColor}
              secureTextEntry={!showPass}
              returnKeyType="next"
              onSubmitEditing={() => bioRef.current?.focus()}
              blurOnSubmit={false}
            />
            <TouchableOpacity
              onPress={() => setShowPass((p) => !p)}
              style={styles.eyeBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={showPass ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={lblColor}
              />
            </TouchableOpacity>
          </View>
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          <FormLabel label="Bio" color={lblColor} />
          <TextInput
            ref={bioRef}
            style={[
              inputStyle(false),
              { minHeight: 80, textAlignVertical: "top", paddingTop: 12 },
            ]}
            value={bio}
            onChangeText={setBio}
            placeholder="Write a short bio…"
            placeholderTextColor={phColor}
            multiline
            returnKeyType="next"
            blurOnSubmit
          />
        </View>

        {/* ── Academic Details ─────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="school-outline" size={18} color={accentColor} />
            <Text style={[styles.sectionTitle, { color: accentColor }]}>
              Academic Details
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: dividerColor }]} />

          {/* Department picker */}
          <FormLabel label="Department" color={lblColor} />
          <TouchableOpacity
            style={[
              inputStyle(false),
              {
                justifyContent: "space-between",
                flexDirection: "row",
                alignItems: "center",
              },
            ]}
            onPress={() => setShowDeptPicker((p) => !p)}
          >
            <Text
              style={{ color: department ? txtColor : phColor, fontSize: 15 }}
            >
              {department || "Select department"}
            </Text>
            <Ionicons
              name={showDeptPicker ? "chevron-up" : "chevron-down"}
              size={18}
              color={lblColor}
            />
          </TouchableOpacity>
          {showDeptPicker && (
            <View
              style={[
                styles.deptDropdown,
                {
                  backgroundColor: isDarkMode ? "#252538" : "#F7F9FC",
                  borderColor: isDarkMode ? "#333350" : "#DDE3EC",
                },
              ]}
            >
              {DEPARTMENTS.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.deptOption,
                    d === department && { backgroundColor: accentColor + "15" },
                  ]}
                  onPress={() => {
                    setDepartment(d);
                    setShowDeptPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.deptOptionText,
                      { color: d === department ? accentColor : txtColor },
                    ]}
                  >
                    {d}
                  </Text>
                  {d === department && (
                    <Ionicons name="checkmark" size={16} color={accentColor} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <FormLabel label="Current Semester" color={lblColor} />
          <TextInput
            ref={semesterRef}
            style={inputStyle(false)}
            value={semester}
            onChangeText={setSemester}
            placeholder="e.g. 3rd Semester"
            placeholderTextColor={phColor}
            returnKeyType="next"
            onSubmitEditing={() => gpaRef.current?.focus()}
            blurOnSubmit={false}
          />

          {/* GPA + CGPA */}
          <View style={styles.row}>
            <View style={styles.halfField}>
              <FormLabel label="GPA" color={lblColor} />
              <TextInput
                ref={gpaRef}
                style={inputStyle(errors.gpa)}
                value={gpa}
                onChangeText={(v) => {
                  setGpa(v);
                  setErrors((p) => ({ ...p, gpa: null }));
                }}
                placeholder="0.0 – 4.0"
                placeholderTextColor={phColor}
                keyboardType="decimal-pad"
                returnKeyType="next"
                onSubmitEditing={() => cgpaRef.current?.focus()}
                blurOnSubmit={false}
              />
              {errors.gpa && <Text style={styles.errorText}>{errors.gpa}</Text>}
            </View>
            <View style={styles.halfField}>
              <FormLabel label="CGPA" color={lblColor} />
              <TextInput
                ref={cgpaRef}
                style={inputStyle(errors.cgpa)}
                value={cgpa}
                onChangeText={(v) => {
                  setCgpa(v);
                  setErrors((p) => ({ ...p, cgpa: null }));
                }}
                placeholder="0.0 – 4.0"
                placeholderTextColor={phColor}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
              {errors.cgpa && (
                <Text style={styles.errorText}>{errors.cgpa}</Text>
              )}
            </View>
          </View>
        </View>

        {/* ── Save Button ──────────────────────────────────────────────────── */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: accentColor, opacity: isSaving ? 0.75 : 1 },
          ]}
          onPress={handleUpdate}
          disabled={isSaving}
          activeOpacity={0.85}
        >
          {isSaving ? (
            <ActivityIndicator
              color="#fff"
              size="small"
              style={{ marginRight: 10 }}
            />
          ) : (
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color="#fff"
              style={{ marginRight: 8 }}
            />
          )}
          <Text style={styles.saveButtonText}>
            {isSaving ? "Saving…" : "Save Changes"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleBack}
          style={styles.cancelBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.cancelText, { color: lblColor }]}>
            Discard changes
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const FormLabel = ({ label, color }) => (
  <Text
    style={[
      {
        fontSize: 11,
        fontWeight: "600",
        marginTop: 12,
        marginBottom: 5,
        textTransform: "uppercase",
        letterSpacing: 0.7,
      },
      { color },
    ]}
  >
    {label}
  </Text>
);

const ProgressCircle = ({ label, value, color }) => (
  <View style={{ alignItems: "center" }}>
    <View style={[styles.progressCircle, { borderColor: color }]}>
      <Text style={[styles.progressValue, { color }]}>{value.toFixed(1)}</Text>
      <Text style={styles.progressSub}>/ 4.0</Text>
    </View>
    <Text
      style={{ fontSize: 11, color: "#888", marginTop: 6, fontWeight: "600" }}
    >
      {label}
    </Text>
  </View>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, padding: 20, paddingTop: 12 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "700", letterSpacing: 0.3 },
  unsavedDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FF9800",
  },

  avatarSection: { alignItems: "center", marginBottom: 22 },
  imageContainer: { width: 110, height: 110, borderRadius: 55 },
  profileImg: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  placeholderImg: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
  },
  editIconBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    padding: 7,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fff",
  },
  tapToChange: { marginTop: 8, fontSize: 12 },

  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: "700", letterSpacing: 0.2 },
  divider: { height: 1, marginBottom: 6 },
  errorText: { color: "#FF5A5A", fontSize: 11, marginBottom: 4, marginLeft: 2 },

  eyeBtn: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },

  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  halfField: { width: "48%" },

  deptDropdown: {
    borderWidth: 1.5,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 2,
  },
  deptOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  deptOptionText: { fontSize: 14 },

  barLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(0,0,0,0.08)",
    overflow: "hidden",
  },
  barFill: { height: 8, borderRadius: 4 },

  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  progressValue: { fontSize: 22, fontWeight: "800" },
  progressSub: { fontSize: 10, color: "#888" },

  saveButton: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    marginTop: 8,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  saveButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  cancelBtn: { alignItems: "center", marginTop: 16, marginBottom: 8 },
  cancelText: { fontSize: 13, textDecorationLine: "underline" },
});
