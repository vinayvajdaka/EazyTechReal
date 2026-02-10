import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

/* 🗓 JS DAY → DB DAY */
const dayKeyMap: Record<number, string> = {
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning ☀️";
  if (h < 17) return "Good Afternoon 🌤️";
  return "Good Evening 🌙";
};

export default function StudentHome() {
  const [loading, setLoading] = useState(true);
  const [todaySchedule, setTodaySchedule] = useState<any>(null);
  const [batchName, setBatchName] = useState<string | null>(null);
  const [newQuizCount, setNewQuizCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadHome();
    }, [])
  );

  const loadHome = async () => {
    try {
      setLoading(true);

      const userRes = await API.get("/user/me");
      const user = userRes.data.user;

      if (user.batch_id) {
        const batchRes = await API.get(`/batch/${user.batch_id}`);
        if (batchRes.data?.success) {
          setBatchName(batchRes.data.batch.name);
        }

        const ttRes = await API.get(`/timetables/batch/${user.batch_id}`);
        if (ttRes.data?.success) {
          const todayKey = dayKeyMap[new Date().getDay()];
          const today =
            ttRes.data.timetable.days.find(
              (d: any) => d.day === todayKey
            ) || null;

          setTodaySchedule(today);
        }
      }

      const [quizRes, attemptRes] = await Promise.all([
        API.get("/quizzes/student"),
        API.get("/quizzes/student/attempted"),
      ]);

      const quizzes = quizRes.data.quizzes || [];
      const attemptedIds = attemptRes.data.attemptedQuizIds || [];

      setNewQuizCount(
        quizzes.filter((q: any) => !attemptedIds.includes(q._id)).length
      );
    } catch (err) {
      console.log("Student home error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  const lecturesToday = todaySchedule?.lectures?.length || 0;

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.subTitle}>
          {batchName ? `Batch: ${batchName}` : "No batch assigned"}
        </Text>
      </View>

      {/* SUMMARY STRIP */}
      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          📚 {lecturesToday} class{lecturesToday !== 1 ? "es" : ""} today
        </Text>
        <Text style={styles.summaryText}>
          🧠 {newQuizCount} new quiz{newQuizCount !== 1 ? "zes" : ""}
        </Text>
      </View>

      {/* QUICK ACTIONS */}
      <View style={styles.quickRow}>
        <QuickCard
          icon="calendar-outline"
          label="Timetable"
          onPress={() => router.push("/student/timetable")}
        />
        <QuickCard
          icon="help-circle-outline"
          label="Quizzes"
          onPress={() => router.push("/student/quizzes")}
        />
        <QuickCard
          icon="checkmark-done-outline"
          label="Attendance"
          onPress={() => router.push("/student/attendance")}
        />
      </View>

      {/* TODAY CLASSES */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="calendar-outline" size={20} color="#a5b4fc" />
          <Text style={styles.cardTitle}>Today’s Classes</Text>
        </View>

        {!todaySchedule ? (
          <Text style={styles.muted}>No timetable found</Text>
        ) : lecturesToday === 0 ? (
          <Text style={styles.muted}>No classes today 🎉</Text>
        ) : (
          todaySchedule.lectures.map((lec: any, i: number) => (
            <View key={i} style={styles.lectureRow}>
              <View>
                <Text style={styles.subject}>
                  {lec.subject_id?.name ?? "—"}
                </Text>
                <Text style={styles.teacher}>
                  {lec.teacher_id
                    ? `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`
                    : "Not assigned"}
                </Text>
              </View>
              <Text style={styles.time}>
                {lec.start_time} - {lec.end_time}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* QUIZ CARD */}
      <Pressable
        style={styles.card}
        onPress={() => router.push("/student/quizzes")}
      >
        <View style={styles.cardHeader}>
          <Ionicons name="help-circle-outline" size={20} color="#a5b4fc" />
          <Text style={styles.cardTitle}>Quizzes</Text>
        </View>

        <Text style={styles.quizText}>
          {newQuizCount > 0
            ? `${newQuizCount} new quiz available`
            : "No new quizzes"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

/* QUICK CARD */
const QuickCard = ({ icon, label, onPress }: any) => (
  <Pressable style={styles.quickCard} onPress={onPress}>
    <Ionicons name={icon} size={22} color="#6366f1" />
    <Text style={styles.quickText}>{label}</Text>
  </Pressable>
);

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
    marginBottom: 12,
  },
  greeting: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  subTitle: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 4,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  summaryText: {
    color: "#e5e7eb",
    fontSize: 13,
  },
  quickRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  quickCard: {
    flex: 1,
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
  },
  quickText: {
    color: "#e5e7eb",
    fontSize: 13,
    marginTop: 6,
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
  teacher: {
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
  quizText: {
    color: "#e5e7eb",
    fontSize: 14,
  },
});