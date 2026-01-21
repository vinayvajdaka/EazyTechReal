import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  AppState,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import API from "../../../services/API";
import { router } from "expo-router";

/* ================= DAY MAP ================= */
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export default function TeacherHome() {
  const [name, setName] = useState("Teacher");
  const [loading, setLoading] = useState(true);
  const [todayLectures, setTodayLectures] = useState<any[]>([]);

  /* ================= LOAD HOME ================= */
  const loadHome = async () => {
    try {
      console.log("🟢 TeacherHome: loadHome START");
      setLoading(true);

      /* 👤 PROFILE */
      const meRes = await API.get("/user/me");
      const teacher = meRes.data.user;

      console.log("✅ Teacher ID:", teacher._id);
      setName(teacher.first_name ?? "Teacher");

      /* 📆 TODAY */
      const todayIndex = new Date().getDay();
      const todayKey = DAY_KEYS[todayIndex];

      console.log("📆 Today key:", todayKey);

      /* 📅 TIMETABLE (FLAT RESPONSE) */
      const ttRes = await API.get(`/teacher/${teacher._id}/timetable`);

      console.log(
        "📦 Raw timetable API response:",
        JSON.stringify(ttRes.data, null, 2)
      );

      if (!ttRes.data?.success || !Array.isArray(ttRes.data.data)) {
        console.log("❌ Timetable response invalid");
        setTodayLectures([]);
        return;
      }

      /* 🎯 FILTER TODAY */
      const todayList = ttRes.data.data.filter(
        (lec: any) => lec.day === todayKey
      );

      console.log("🎯 Today lectures:", todayList);

      setTodayLectures(todayList);
    } catch (err) {
      console.log("❌ TeacherHome error:", err);
    } finally {
      setLoading(false);
      console.log("🟢 TeacherHome: loadHome END");
    }
  };

  /* ================= AUTO REFRESH ================= */
  useEffect(() => {
    loadHome();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        console.log("🔄 App resumed → refreshing home");
        loadHome();
      }
    });

    return () => sub.remove();
  }, []);

  /* ================= SCREEN FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadHome();
    }, [])
  );

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <Text style={styles.greeting}>Hello, {name} 👋</Text>
      <Text style={styles.sub}>Welcome back to EazyTech</Text>

      {/* TODAY LECTURES */}
      <Text style={styles.sectionTitle}>Today’s Lectures</Text>

      {todayLectures.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.muted}>No lectures today 🎉</Text>
        </View>
      ) : (
        todayLectures.map((lec, index) => (
          <View key={index} style={styles.lectureCard}>
            <Text style={styles.time}>
              {lec.start_time} → {lec.end_time}
            </Text>

            <Text style={styles.subject}>{lec.subject}</Text>

            <Text style={styles.meta}>
              {lec.standard_name} • Batch {lec.batch_name}
            </Text>
          </View>
        ))
      )}

      {/* QUICK ACTIONS */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <ActionCard
        title="Academics"
        icon="calendar-outline"
        onPress={() => router.push("/teacher/academics")}
      />
      <ActionCard
        title="Attendance"
        icon="checkbox-outline"
        onPress={() => router.push("/teacher/attendance")}
      />
    </ScrollView>
  );
}

/* ================= COMPONENT ================= */
function ActionCard({ title, icon, onPress }: any) {
  return (
    <Pressable style={styles.actionCard} onPress={onPress}>
      <Ionicons name={icon} size={22} color="#6366f1" />
      <Text style={styles.actionText}>{title}</Text>
    </Pressable>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  greeting: {
    marginTop: 60,
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
  },
  sub: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 24,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 20,
  },
  muted: {
    color: "#9ca3af",
    fontSize: 13,
  },
  lectureCard: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#111",
  },
  time: {
    color: "#9ca3af",
    fontSize: 12,
  },
  subject: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },
  meta: {
    color: "#a5b4fc",
    fontSize: 12,
    marginTop: 2,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },
  actionText: {
    color: "#fff",
    fontSize: 15,
    marginLeft: 14,
  },
});