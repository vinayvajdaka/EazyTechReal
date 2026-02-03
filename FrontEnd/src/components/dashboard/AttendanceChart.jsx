import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const AttendanceChart = ({ avg = 0, below75 = 0 }) => {
  const data = {
    labels: ["Average %", "Below 75%"],
    datasets: [
      {
        label: "Attendance Health", // ✅ THIS FIXES `undefined`
        data: [avg, below75],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderRadius: 8,
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        labels: {
          color: "#9ca3af", // matches your dark UI
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#9ca3af" },
      
      },
      y: {
        ticks: { color: "#9ca3af" },
        
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default AttendanceChart;