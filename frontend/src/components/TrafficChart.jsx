import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// Traffic Chart - shows speed history for a road
function TrafficChart({ road }) {
  const chartRef = useRef(null);

  // Filter to last 1 hour of data
  const getRecentHistory = () => {
    if (!road?.history?.length) return [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    return road.history.filter(h => new Date(h.timestamp).getTime() > oneHourAgo);
  };

  const recentHistory = getRecentHistory();

  // Prepare chart data
  const labels = recentHistory.map(h => 
    new Date(h.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );
  const speeds = recentHistory.map(h => h.speed);

  const data = {
    labels,
    datasets: [{
      label: 'Speed (km/h)',
      data: speeds,
      borderColor: '#f97316',
      backgroundColor: 'rgba(249, 115, 22, 0.1)',
      borderWidth: 3,
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#f97316',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointHoverRadius: 6,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#1e293b',
        bodyColor: '#64748b',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (items) => `Time: ${items[0].label}`,
          label: (ctx) => {
            const speed = ctx.parsed.y;
            const status = speed >= 40 ? 'Smooth' : speed >= 20 ? 'Moderate' : 'Heavy';
            return [`Speed: ${speed} km/h`, `Status: ${status}`];
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 11 }, maxRotation: 45 },
      },
      y: {
        min: 0,
        max: 80,
        grid: { color: '#f1f5f9' },
        ticks: { color: '#94a3b8', font: { size: 11 }, stepSize: 20, callback: (v) => `${v} km/h` },
      },
    },
  };

  // Empty state
  if (!recentHistory.length) {
    return (
      <div className="h-[300px] flex items-center justify-center bg-slate-50 rounded-none">
        <div className="text-center">
          <span className="text-4xl mb-3 block">📊</span>
          <p className="text-slate-500">No history data available yet</p>
          <p className="text-slate-400 text-sm mt-1">Data will appear as traffic is simulated</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[300px]">
      <Line ref={chartRef} data={data} options={options} />
    </div>
  );
}

export default TrafficChart;
