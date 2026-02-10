import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ScrollView,
  AppState,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import API from "../../../services/API";

/* 🗓 JS DAY → DB DAY */
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export default function TeacherHome() {
  const [name, setName] = useState("Teacher");
  const [loading, setLoading] = useState(true);
  const [todayLectures, setTodayLectures] = useState<any[]>([]);

  const loadHome = async () => {
    try {
      setLoading(true);

      /* 👤 PROFILE */
      const meRes = await API.get("/user/me");
      const teacher = meRes.data.user;
      setName(teacher.first_name ?? "Teacher");

      /* 📆 TODAY */
      const todayKey = DAY_KEYS[new Date().getDay()];
      const ttRes = await API.get(
        `/teacher/${teacher._id}/timetable`
      );

      if (ttRes.data?.success && Array.isArray(ttRes.data.data)) {
        setTodayLectures(
          ttRes.data.data.filter(
            (lec: any) => lec.day === todayKey
          )
        );
      } else {
        setTodayLectures([]);
      }
    } catch (err) {
      console.log("Teacher home error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* 🔄 AUTO REFRESH */
  useEffect(() => {
    loadHome();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") loadHome();
    });
    return () => sub.remove();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHome();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* 👋 HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Welcome 👋</Text>
        <Text style={styles.subTitle}>
          {name}, here’s your day
        </Text>
      </View>

      {/* 📅 TODAY CARD */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color="#a5b4fc"
          />
          <Text style={styles.cardTitle}>
            Today’s Lectures
          </Text>
        </View>

        {todayLectures.length === 0 ? (
          <Text style={styles.muted}>
            No lectures today 🎉
          </Text>
        ) : (
          todayLectures.map((lec, i) => (
            <View key={i} style={styles.lectureRow}>
              <View>
                <Text style={styles.subject}>
                  {lec.subject}
                </Text>
                <Text style={styles.meta}>
                  {lec.standard_name} • Batch{" "}
                  {lec.batch_name}
                </Text>
              </View>

              <Text style={styles.time}>
                {lec.start_time} - {lec.end_time}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* 🧠 ATTENDANCE CARD */}
      <Pressable
        style={styles.card}
        onPress={() => router.push("/teacher/attendance")}
      >
        <View style={styles.cardHeader}>
          <Ionicons
            name="checkbox-outline"
            size={20}
            color="#a5b4fc"
          />
          <Text style={styles.cardTitle}>
            Attendance
          </Text>
        </View>

        <Text style={styles.muted}>
          Mark attendance for today’s classes
        </Text>
      </Pressable>

      {/* 🔗 QUICK LINKS */}
      <Pressable
        style={styles.linkBtn}
        onPress={() =>
          router.push("/teacher/timetable")
        }
      >
        <Text style={styles.linkText}>
          View full timetable →
        </Text>
      </Pressable>
    </ScrollView>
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
    padding: 16,
  },

  header: {
    marginTop: 50,
    marginBottom: 20,
  },

  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },

  subTitle: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 4,
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 16,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },

  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  lectureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },

  subject: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },

  meta: {
    color: "#9ca3af",
    fontSize: 12,
  },

  time: {
    color: "#a5b4fc",
    fontSize: 13,
  },

  muted: {
    color: "#6b7280",
    fontSize: 13,
  },

  linkBtn: {
    alignSelf: "flex-end",
  },

  linkText: {
    color: "#6366f1",
    fontSize: 14,
    fontWeight: "500",
  },
});