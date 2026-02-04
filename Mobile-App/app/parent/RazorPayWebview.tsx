import { Modal, Alert } from "react-native";
import { WebView } from "react-native-webview";

export default function RazorpayWebView({
  visible,
  orderId,
  amount,
  onSuccess,
  onClose,
}) {
  if (!visible) return null;

  const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  </head>
  <body>
    <h3>Loading Payment...</h3>

    <script>
      document.addEventListener("DOMContentLoaded", function () {
        if (!window.Razorpay) {
          window.ReactNativeWebView.postMessage(
            JSON.stringify({ error: "Razorpay SDK not loaded" })
          );
          return;
        }

        var options = {
          key: "rzp_test_SBxZ8BPRS49i40",
          amount: ${amount * 100},
          currency: "INR",
          name: "EazyTech Tuition",
          description: "Fees Payment",
          order_id: "${orderId}",
          handler: function (response) {
            window.ReactNativeWebView.postMessage(
              JSON.stringify({ success: true, data: response })
            );
          },
          modal: {
            ondismiss: function () {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ cancelled: true })
              );
            }
          }
        };

        try {
          var rzp = new Razorpay(options);
          rzp.open();
        } catch (e) {
          window.ReactNativeWebView.postMessage(
            JSON.stringify({ error: e.message })
          );
        }
      });
    </script>
  </body>
</html>
`;

  return (
    <Modal visible transparent animationType="slide">
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event) => {
          console.log("📩 WebView message:", event.nativeEvent.data);
          const msg = JSON.parse(event.nativeEvent.data);

          if (msg.cancelled) {
            Alert.alert("Payment Cancelled");
            onClose();
            return;
          }

          if (msg.error) {
            Alert.alert("Payment Error", msg.error);
            onClose();
            return;
          }

          if (msg.success) {
            onSuccess(msg.data);
          }
        }}
      />
    </Modal>
  );
}