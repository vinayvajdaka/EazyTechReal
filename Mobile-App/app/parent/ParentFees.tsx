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
import { useFocusEffect } from "expo-router";
import API from "../../services/API";
import RazorpayWebView from "./RazorPayWebview";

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
      console.log("🟡 Creating Razorpay order");

      const orderRes = await API.post("/fees/razorpay/order", {
        student_fee_id: fee._id,
        amount: remaining,
      });

      console.log("🟢 Order created:", orderRes.data);

      if (!orderRes.data?.order?.id) {
        throw new Error("Order ID missing");
      }

      setRazorpayOrder({
        id: orderRes.data.order.id,
        amount: remaining,
      });

      setShowRazorpay(true);
    } catch (err) {
      console.log("❌ Payment init error:", err);
      Alert.alert("Error", "Unable to initiate payment");
    } finally {
      setPaying(false);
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

          <View style={[styles.status, fee.status === "paid" ? styles.paid : styles.unpaid]}>
            <Text style={styles.statusText}>{fee.status.toUpperCase()}</Text>
          </View>

          {fee.status !== "paid" && (
            <Pressable style={styles.payBtn} onPress={payFees} disabled={paying}>
              {paying ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.payText}>Pay Fees</Text>
              )}
            </Pressable>
          )}
        </View>
      )}

      {/* 🔥 RAZORPAY */}
      {showRazorpay && razorpayOrder && (
        <RazorpayWebView
          visible={showRazorpay}
          orderId={razorpayOrder.id}
          amount={razorpayOrder.amount}
          onClose={() => setShowRazorpay(false)}
          onSuccess={async (data) => {
            console.log("✅ Payment success:", data);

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

/* ================= SMALL ================= */
const Row = ({ label, value, color = "#fff" }) => (
  <View style={styles.row}>
    <Text>{label}</Text>
    <Text style={{ color }}>{value}</Text>
  </View>
);

    const styles = StyleSheet.create({
    /* ================= BASE ================= */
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
        paddingTop: 16,
    },

    /* ================= CHILD SWITCH ================= */
    childSwitch: {
        flexDirection: "row",
        gap: 10,
        marginTop: 42,
        marginBottom: 18,
    },

    childChip: {
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: "#1f2933",
        backgroundColor: "rgba(255,255,255,0.03)",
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

    /* ================= CARD ================= */
    card: {
        backgroundColor: "#020617",
        borderRadius: 18,
        padding: 20,
        borderWidth: 1,
        borderColor: "#111",
        marginBottom: 30,
    },

    std: {
        color: "#a5b4fc",
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 12,
    },

    /* ================= ROW ================= */
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 7,
    },

    /* ================= STATUS ================= */
    status: {
        marginTop: 14,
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
        letterSpacing: 0.5,
    },

    /* ================= PAY BUTTON ================= */
    payBtn: {
        marginTop: 20,
        backgroundColor: "#6366f1",
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: "center",
        shadowColor: "#6366f1",
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 5,
    },

    payText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "600",
        letterSpacing: 0.3,
    },

    /* ================= EMPTY ================= */
    empty: {
        color: "#9ca3af",
        textAlign: "center",
        marginTop: 60,
        fontSize: 14,
    },
    });