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

export default function StudentHome() {
  const [loading, setLoading] = useState(true);
  const [todaySchedule, setTodaySchedule] = useState<any>(null);
  const [batchName, setBatchName] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadToday();
    }, [])
  );

  const loadToday = async () => {
    try {
      setLoading(true);

      const userRes = await API.get("/user/me");
      const user = userRes.data.user;

      if (!user.batch_id) {
        setTodaySchedule(null);
        return;
      }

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
    } catch (err) {
      console.log("Home timetable error:", err);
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

  return (
    <ScrollView style={styles.container}>
      {/* 👋 HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Welcome 👋</Text>
        <Text style={styles.subTitle}>
          {batchName ? `Batch: ${batchName}` : "No batch assigned"}
        </Text>
      </View>

      {/* 📅 TODAY CARD */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="calendar-outline" size={20} color="#a5b4fc" />
          <Text style={styles.cardTitle}>Today’s Classes</Text>
        </View>

        {!todaySchedule ? (
          <Text style={styles.muted}>No timetable found</Text>
        ) : todaySchedule.lectures.length === 0 ? (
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

      {/* 🔗 VIEW FULL TIMETABLE */}
      <Pressable
        style={styles.linkBtn}
        onPress={() => router.push("/student/academics")}
      >
        <Text style={styles.linkText}>View full timetable →</Text>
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
    marginTop:50,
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

  linkBtn: {
    marginTop: 16,
    alignSelf: "flex-end",
  },

  linkText: {
    color: "#6366f1",
    fontSize: 14,
    fontWeight: "500",
  },
});
