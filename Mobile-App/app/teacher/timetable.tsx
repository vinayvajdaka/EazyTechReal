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

export default function TeacherTimetable() {
  const [loading, setLoading] = useState(true);
  const [timetables, setTimetables] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      loadTimetable();
    }, [])
  );

  const loadTimetable = async () => {
    try {
      setLoading(true);

      const me = await API.get("/user/me");
      const teacherId = me.data.user._id;

      const res = await API.get(
        `/teacher/${teacherId}/timetable`
      );

      if (res.data?.success) {
        const rows = res.data.data || [];
        const map: any = {};

        rows.forEach((r: any) => {
          if (!map[r.standard_id]) {
            map[r.standard_id] = {
              standard: {
                _id: r.standard_id,
                name: r.standard_name,
              },
              days: {},
            };
          }

          if (!map[r.standard_id].days[r.day]) {
            map[r.standard_id].days[r.day] = {
              day: r.day,
              lectures: [],
            };
          }

          map[r.standard_id].days[r.day].lectures.push({
            start_time: r.start_time,
            end_time: r.end_time,
            subject: r.subject,
          });
        });

        const structured = Object.values(map).map(
          (s: any) => ({
            standard: s.standard,
            days: Object.values(s.days),
          })
        );

        setTimetables(structured);
        setActive(structured[0]);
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
        <Text style={styles.title}>Timetable</Text>
      </View>

      {/* STANDARD SWITCH */}
      <View style={styles.stdList}>
        {timetables.map((t) => (
          <Pressable
            key={t.standard._id}
            onPress={() => setActive(t)}
            style={[
              styles.stdChip,
              active?.standard?._id === t.standard._id &&
                styles.stdChipActive,
            ]}
          >
            <Text style={styles.stdText}>{t.standard.name}</Text>
          </Pressable>
        ))}
      </View>

      {/* DAYS */}
      {active?.days?.map((day: any, i: number) => (
        <View key={i} style={styles.dayBlock}>
          <Text style={styles.ttDay}>
            {dayLabels[day.day]}
          </Text>

          {day.lectures.map((lec: any, idx: number) => (
            <View key={idx} style={styles.lectureRow}>
              <Text style={styles.time}>
                {lec.start_time} → {lec.end_time}
              </Text>
              <Text style={styles.subject}>{lec.subject}</Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

/* STYLES */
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
  stdList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  stdChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2933",
    backgroundColor: "#020617",
  },
  stdChipActive: {
    backgroundColor: "#312e81",
  },
  stdText: {
    color: "#fff",
    fontSize: 13,
  },
  dayBlock: {
    marginBottom: 16,
  },
  ttDay: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  lectureRow: {
    paddingVertical: 6,
  },
  time: {
    color: "#9ca3af",
    fontSize: 12,
  },
  subject: {
    color: "#fff",
    fontSize: 14,
  },
});