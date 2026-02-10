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
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import API from "../../services/API";

/* ================= DAY LABELS ================= */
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

  /* ================= PDF DOWNLOAD (LIKE NOTES) ================= */
  const downloadPDF = async () => {
    try {
      if (!timetable?.days?.length) {
        Alert.alert("No timetable to download");
        return;
      }

      /* ---------- HTML TEMPLATE ---------- */
      const html = `
        <html>
          <head>
            <style>
              body {
                font-family: Arial;
                padding: 20px;
              }
              h1 {
                text-align: center;
              }
              h2 {
                margin-top: 24px;
                color: #333;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 8px;
              }
              th, td {
                border: 1px solid #ccc;
                padding: 8px;
                font-size: 12px;
                text-align: left;
              }
              th {
                background: #f3f4f6;
              }
            </style>
          </head>
          <body>
            <h1>Class Timetable</h1>

            ${timetable.days
              .map(
                (day: any) => `
              <h2>${dayLabels[day.day] || day.day}</h2>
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

      /* ---------- CREATE PDF ---------- */
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      const fileName = `timetable_${Date.now()}.pdf`;
      const localUri = FileSystem.documentDirectory + fileName;

      await FileSystem.copyAsync({
        from: uri,
        to: localUri,
      });

      /* ---------- ANDROID → DOWNLOADS ---------- */
      if (Platform.OS === "android") {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

        if (!permission.granted) {
          Alert.alert("Permission denied");
          return;
        }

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

      /* ---------- IOS → FILES ---------- */
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(localUri);
      } else {
        Alert.alert("Downloaded", "Saved locally");
      }
    } catch (err: any) {
      console.log("PDF DOWNLOAD ERROR:", err);
      Alert.alert("Download failed", err.message);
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

        {timetable?.days?.length && (
          <Pressable onPress={downloadPDF}>
            <Ionicons
              name="download-outline"
              size={22}
              color="#22c55e"
            />
          </Pressable>
        )}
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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