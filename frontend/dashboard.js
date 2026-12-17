let monthlyChart = null;
let categoryChart = null;

function formatDashboardRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(Number(amount || 0));
}

async function loadDashboard() {
    try {
        const result = await callApi('/api/dashboard/summary.php');

        if (!result.success) {
            throw new Error(result.message || 'Gagal mengambil data dashboard');
        }

        const data = result.data;

        document.getElementById('total-balance').textContent =
            formatDashboardRupiah(data.total_balance);

        document.getElementById('total-income').textContent =
            formatDashboardRupiah(data.total_income);

        document.getElementById('total-expense').textContent =
            formatDashboardRupiah(data.total_expense);

        renderMonthlyChart(data.per_month || []);
        renderCategoryChart(data.per_category || []);

    } catch (error) {
        showToast(error.message, 'error');
    }
}

function renderMonthlyChart(months) {
    const labels = months.map(item => {
        const parts = item.month.split('-');
        const date = new Date(Number(parts[0]), Number(parts[1]) - 1);
        return date.toLocaleDateString('id-ID', {
            month: 'short',
            year: 'numeric'
        });
    });

    const incomes = months.map(item => Number(item.income));
    const expenses = months.map(item => Number(item.expense));

    const ctx = document.getElementById('monthly-chart');

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomes,
                    backgroundColor: '#83b99b',
                    borderRadius: 6
                },
                {
                    label: 'Expenses',
                    data: expenses,
                    backgroundColor: '#e58d8d',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' +
                                formatDashboardRupiah(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'Rp' + Number(value).toLocaleString('id-ID');
                        }
                    }
                }
            }
        }
    });
}

function renderCategoryChart(categories) {
    const expenses = categories.filter(item => item.type === 'expense');

    const labels = expenses.map(item => item.name);
    const values = expenses.map(item => Number(item.total));

    const ctx = document.getElementById('category-chart');

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#8d78b7',
                    '#e58d8d',
                    '#83b99b',
                    '#e9c477',
                    '#83a9c9',
                    '#c49abf',
                    '#a6a6a6'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' +
                                formatDashboardRupiah(context.raw);
                        }
                    }
                }
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof requireLogin === 'function') requireLogin();

    loadDashboard();
});