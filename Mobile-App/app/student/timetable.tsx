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
import API from "../../services/API";

const dayLabels: any = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

export default function StudentTimetable() {
  const [loading, setLoading] = useState(true);
  const [timetable, setTimetable] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      loadTimetable();
    }, [])
  );

  const loadTimetable = async () => {
    try {
      setLoading(true);

      const userRes = await API.get("/user/me");
      const user = userRes.data.user;

      if (user.batch_id) {
        const ttRes = await API.get(
          `/timetables/batch/${user.batch_id}`
        );
        if (ttRes.data?.success) {
          setTimetable(ttRes.data.timetable);
        }
      }
    } catch (err) {
      console.log("Timetable error:", err);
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
      {/* HEADER */}
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>
        <Text style={styles.title}>Class Timetable</Text>
      </View>

      {!timetable?.days?.length ? (
        <Text style={styles.muted}>No timetable available</Text>
      ) : (
        timetable.days.map((day: any, i: number) => (
          <View key={i} style={styles.dayBlock}>
            <View style={styles.dayHeader}>
              <Text style={styles.ttDay}>
                {dayLabels[day.day] ?? day.day}
              </Text>
              <Text style={styles.count}>
                {day.lectures?.length || 0} lectures
              </Text>
            </View>

            {day.lectures?.map((lec: any, idx: number) => (
              <View key={idx} style={styles.lectureRow}>
                <Text style={styles.time}>
                  {lec.start_time} → {lec.end_time}
                </Text>
                <Text style={styles.subject}>
                  {lec.subject_id?.name ?? "—"}
                </Text>
                <Text style={styles.teacher}>
                  {lec.teacher_id
                    ? `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`
                    : "Not assigned"}
                </Text>
              </View>
            ))}
          </View>
        ))
      )}
    </ScrollView>
  );
}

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

  /* HEADER */
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 50,
    marginBottom: 16,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  muted: {
    color: "#6b7280",
    fontSize: 13,
  },
  dayBlock: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  ttDay: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
  },
  count: {
    color: "#9ca3af",
    fontSize: 12,
  },
  lectureRow: {
    paddingVertical: 8,
  },
  time: {
    color: "#9ca3af",
    fontSize: 12,
  },
  subject: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  teacher: {
    color: "#c7d2fe",
    fontSize: 12,
  },
});