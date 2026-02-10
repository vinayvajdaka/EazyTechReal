import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import API from "../../services/API";
import RazorpayWebView from "./RazorPayWebview";
import { Ionicons } from "@expo/vector-icons";
/* ✅ ADDED FOR RECEIPT */
import * as Print from "expo-print";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { router } from "expo-router";

export default function ParentFees() {
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [children, setChildren] = useState([]);
  const [activeChild, setActiveChild] = useState(null);
  const [fee, setFee] = useState(null);

  const [showRazorpay, setShowRazorpay] = useState(false);
  const [razorpayOrder, setRazorpayOrder] = useState(null);

  /* ================= LOAD CHILDREN ================= */
  useFocusEffect(
    useCallback(() => {
      fetchChildren();
    }, [])
  );

  const fetchChildren = async () => {
    try {
      setLoading(true);

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      const list = [];
      for (const childId of parent.children) {
        const res = await API.get(`/admin/users/${childId}`);
        if (res.data?.user) list.push(res.data.user);
      }

      setChildren(list);
      if (list.length > 0) loadFee(list[0]);
    } catch (err) {
      console.log("❌ ParentFees error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOAD FEE ================= */
  const loadFee = async (child) => {
    try {
      setActiveChild(child);
      setFee(null);

      const res = await API.get(`/fees/student/${child._id}`);
      if (res.data?.success) setFee(res.data.fee);
    } catch (err) {
      console.log("❌ Fetch fee error:", err);
    }
  };

  /* ================= PAY FEES ================= */
  const payFees = async () => {
    if (!fee) return;

    const remaining = fee.total_amount - fee.paid_amount;
    if (remaining <= 0) {
      Alert.alert("Fees already paid");
      return;
    }

    try {
      setPaying(true);

      const orderRes = await API.post("/fees/razorpay/order", {
        student_fee_id: fee._id,
        amount: remaining,
      });

      if (!orderRes.data?.order?.id) {
        throw new Error("Order ID missing");
      }

      setRazorpayOrder({
        id: orderRes.data.order.id,
        amount: remaining,
      });

      setShowRazorpay(true);
    } catch (err) {
      Alert.alert("Error", "Unable to initiate payment");
    } finally {
      setPaying(false);
    }
  };

  /* ================= DOWNLOAD RECEIPT (✅ NEW) ================= */
  const downloadReceipt = async () => {
    if (!fee || fee.status !== "paid") return;

    try {
      const html = `
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 24px;
                color: #111;
              }
              .header {
                text-align: center;
                border-bottom: 2px solid #6366f1;
                padding-bottom: 10px;
                margin-bottom: 20px;
              }
              .header h1 {
                margin: 0;
                font-size: 20px;
              }
              .header p {
                margin: 4px 0 0;
                font-size: 12px;
                color: #555;
              }
              .section {
                margin-bottom: 14px;
              }
              .label {
                font-size: 12px;
                color: #555;
              }
              .value {
                font-size: 14px;
                font-weight: bold;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 16px;
              }
              th, td {
                border: 1px solid #ccc;
                padding: 8px;
                font-size: 12px;
              }
              th {
                background: #f3f4f6;
              }
              .status {
                display: inline-block;
                padding: 4px 12px;
                background: #dcfce7;
                color: #166534;
                border-radius: 999px;
                font-size: 12px;
                font-weight: bold;
              }
              .footer {
                position: fixed;
                bottom: 20px;
                left: 0;
                right: 0;
                text-align: center;
                font-size: 10px;
                color: #777;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Jacky Group Tuition Classes</h1>
              <p>Fee Payment Receipt</p>
            </div>

            <div class="section">
              <div class="label">Student Name</div>
              <div class="value">${activeChild.first_name}</div>
            </div>

            <div class="section">
              <div class="label">Standard</div>
              <div class="value">${fee.standard_id?.name}</div>
            </div>

            <table>
              <tr>
                <th>Total Fees</th>
                <th>Paid Amount</th>
                <th>Status</th>
              </tr>
              <tr>
                <td>₹ ${fee.total_amount}</td>
                <td>₹ ${fee.paid_amount}</td>
                <td><span class="status">PAID</span></td>
              </tr>
            </table>

            <div class="footer">
              Generated on ${new Date().toLocaleDateString()} • System Generated Receipt
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });

      const fileName = `Fee_Receipt_${Date.now()}.pdf`;
      const localUri = FileSystem.documentDirectory + fileName;

      await FileSystem.copyAsync({ from: uri, to: localUri });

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

        Alert.alert("Downloaded", "Receipt saved to Downloads");
        return;
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(localUri);
      }
    } catch (err) {
      Alert.alert("Download failed", "Unable to generate receipt");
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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable><Text>Back</Text>
        <Text style={styles.title}>Fees & Payments</Text>
        <Text style={styles.subtitle}>
          View and manage your child’s fees
        </Text>
      </View>

      {/* CHILD SWITCH */}
      <View style={styles.childSwitch}>
        {children.map((c) => (
          <Pressable
            key={c._id}
            onPress={() => loadFee(c)}
            style={[
              styles.childChip,
              activeChild?._id === c._id && styles.childChipActive,
            ]}
          >
            <Text style={styles.childText}>{c.first_name}</Text>
          </Pressable>
        ))}
      </View>

      {!fee ? (
        <Text style={styles.empty}>No fee structure found</Text>
      ) : (
        <View style={styles.card}>
          <Text style={styles.std}>{fee.standard_id?.name}</Text>

          <Row label="Total Fees" value={`₹${fee.total_amount}`} />
          <Row label="Paid" value={`₹${fee.paid_amount}`} color="#22c55e" />
          <Row
            label="Remaining"
            value={`₹${fee.total_amount - fee.paid_amount}`}
            color="#ef4444"
          />

          <View
            style={[
              styles.status,
              fee.status === "paid" ? styles.paid : styles.unpaid,
            ]}
          >
            <Text style={styles.statusText}>
              {fee.status.toUpperCase()}
            </Text>
          </View>

          {/* ✅ DOWNLOAD RECEIPT BUTTON */}
          {fee.status === "paid" && (
            <Pressable style={styles.payBtn} onPress={downloadReceipt}>
              <Text style={styles.payText}>Download Receipt</Text>
            </Pressable>
          )}

          {fee.status !== "paid" && (
            <Pressable
              style={styles.payBtn}
              onPress={payFees}
              disabled={paying}
            >
              {paying ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.payText}>Pay Fees</Text>
              )}
            </Pressable>
          )}
        </View>
      )}

      {/* RAZORPAY */}
      {showRazorpay && razorpayOrder && (
        <RazorpayWebView
          visible={showRazorpay}
          orderId={razorpayOrder.id}
          amount={razorpayOrder.amount}
          onClose={() => setShowRazorpay(false)}
          onSuccess={async (data) => {
            await API.post("/fees/razorpay/verify", {
              razorpay_order_id: razorpayOrder.id,
              razorpay_payment_id: data.razorpay_payment_id,
            });

            Alert.alert("Payment Successful ✅");
            setShowRazorpay(false);
            loadFee(activeChild);
          }}
        />
      )}
    </ScrollView>
  );
}

/* ================= SMALL ROW ================= */
const Row = ({ label, value, color = "#fff" }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={[styles.rowValue, { color }]}>{value}</Text>
  </View>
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
    paddingHorizontal: 18,
  },

  header: {
    marginTop: 54,
    marginBottom: 18,
  },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
  },

  subtitle: {
    color: "#9ca3af",
    fontSize: 14,
    marginTop: 6,
  },

  childSwitch: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
    flexWrap: "wrap",
  },

  childChip: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1f2933",
    backgroundColor: "#020617",
  },

  childChipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },

  childText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 30,
  },

  std: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 14,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },

  rowLabel: {
    color: "#9ca3af",
    fontSize: 13,
  },

  rowValue: {
    fontSize: 14,
    fontWeight: "600",
  },

  status: {
    marginTop: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignSelf: "flex-start",
  },

  paid: {
    backgroundColor: "rgba(34,197,94,0.18)",
  },

  unpaid: {
    backgroundColor: "rgba(239,68,68,0.18)",
  },

  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  payBtn: {
    marginTop: 22,
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#6366f1",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },

  payText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },

  empty: {
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 60,
    fontSize: 14,
  },
});