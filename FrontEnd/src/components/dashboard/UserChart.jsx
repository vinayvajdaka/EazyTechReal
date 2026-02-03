import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const UserChart = ({ students, teachers, parents }) => {
  const data = {
    labels: ["Students", "Teachers", "Parents"],
    datasets: [
      {
        data: [students, teachers, parents],
        backgroundColor: ["#6366f1", "#22c55e", "#f59e0b"],
        borderWidth: 0,
      },
    ],
  };

  return <Doughnut data={data} />;
};

export default UserChart;