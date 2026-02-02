import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

/* SAME DAY MAP AS TeacherHome */
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export default function Attendance() {
  const [loading, setLoading] = useState(true);
  const [todayLectures, setTodayLectures] = useState<any[]>([]);

  /* ================= LOAD ATTENDANCE ================= */
  useFocusEffect(
    useCallback(() => {
      loadAttendance();
    }, [])
  );

  const loadAttendance = async () => {
    try {
      console.log("🟢 Attendance: loadAttendance START");
      setLoading(true);

      /* 👤 GET TEACHER */
      const meRes = await API.get("/user/me");
      const teacher = meRes.data.user;

      console.log("👤 Teacher:", teacher._id);

      /* 📆 TODAY */
      const todayKey = DAY_KEYS[new Date().getDay()];
      console.log("📆 Today key:", todayKey);

      /* 📅 TIMETABLE (FLAT API) */
      const ttRes = await API.get(
        `/teacher/${teacher._id}/timetable`
      );

      console.log(
        "📦 Timetable raw response:",
        JSON.stringify(ttRes.data, null, 2)
      );

      if (!ttRes.data?.success || !Array.isArray(ttRes.data.data)) {
        console.log("❌ Invalid timetable response");
        setTodayLectures([]);
        return;
      }

      /* 🎯 FILTER TODAY */
      const todayList = ttRes.data.data.filter(
        (lec: any) => lec.day === todayKey
      );

      console.log(
        "🎯 Today lectures (filtered):",
        JSON.stringify(todayList, null, 2)
      );

      setTodayLectures(todayList);
    } catch (err) {
      console.log("❌ Attendance load error:", err);
      setTodayLectures([]);
    } finally {
      setLoading(false);
      console.log("🟢 Attendance: loadAttendance END");
    }
  };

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
      <Text style={styles.title}>Attendance 📋</Text>
      <Text style={styles.sub}>
        Take attendance for today’s lectures
      </Text>

      {/* LECTURES */}
      {todayLectures.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.muted}>No lectures today 🎉</Text>
        </View>
      ) : (
        todayLectures.map((lec, index) => {
          /* 🔍 LOG EACH LECTURE BEFORE NAV */
          console.log("➡️ Lecture pressed:", lec);

          return (
            <Pressable
              key={index}
              style={styles.lectureCard}
              onPress={() => {
                console.log("🚀 Navigating with params:", {
                  date: new Date().toISOString(),
                  standard_id: lec.standard_id,
                  batch_id: lec.batch_id,
                  subject_id: lec.subject_id,
                });

                router.push({
                  pathname: "/teacher/attendance/mark",
                  params: {
                    date: new Date().toISOString(),
                    standard_id: lec.standard_id, // ✅ STRING ID
                    batch_id: lec.batch_id,       // ✅ STRING ID (FIXED)
                    subject_id: lec.subject_id,   // ✅ STRING ID
                  },
                });
              }}
            >
              <View>
                <Text style={styles.subject}>{lec.subject}</Text>
                <Text style={styles.time}>
                  {lec.start_time} → {lec.end_time}
                </Text>
                <Text style={styles.meta}>
                  {lec.standard_name} • Batch {lec.batch_name}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={18}
                color="#6366f1"
              />
            </Pressable>
          );
        })
      )}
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
    padding: 20,
  },
  title: {
    marginTop: 50,
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  sub: {
    marginTop: 4,
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 20,
  },
  emptyCard: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#111",
    marginTop: 30,
  },
  muted: {
    color: "#9ca3af",
    fontSize: 13,
    textAlign: "center",
  },
  lectureCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#111",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subject: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  time: {
    marginTop: 4,
    color: "#9ca3af",
    fontSize: 12,
  },
  meta: {
    marginTop: 2,
    color: "#a5b4fc",
    fontSize: 12,
  },
});