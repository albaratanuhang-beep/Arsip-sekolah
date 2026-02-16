/**
 * CHART.JS INTEGRATION
 * Setup and configure charts for dashboard
 */

/**
 * Initialize monthly archive chart
 */
async function initMonthlyChart() {
    const canvas = document.getElementById('monthlyChart');
    if (!canvas) return;

    try {
        // Get monthly stats
        const result = await getMonthlyStats();

        if (!result.success) {
            console.error('Failed to load chart data');
            return;
        }

        const monthlyData = result.data;

        // Prepare data for Chart.js
        const labels = [
            'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
            'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
        ];

        const suratMasukData = monthlyData.map(m => m.masuk);
        const suratKeluarData = monthlyData.map(m => m.keluar);

        // Create chart
        new Chart(canvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Surat Masuk',
                        data: suratMasukData,
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Surat Keluar',
                        data: suratKeluarData,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: `Statistik Arsip Tahun ${new Date().getFullYear()}`
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Chart initialization error:', error);
    }
}

console.log('✅ Charts module loaded');
