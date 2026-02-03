import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip
);

const AttendanceChart = ({ avg, below75 }) => {
  const data = {
    labels: ["Average %", "Below 75%"],
    datasets: [
      {
        data: [avg, below75],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderRadius: 8,
      },
    ],
  };

  return <Bar data={data} />;
};

export default AttendanceChart;