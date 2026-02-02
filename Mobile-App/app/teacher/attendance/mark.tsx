import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
  Alert,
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
  const [records, setRecords] = useState<Record<string, Status>>({});
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!batch_id || !subject_id || !date) return;
      loadAll();
    }, [batch_id, subject_id, date])
  );

  const loadAll = async () => {
    try {
      setLoading(true);

      const studentsRes = await API.get(
        `/attendance/students?batch_id=${batch_id}`
      );
      const studentList = studentsRes.data.students || [];
      setStudents(studentList);

      const attRes = await API.get("/attendance/lecture", {
        params: { date, subject_id, batch_id },
      });

      const existing = attRes.data.attendance || [];

      const map: Record<string, Status> = {};
      studentList.forEach((s: any) => {
        const found = existing.find(
          (a: any) => a.student_id === s._id
        );
        map[s._id] = found ? found.status : "present";
      });

      setRecords(map);
    } catch (err) {
      console.log("Load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = (id: string) => {
    setRecords((prev) => ({
      ...prev,
      [id]: prev[id] === "present" ? "absent" : "present",
    }));
  };

 const saveAttendance = async () => {
    setSaving(true)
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

    await API.post("/attendance", payload);

    setSaving(false)

    Alert.alert(
      "Attendance Saved ✅",
      "Attendance has been saved successfully.",
      [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]
    );
  } catch (err: any) {
    Alert.alert(
      "Error ❌",
      err?.response?.data?.message ||
        "Failed to save attendance. Please try again."
    );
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
    <View style={styles.wrapper}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Mark Attendance</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* INFO CARD */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Today’s Class</Text>
          <Text style={styles.infoSub}>
            Tap on a student to mark Present / Absent
          </Text>
        </View>

        {/* STUDENT LIST */}
        {students.length === 0 ? (
          <Text style={styles.empty}>No students found</Text>
        ) : (
          students.map((s, index) => {
            const present = records[s._id] === "present";

            return (
              <Pressable
                key={s._id}
                onPress={() => toggleStatus(s._id)}
                style={styles.studentRow}
              >
                <View>
                  <Text style={styles.studentName}>
                    {index + 1}. {s.first_name} {s.last_name}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    present
                      ? styles.presentPill
                      : styles.absentPill,
                  ]}
                >
                  <Ionicons
                    name={
                      present
                        ? "checkmark"
                        : "close"
                    }
                    size={14}
                    color="#fff"
                  />
                  <Text style={styles.statusText}>
                    {present ? "Present" : "Absent"}
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      {/* SAVE BUTTON */}
      <Pressable
  style={[
    styles.saveBtn,
    saving && { opacity: 0.6 },
  ]}
  disabled={saving}
  onPress={saveAttendance}
>
  <Text style={styles.saveText}>
    {saving ? "Saving..." : "Save / Update Attendance"}
  </Text>
</Pressable>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#000",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },

  header: {
    marginTop: 50,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  container: {
    padding: 20,
    paddingBottom: 120,
  },

  infoCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 20,
  },

  infoTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  infoSub: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },

  empty: {
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 40,
  },

  studentRow: {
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

  studentName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  presentPill: {
    backgroundColor: "#14532d",
  },

  absentPill: {
    backgroundColor: "#7f1d1d",
  },

  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  saveBtn: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#4f46e5",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },

  saveText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});