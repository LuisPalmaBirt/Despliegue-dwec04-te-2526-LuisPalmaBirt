let grafico = null; // referencia global para no crear duplicados

export function dibujarGrafico(anios, lectores) {
  const graficoElemento = document.getElementById("grafico-lectores");

  if (grafico) grafico.destroy(); // evita duplicados

  grafico = new Chart(graficoElemento, {
    type: "line",
    data: {
      labels: anios,
      datasets: [{
        label: "Lectores por anio",
        data: lectores,
        borderWidth: 2,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      interaction: { mode: "nearest", intersect: false },
      plugins: { tooltip: { enabled: true } },
      scales: { y: { beginAtZero: true } }
    }
  });
}
