import React, { useState, useContext, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";

export default function AuthScreen() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [sapId, setSapId] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const { setUser } = useContext(AppContext);

  // ── Refs for keyboard chaining ────────────────────────────────────────────
  const passwordRef = useRef(null);
  const emailRef = useRef(null);
  const sapRef = useRef(null);

  // ── Validation ────────────────────────────────────────────────────────────
  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  const isValidSapId = (val) => /^\d{8,12}$/.test(val.trim());
  const isStrongPassword = (val) => val.length >= 6;

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = "Email is required.";
    else if (!isValidEmail(email)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Password is required.";
    else if (!isStrongPassword(password)) e.password = "Minimum 6 characters.";
    if (!isLoginMode) {
      if (!fullName.trim()) e.fullName = "Full name is required.";
      else if (fullName.trim().length < 3)
        e.fullName = "At least 3 characters.";
      if (!sapId.trim()) e.sapId = "SAP ID is required.";
      else if (!isValidSapId(sapId)) e.sapId = "SAP ID must be 8–12 digits.";
    }
    return e;
  };

  // ── Auth action ───────────────────────────────────────────────────────────
  const handleAuthAction = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setIsLoading(true);

    try {
      if (isLoginMode) {
        // ── LOGIN ────────────────────────────────────────────────────────
        const savedRaw = await AsyncStorage.getItem(
          `user_${email.trim().toLowerCase()}`,
        );
        if (!savedRaw) {
          setErrors({ email: "No account found. Please Sign Up." });
          return;
        }
        const userObj = JSON.parse(savedRaw);
        if (userObj.password !== password) {
          setErrors({ password: "Incorrect password." });
          return;
        }
        await AsyncStorage.setItem("userSession", savedRaw);
        setUser(userObj);
      } else {
        // ── SIGN UP ──────────────────────────────────────────────────────
        const existingByEmail = await AsyncStorage.getItem(
          `user_${email.trim().toLowerCase()}`,
        );
        if (existingByEmail) {
          setErrors({ email: "Email already registered. Please Log In." });
          return;
        }
        const existingBySap = await AsyncStorage.getItem(
          `sapIndex_${sapId.trim()}`,
        );
        if (existingBySap) {
          setErrors({ sapId: "SAP ID already linked to another account." });
          return;
        }
        const newUser = {
          email: email.trim().toLowerCase(),
          password,
          name: fullName.trim(),
          sapId: sapId.trim(),
          semester: "1st",
          gpa: "0.0",
          cgpa: "0.0",
          profilePic: null,
        };
        const serialised = JSON.stringify(newUser);
        // Promise chaining — save all three keys
        await AsyncStorage.setItem(`user_${newUser.email}`, serialised)
          .then(() =>
            AsyncStorage.setItem(`sapIndex_${newUser.sapId}`, newUser.email),
          )
          .then(() => AsyncStorage.setItem("userSession", serialised));
        setUser(newUser);
      }
    } catch (err) {
      setErrors({ email: "Something went wrong. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode((p) => !p);
    setErrors({});
    setEmail("");
    setPassword("");
    setFullName("");
    setSapId("");
  };

  // ── Reusable input row ────────────────────────────────────────────────────
  const InputField = ({
    icon,
    placeholder,
    value,
    onChangeText,
    errorKey,
    secure,
    keyboardType,
    ref,
    returnKeyType,
    onSubmitEditing,
    showToggle,
  }) => (
    <View style={{ marginBottom: 4 }}>
      <View
        style={[styles.inputWrapper, errors[errorKey] && styles.inputError]}
      >
        <Ionicons name={icon} size={18} color="#999" style={styles.inputIcon} />
        <TextInput
          ref={ref}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#999"
          value={value}
          onChangeText={(v) => {
            onChangeText(v);
            setErrors((p) => ({ ...p, [errorKey]: null }));
          }}
          autoCapitalize="none"
          keyboardType={keyboardType || "default"}
          secureTextEntry={secure && !showPass}
          returnKeyType={returnKeyType || "next"}
          onSubmitEditing={onSubmitEditing}
          blurOnSubmit={false}
        />
        {showToggle && (
          <TouchableOpacity
            onPress={() => setShowPass((p) => !p)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={showPass ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#999"
            />
          </TouchableOpacity>
        )}
      </View>
      {errors[errorKey] ? (
        <Text style={styles.errorText}>{errors[errorKey]}</Text>
      ) : null}
    </View>
  );

  return (
    <ImageBackground
      source={require("../../assets/pic1.jpeg")}
      style={styles.bg}
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.overlay}>
          {/* Title */}
          <Text style={styles.appName}>Student Portal</Text>
          <Text style={styles.title}>
            {isLoginMode ? "Welcome Back " : "Create Account"}
          </Text>
          <Text style={styles.subtitle}>
            {isLoginMode ? "Sign in to continue" : "Fill in your details below"}
          </Text>

          {/* Signup-only fields */}
          {!isLoginMode && (
            <>
              <View style={{ marginBottom: 4 }}>
                <View
                  style={[
                    styles.inputWrapper,
                    errors.fullName && styles.inputError,
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color="#999"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor="#999"
                    value={fullName}
                    onChangeText={(v) => {
                      setFullName(v);
                      setErrors((p) => ({ ...p, fullName: null }));
                    }}
                    returnKeyType="next"
                    onSubmitEditing={() => sapRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                </View>
                {errors.fullName && (
                  <Text style={styles.errorText}>{errors.fullName}</Text>
                )}
              </View>

              <View style={{ marginBottom: 4 }}>
                <View
                  style={[
                    styles.inputWrapper,
                    errors.sapId && styles.inputError,
                  ]}
                >
                  <Ionicons
                    name="card-outline"
                    size={18}
                    color="#999"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    ref={sapRef}
                    style={styles.input}
                    placeholder="SAP ID (8–12 digits)"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={sapId}
                    onChangeText={(v) => {
                      setSapId(v);
                      setErrors((p) => ({ ...p, sapId: null }));
                    }}
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                </View>
                {errors.sapId && (
                  <Text style={styles.errorText}>{errors.sapId}</Text>
                )}
              </View>
            </>
          )}

          {/* Email */}
          <View style={{ marginBottom: 4 }}>
            <View
              style={[styles.inputWrapper, errors.email && styles.inputError]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color="#999"
                style={styles.inputIcon}
              />
              <TextInput
                ref={emailRef}
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor="#999"
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  setErrors((p) => ({ ...p, email: null }));
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                blurOnSubmit={false}
              />
            </View>
            {errors.email && (
              <Text style={styles.errorText}>{errors.email}</Text>
            )}
          </View>

          {/* Password */}
          <View style={{ marginBottom: 4 }}>
            <View
              style={[
                styles.inputWrapper,
                errors.password && styles.inputError,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color="#999"
                style={styles.inputIcon}
              />
              <TextInput
                ref={passwordRef}
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                secureTextEntry={!showPass}
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  setErrors((p) => ({ ...p, password: null }));
                }}
                returnKeyType="done"
                onSubmitEditing={handleAuthAction}
              />
              <TouchableOpacity
                onPress={() => setShowPass((p) => !p)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showPass ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#999"
                />
              </TouchableOpacity>
            </View>
            {errors.password && (
              <Text style={styles.errorText}>{errors.password}</Text>
            )}
          </View>

          {/* Submit button */}
          <TouchableOpacity
            style={[styles.mainBtn, isLoading && { opacity: 0.75 }]}
            onPress={handleAuthAction}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.btnText}>
                {isLoginMode ? "LOGIN" : "SIGN UP"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Toggle */}
          <TouchableOpacity onPress={toggleMode} style={styles.toggleContainer}>
            <Text style={styles.toggleText}>
              {isLoginMode
                ? "Don't have an account? "
                : "Already have an account? "}
              <Text style={styles.toggleHighlight}>
                {isLoginMode ? "Sign Up" : "Login"}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { flexGrow: 1, justifyContent: "center", paddingVertical: 40 },
  overlay: {
    padding: 28,
    backgroundColor: "rgba(0,0,0,0.78)",
    margin: 20,
    borderRadius: 24,
  },
  appName: {
    color: "#4A90E2",
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: 8,
  },
  title: {
    color: "#fff",
    fontSize: 26,
    fontFamily: "Poppins_700Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    color: "#aaa",
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
    textAlign: "center",
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 2,
    marginBottom: 2,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    color: "#1A1A2E",
  },
  inputError: { borderColor: "#FF5A5A" },
  errorText: {
    color: "#FF5A5A",
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
    marginBottom: 10,
    marginLeft: 4,
  },
  mainBtn: {
    backgroundColor: "#4A90E2",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
    elevation: 4,
    shadowColor: "#4A90E2",
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  btnText: {
    color: "#fff",
    fontFamily: "Poppins_700Bold",
    fontSize: 15,
    letterSpacing: 1,
  },
  toggleContainer: { marginTop: 22, alignItems: "center" },
  toggleText: {
    color: "#aaa",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
  },
  toggleHighlight: {
    color: "#50E3C2",
    fontFamily: "Poppins_600SemiBold",
  },
});
