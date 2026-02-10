import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Animated,
  ActivityIndicator,
  Alert
} from "react-native";
import { useState, useRef } from "react";
import API from "../services/API"
import {router} from "expo-router"
import * as SecureStore from "expo-secure-store";


export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);


  const buttonScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const handleLogin = async () => {
    console.log(username,password)
  if (!username || !password) {
    Alert.alert("Error", "Please enter username and password");
    return;
  }

  try {
    setLoading(true);

    const res = await API.post("/auth/login", {
      username,
      password,
    });

    console.log(res.data)

    const { token, role } = res.data;

    

//  Save token
await SecureStore.setItemAsync("token", token);
console.log(SecureStore.getItemAsync("token"))

// Save role
await SecureStore.setItemAsync("role", role);



// Redirect based on role
if (role === "student") {
  router.replace("/student/home");
} else if (role === "teacher") {
  router.replace("/teacher/home");
}else if (role === "parent") {
  router.replace("/parent/home");
} else {
  Alert.alert(
    "Access Denied",
    "This app is not available for your role"
  );
}


    

    // TODO: save token (next step)
    // router.replace("/dashboard");

  } catch (error: any) {
    Alert.alert(
      "Login Failed",
      error?.response?.data?.message || "Something went wrong"
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={styles.container}>
      {/* LOGO */}
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>
          <Text style={styles.logoAccent}>LOGIN</Text>
        </Text>
        <Text style={styles.tagline}>To continue</Text>
      </View>

      {/* FORM */}
      <View style={styles.form}>
        <TextInput
          placeholder="Username"
          placeholderTextColor="#6b7280"
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        {/* PASSWORD WITH EYE */}
        <View style={styles.passwordBox}>
          <TextInput
            placeholder="Password"
            placeholderTextColor="#6b7280"
            style={styles.passwordInput}
            value={password}    
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />

          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Text style={styles.eye}>
              {showPassword ? "🙈" : "👁️"}
            </Text>
          </Pressable>
        </View>

        {/* LOGIN BUTTON */}
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <Pressable
  onPress={handleLogin}
  onPressIn={handlePressIn}
  onPressOut={handlePressOut}
  style={styles.button}
  disabled={loading}
>
  {loading ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.buttonText}>Login</Text>
  )}
</Pressable>
{/* FORGOT PASSWORD */}
<Pressable
  onPress={() => router.push("/forgot-password")}
  style={{ marginTop: 14 }}
>
  <Text
    style={{
      color: "#9ca3af",
      fontSize: 13,
      textAlign: "center",
    }}
  >
    Forgot password?
  </Text>
</Pressable>

        </Animated.View>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
  logoAccent: {
    color: "#6366f1",
  },
  tagline: {
    marginTop: 6,
    fontSize: 13,
    color: "#9ca3af",
  },
  form: {
    gap: 16,
  },
  input: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "#020617",
    paddingHorizontal: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "#111827",
  },
  passwordBox: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#111827",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  passwordInput: {
    color: "#ffffff",
    flex: 1,
  },
  eye: {
    fontSize: 18,
    paddingLeft: 10,
  },
  button: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
