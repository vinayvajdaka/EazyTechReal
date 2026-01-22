import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

/* ================= DAY LABELS ================= */
const dayLabels: any = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

export default function TeacherAcademics() {
  const [loading, setLoading] = useState(true);

  /* TIMETABLE */
  const [timetables, setTimetables] = useState<any[]>([]);
  const [activeTimetable, setActiveTimetable] = useState<any>(null);
  const [showTimetable, setShowTimetable] = useState(false);

  /* NOTES */
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState<any[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadAcademics();
    }, [])
  );

  /* ================= LOAD ACADEMICS ================= */
  const loadAcademics = async () => {
    try {
      console.log("🟢 loadAcademics START");
      setLoading(true);

      const meRes = await API.get("/user/me");
      const teacher = meRes.data.user;

      const ttRes = await API.get(
        `/teacher/${teacher._id}/timetable`
      );

      console.log("📦 Raw timetable response:", ttRes.data);

      if (ttRes.data?.success) {
        const flat = ttRes.data.data || [];

        const map: any = {};

        flat.forEach((row: any) => {
          const stdId = row.standard_id;

          if (!map[stdId]) {
            map[stdId] = {
              standard: {
                _id: stdId,
                name: row.standard_name,
              },
              days: {},
            };
          }

          if (!map[stdId].days[row.day]) {
            map[stdId].days[row.day] = {
              day: row.day,
              lectures: [],
            };
          }

          map[stdId].days[row.day].lectures.push({
            start_time: row.start_time,
            end_time: row.end_time,
            subject: row.subject,
          });
        });

        const structured = Object.values(map).map(
          (std: any) => ({
            standard: std.standard,
            days: Object.values(std.days),
          })
        );

        setTimetables(structured);
        setActiveTimetable(structured[0] ?? null);
      }
    } catch (err) {
      console.log("❌ loadAcademics ERROR:", err);
    } finally {
      setLoading(false);
      console.log("🟢 loadAcademics END");
    }
  };

  /* ================= LOAD TEACHER NOTES ================= */
  const loadTeacherNotes = async () => {
    try {
      console.log("📘 loadTeacherNotes START");
      setNotesLoading(true);

      const res = await API.get("/notes/teacher");

      console.log("📦 Notes response:", res.data);

      if (res.data?.success) {
        setNotes(res.data.notes || []);
        console.log("✅ Notes count:", res.data.notes.length);
      }
    } catch (err) {
      console.log("❌ loadTeacherNotes ERROR:", err);
    } finally {
      setNotesLoading(false);
      console.log("📘 loadTeacherNotes END");
    }
  };

  /* ================= SWITCH STANDARD ================= */
  const switchStandard = (stdId: string) => {
    const match = timetables.find(
      (t) => t.standard?._id === stdId
    );
    setActiveTimetable(match || null);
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
      {/* ================= HEADER ================= */}
      <View style={styles.headerCard}>
        <Text style={styles.batchName}>Teacher Academics</Text>
        <Text style={styles.subText}>
          Timetable & Notes Management
        </Text>
      </View>

      {/* ================= STANDARD SWITCH ================= */}
      <View style={styles.stdList}>
        {timetables.map((t) => {
          const isActive =
            activeTimetable?.standard?._id === t.standard?._id;

          return (
            <Pressable
              key={t.standard._id}
              onPress={() => switchStandard(t.standard._id)}
              style={[
                styles.stdChip,
                isActive && styles.stdChipActive,
              ]}
            >
              <Text
                style={[
                  styles.stdText,
                  isActive && styles.stdTextActive,
                ]}
              >
                {t.standard.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ================= CARDS ================= */}
      <View style={styles.grid}>
        <AcademicCard
          icon="calendar-outline"
          label="Timetable"
          onPress={() => {
            setShowNotes(false);
            setShowTimetable((p) => !p);
          }}
        />

        <AcademicCard
          icon="book-outline"
          label="Notes"
          onPress={() => {
            setShowTimetable(false);
            setShowNotes(true);
            loadTeacherNotes();
          }}
        />
      </View>

      {/* ================= TIMETABLE ================= */}
      {showTimetable && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {activeTimetable?.standard?.name} Timetable
          </Text>

          {!activeTimetable?.days?.length ? (
            <Text style={styles.muted}>No timetable</Text>
          ) : (
            activeTimetable.days.map((day: any, i: number) => (
              <View key={i} style={styles.dayBlock}>
                <View style={styles.dayHeader}>
                  <Text style={styles.ttDay}>
                    {dayLabels[day.day]}
                  </Text>
                </View>

                {day.lectures.map((lec: any, idx: number) => (
                  <View key={idx} style={styles.lectureRow}>
                    <Text style={styles.time}>
                      {lec.start_time} → {lec.end_time}
                    </Text>
                    <Text style={styles.subject}>{lec.subject}</Text>
                  </View>
                ))}
              </View>
            ))
          )}
        </View>
      )}

      {/* ================= NOTES ================= */}
      {showNotes && (
        <View style={styles.card}>
          <View style={styles.notesHeader}>
            <Text style={styles.cardTitle}>Your Notes</Text>

            <Pressable
              onPress={() => router.push("notes")}
              style={styles.uploadBtn}
            >
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.uploadText}>Upload</Text>
            </Pressable>
          </View>

          {notesLoading ? (
            <ActivityIndicator color="#6366f1" />
          ) : notes.length === 0 ? (
            <Text style={styles.muted}>No notes uploaded yet</Text>
          ) : (
            notes.map((note) => (
              <View key={note._id} style={styles.noteItem}>
                <Text style={styles.noteTitle}>{note.title}</Text>
                <Text style={styles.noteMeta}>
                  {note.subject_id?.name} • {note.standard_id?.name}
                </Text>

                <View style={styles.noteActions}>
                  <Pressable
                    onPress={() =>
                      console.log("✏ Edit note", note._id)
                    }
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color="#a5b4fc"
                    />
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      console.log("🗑 Delete note", note._id)
                    }
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color="#ef4444"
                    />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

/* ================= CARD ================= */
const AcademicCard = ({ icon, label, onPress }: any) => (
  <Pressable onPress={onPress} style={styles.academicCard}>
    <Ionicons name={icon} size={26} color="#a5b4fc" />
    <Text style={styles.cardLabel}>{label}</Text>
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
  headerCard: {
    marginTop: 50,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#020617",
    marginBottom: 16,
  },
  batchName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  subText: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 4,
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
    borderColor: "#6366f1",
  },
  stdText: {
    color: "#9ca3af",
    fontSize: 13,
  },
  stdTextActive: {
    color: "#fff",
  },
  grid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  academicCard: {
    width: "48%",
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
  },
  cardLabel: {
    color: "#fff",
    marginTop: 8,
  },
  card: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
  },
  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  muted: {
    color: "#6b7280",
    fontSize: 13,
  },
  dayBlock: {
    marginBottom: 16,
  },
  dayHeader: {
    marginBottom: 6,
  },
  ttDay: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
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
  notesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#312e81",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  uploadText: {
    color: "#fff",
    fontSize: 13,
  },
  noteItem: {
    backgroundColor: "#020617",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 10,
  },
  noteTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  noteMeta: {
    color: "#9ca3af",
    fontSize: 12,
  },
  noteActions: {
    flexDirection: "row",
    gap: 16,
    marginTop: 8,
  },
});