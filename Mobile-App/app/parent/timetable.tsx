import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useState, useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../services/API";
import * as Print from "expo-print";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

/* ================= DAY LABELS ================= */
const dayLabels: any = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

export default function ParentTimetable() {
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<any[]>([]);
  const [activeChild, setActiveChild] = useState<any>(null);
  const [timetable, setTimetable] = useState<any>(null);

  /* ================= LOAD DATA ================= */
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      const list: any[] = [];
      for (const id of parent.children || []) {
        const res = await API.get(`/admin/users/${id}`);
        if (res.data?.user) list.push(res.data.user);
      }

      setChildren(list);
      if (list.length) switchChild(list[0]);
    } catch (err) {
      console.log("❌ ParentTimetable load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const switchChild = async (child: any) => {
    setActiveChild(child);
    setTimetable(null);

    if (!child.batch_id) return;

    try {
      const ttRes = await API.get(`/timetables/batch/${child.batch_id}`);
      if (ttRes.data?.success) {
        setTimetable(ttRes.data.timetable);
      }
    } catch {
      setTimetable(null);
    }
  };

  /* ================= DOWNLOAD PDF (FIXED) ================= */
  const downloadPDF = async () => {
    try {
      if (!timetable?.days?.length) {
        Alert.alert("No timetable to download");
        return;
      }

      const html = `
        <html>
          <head>
            <style>
              body { font-family: Arial; padding: 20px; }
              h1 { text-align: center; }
              h2 { margin-top: 24px; }
              table { width: 100%; border-collapse: collapse; margin-top: 8px; }
              th, td {
                border: 1px solid #ccc;
                padding: 8px;
                font-size: 12px;
                text-align: left;
              }
              th { background: #f3f4f6; }
            </style>
          </head>
          <body>
            <h1>${activeChild.first_name}'s Timetable</h1>

            ${timetable.days
              .map(
                (day: any) => `
              <h2>${dayLabels[day.day]}</h2>
              <table>
                <tr>
                  <th>Time</th>
                  <th>Subject</th>
                  <th>Teacher</th>
                </tr>
                ${day.lectures
                  .map(
                    (lec: any) => `
                  <tr>
                    <td>${lec.start_time} - ${lec.end_time}</td>
                    <td>${lec.subject_id?.name || "-"}</td>
                    <td>${
                      lec.teacher_id
                        ? `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`
                        : "Not assigned"
                    }</td>
                  </tr>
                `
                  )
                  .join("")}
              </table>
            `
              )
              .join("")}
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      const fileName = `timetable_${activeChild.first_name}_${Date.now()}.pdf`;
      const localUri = FileSystem.documentDirectory + fileName;

      await FileSystem.copyAsync({ from: uri, to: localUri });

      /* ANDROID → DOWNLOADS */
      if (Platform.OS === "android") {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

        if (!permission.granted) return;

        const destUri =
          await FileSystem.StorageAccessFramework.createFileAsync(
            permission.directoryUri,
            fileName,
            "application/pdf"
          );

        const data = await FileSystem.readAsStringAsync(localUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        await FileSystem.writeAsStringAsync(destUri, data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        Alert.alert("Downloaded", "Timetable saved to Downloads");
        return;
      }

      /* IOS */
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(localUri);
      }
    } catch (err: any) {
      Alert.alert("Download failed", err.message);
    }
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>

        <Text style={styles.headerTitle}>Timetable</Text>

        {timetable?.days?.length && (
          <Pressable onPress={downloadPDF}>
            <Ionicons name="download-outline" size={22} color="#22c55e" />
          </Pressable>
        )}
      </View>

      {/* CHILD SWITCH */}
      <View style={styles.childSwitch}>
        {children.map((c) => (
          <Pressable
            key={c._id}
            onPress={() => switchChild(c)}
            style={[
              styles.childChip,
              activeChild?._id === c._id && styles.childChipActive,
            ]}
          >
            <Text
              style={[
                styles.childText,
                activeChild?._id === c._id && styles.childTextActive,
              ]}
            >
              {c.first_name}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* TIMETABLE */}
      {!timetable?.days?.length ? (
        <Text style={styles.muted}>Timetable not created yet</Text>
      ) : (
        timetable.days.map((day: any, i: number) => (
          <View key={i} style={styles.dayCard}>
            <Text style={styles.ttDay}>{dayLabels[day.day]}</Text>

            {day.lectures.map((lec: any, idx: number) => (
              <View key={idx} style={styles.lectureRow}>
                <Text style={styles.time}>
                  {lec.start_time} → {lec.end_time}
                </Text>
                <Text style={styles.subject}>
                  {lec.subject_id?.name}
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 50,
    marginBottom: 16,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  muted: {
    color: "#6b7280",
    fontSize: 13,
    marginTop: 20,
    textAlign: "center",
  },

  childSwitch: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  childChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  childChipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },
  childText: {
    color: "#9ca3af",
    fontSize: 13,
  },
  childTextActive: {
    color: "#fff",
  },

  dayCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 20,
  },
  ttDay: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  lectureRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#111",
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
    marginTop: 2,
  },
});