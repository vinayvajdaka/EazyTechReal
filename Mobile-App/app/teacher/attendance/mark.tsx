import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from "react-native";
import { useState, useCallback } from "react";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

type Status = "present" | "absent";

export default function MarkAttendance() {
  const { date, standard_id, batch_id, subject_id } =
    useLocalSearchParams<any>();

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<any[]>([]);
  const [records, setRecords] = useState<Record<string, Status>>(
    {}
  );

  /* ================= DEBUG PARAMS ================= */
  console.log("🟡 MarkAttendance params:", {
    date,
    standard_id,
    batch_id,
    subject_id,
  });

  /* ================= LOAD DATA ================= */
  useFocusEffect(
    useCallback(() => {
      if (!batch_id || !subject_id || !date) {
        console.log("❌ Missing required params");
        return;
      }
      loadAll();
    }, [batch_id, subject_id, date])
  );

  const loadAll = async () => {
    try {
      setLoading(true);
      console.log("📥 Loading students + existing attendance");

      /* 1️⃣ LOAD STUDENTS */
      const studentsRes = await API.get(
        `/attendance/students?batch_id=${batch_id}`
      );

      if (!studentsRes.data?.success) {
        console.log("❌ Students API failed");
        setStudents([]);
        return;
      }

      const studentList = studentsRes.data.students || [];
      setStudents(studentList);

      console.log("👨‍🎓 Students:", studentList.length);

      /* 2️⃣ LOAD EXISTING ATTENDANCE */
      const attRes = await API.get("/attendance/lecture", {
        params: {
          date,
          subject_id,
          batch_id,
        },
      });

      console.log(
        "📦 Existing attendance:",
        attRes.data
      );

      const existing = attRes.data.attendance || [];

      /* 3️⃣ MERGE */
      const map: Record<string, Status> = {};

      studentList.forEach((s: any) => {
        const found = existing.find(
          (a: any) => a.student_id === s._id
        );
        map[s._id] = found ? found.status : "present";
      });

      setRecords(map);
      console.log("✅ Attendance merged (edit mode)");

    } catch (err) {
      console.log("❌ Load error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= TOGGLE ================= */
  const toggleStatus = (studentId: string) => {
    setRecords((prev) => {
      const updated = {
        ...prev,
        [studentId]:
          prev[studentId] === "present"
            ? "absent"
            : "present",
      };

      console.log(
        `🔁 Toggle ${studentId}:`,
        updated[studentId]
      );

      return updated;
    });
  };

  /* ================= SAVE ================= */
  const saveAttendance = async () => {
    try {
      const payload = {
        date,
        standard_id,
        batch_id,
        subject_id,
        records: Object.keys(records).map((id) => ({
          student_id: id,
          status: records[id],
        })),
      };

      console.log("📤 Saving attendance payload:", payload);

      const res = await API.post(
        "/attendance",
        payload
      );

      console.log("✅ Attendance saved:", res.data);

      router.back();
    } catch (err: any) {
      console.log(
        "❌ Save attendance error:",
        err?.response?.data || err
      );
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
      {/* BACK */}
      <Pressable
        style={styles.backRow}
        onPress={() => router.back()}
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color="#a5b4fc"
        />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {/* HEADER */}
      <Text style={styles.title}>Mark Attendance</Text>
      <Text style={styles.sub}>
        Tap a student to toggle present / absent
      </Text>

      {/* STUDENTS */}
      {students.length === 0 ? (
        <Text style={styles.empty}>
          No students found
        </Text>
      ) : (
        students.map((s) => {
          const present =
            records[s._id] === "present";

          return (
            <Pressable
              key={s._id}
              onPress={() => toggleStatus(s._id)}
              style={[
                styles.studentCard,
                present
                  ? styles.present
                  : styles.absent,
              ]}
            >
              <Text style={styles.name}>
                {s.first_name} {s.last_name}
              </Text>

              <Ionicons
                name={
                  present
                    ? "checkmark-circle"
                    : "close-circle"
                }
                size={22}
                color={
                  present ? "#22c55e" : "#ef4444"
                }
              />
            </Pressable>
          );
        })
      )}

      {/* SAVE */}
      <Pressable
        style={styles.saveBtn}
        onPress={saveAttendance}
      >
        <Text style={styles.saveText}>
          Save / Update Attendance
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
    padding: 20,
  },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 50,
    marginBottom: 10,
  },
  backText: {
    color: "#a5b4fc",
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  sub: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 20,
  },
  empty: {
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 40,
  },
  studentCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  present: {
    backgroundColor: "#022c22",
    borderColor: "#22c55e",
  },
  absent: {
    backgroundColor: "#3f1d1d",
    borderColor: "#ef4444",
  },
  name: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  saveBtn: {
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#312e81",
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});