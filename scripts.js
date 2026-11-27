const records = {
  vendas: [
    { id: "#V-1048", name: "Ana Carolina Silva", date: "26/11/2026", value: 4850, status: "Pago" },
    { id: "#V-1047", name: "Comércio Oliveira", date: "26/11/2026", value: 3210, status: "Pendente" },
    { id: "#V-1046", name: "Roberto Almeida", date: "25/11/2026", value: 1275, status: "Pago" },
    { id: "#V-1045", name: "Studio Moderno", date: "25/11/2026", value: 890, status: "Pago" },
    { id: "#V-1044", name: "Fernanda Costa", date: "24/11/2026", value: 2450, status: "Atrasado" }
  ],
  produtos: [
    { id: "PR-001", name: "Notebook Pro 14", date: "42 unidades", value: 3200, status: "Disponível" },
    { id: "PR-002", name: "Monitor 27” 4K", date: "8 unidades", value: 1850, status: "Baixo" },
    { id: "PR-003", name: "Teclado Mecânico", date: "0 unidades", value: 420, status: "Esgotado" }
  ],
  clientes: []
};

const savedRecords = JSON.parse(localStorage.getItem("nexusRecords") || "null");
if (savedRecords) {
  savedRecords.forEach(record => records[record.type + "s"]?.push({
    id: record.type === "venda" ? "#V-" + record.id : record.type === "produto" ? "PR-" + record.id : "CL-" + record.id,
    name: record.name,
    date: record.type === "produto" ? "Novo item" : "26/11/2026",
    value: record.value,
    status: record.type === "cliente" ? "Ativo" : "Pendente"
  }));
}

const content = document.getElementById("content");
const pageTitles = {
  dashboard: ["Dashboard", "Visão geral do desempenho da sua empresa"],
  vendas: ["Vendas", "Acompanhe pedidos e faturamento"],
  estoque: ["Estoque", "Controle produtos e níveis de estoque"],
  clientes: ["Clientes", "Gerencie sua base de clientes"],
  financeiro: ["Financeiro", "Contas, fluxo de caixa e resultados"],
  compras: ["Compras", "Pedidos e fornecedores"],
  relatorios: ["Relatórios", "Análises e indicadores"],
  configuracoes: ["Configurações", "Preferências e dados da empresa"]
};

function money(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function pageHeader(page) {
  const [title, subtitle] = pageTitles[page];
  return `
    <div class="page-header">
      <div><h1>${title}</h1><p>${subtitle}</p></div>
      <div class="date-chip">&#128197; 26 nov - 26 nov 2026</div>
    </div>`;
}

function statusClass(status) {
  return status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function dashboard() {
  return `${pageHeader("dashboard")}
    <div class="metrics">
      ${metric("Faturamento", "R$ 84.320", "blue", "R$", "+12,5% vs. mês anterior")}
      ${metric("Despesas", "R$ 31.840", "orange", "↓", "-3,2% vs. mês anterior")}
      ${metric("Lucro líquido", "R$ 52.480", "green", "↗", "+18,7% vs. mês anterior")}
      ${metric("Pedidos", "1.248", "red", "#", "+8,2% vs. mês anterior")}
    </div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-header"><h2>Faturamento</h2><button class="panel-action">Últimos 7 dias &#8964;</button></div>
        <div class="chart">
          ${[42,68,54,82,74,92,61].map((height, i) => `<div class="bar-column"><div class="bar" style="height:${height}%"></div><span class="bar-label">${["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"][i]}</span></div>`).join("")}
        </div>
      </section>
      <section class="panel">
        <div class="panel-header"><h2>Meta mensal</h2><button class="panel-action">Detalhes</button></div>
        <div class="goal-ring"><div class="goal-ring-text"><strong>82%</strong><span>da meta atingida</span></div></div>
        <div class="goal-summary">
          <div><strong>R$ 82 mil</strong><span>Realizado</span></div>
          <div><strong>R$ 100 mil</strong><span>Meta</span></div>
        </div>
      </section>
      <section class="panel table-panel">
        <div class="panel-header"><h2>Vendas recentes</h2><button class="panel-action" data-go="vendas">Ver todas</button></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Valor</th><th>Status</th></tr></thead>
            <tbody>${records.vendas.slice(0,5).map(saleRow).join("")}</tbody>
          </table>
        </div>
      </section>
    </div>`;
}

function metric(title, value, color, icon, change) {
  const negative = change.startsWith("-");
  return `<article class="metric-card">
    <div class="metric-top"><span class="metric-title">${title}</span><span class="metric-icon ${color}">${icon}</span></div>
    <div class="metric-value">${value}</div>
    <div class="metric-change ${negative ? "negative" : ""}"><strong>${change.split(" ")[0]}</strong> ${change.split(" ").slice(1).join(" ")}</div>
  </article>`;
}

function saleRow(row) {
  const initials = row.name.split(" ").slice(0,2).map(word => word[0]).join("").toUpperCase();
  return `<tr><td><strong>${row.id}</strong></td><td><div class="client-cell"><span class="mini-avatar">${initials}</span>${row.name}</div></td><td>${row.date}</td><td><strong>${money(row.value)}</strong></td><td><span class="status ${statusClass(row.status)}">${row.status}</span></td></tr>`;
}

function listPage(page) {
  let headers = "", rows = "";
  if (page === "estoque") {
    headers = "<th>Código</th><th>Produto</th><th>Disponibilidade</th><th>Preço</th><th>Status</th>";
    rows = records.produtos.map(item => `<tr><td><strong>${item.id}</strong></td><td>${item.name}</td><td>${item.date}</td><td><strong>${money(item.value)}</strong></td><td><span class="status ${statusClass(item.status)}">${item.status}</span></td></tr>`).join("");
  } else if (page === "vendas") {
    headers = "<th>Pedido</th><th>Cliente</th><th>Data</th><th>Valor</th><th>Status</th>";
    rows = records.vendas.map(saleRow).join("");
  } else if (page === "clientes") {
    headers = "<th>Cliente</th><th>Contato</th><th>Última compra</th><th>Limite</th><th>Status</th>";
    rows = records.clientes.length ? records.clientes.map((row, i) => `<tr><td><strong>${row.id}</strong></td><td>${row.name}</td><td>${row.date}</td><td>${money(row.value)}</td><td><span class="status ativo">Ativo</span></td></tr>`).join("") : '<tr><td colspan="5"><div class="empty-state">Nenhum cliente cadastrado. Use “Novo registro” para adicionar.</div></td></tr>';
  } else {
    return `${pageHeader(page)}
      <div class="generic-grid">
        ${genericCard("Receitas do período", "R$ 84.320", "Entradas confirmadas")}
        ${genericCard("Contas a pagar", "R$ 18.640", "Próximos 30 dias")}
        ${genericCard("Contas a receber", "R$ 24.920", "Saldo pendente")}
      </div>
      <section class="panel" style="margin-top:16px"><div class="panel-header"><h2>Movimentações recentes</h2><button class="panel-action">Exportar</button></div><div class="empty-state">Os dados de ${pageTitles[page][0].toLowerCase()} aparecerão aqui.</div></section>`;
  }
  return `${pageHeader(page)}<section class="panel"><div class="panel-header"><h2>Lista de ${pageTitles[page][0]}</h2><button class="panel-action">Filtrar &#9776;</button></div><div class="table-wrap"><table class="data-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

function genericCard(title, value, subtitle) {
  return `<article class="panel generic-card"><p>${title}</p><div class="metric-value">${value}</div><span class="metric-change">${subtitle}</span></article>`;
}

function render(page) {
  content.innerHTML = page === "dashboard" ? dashboard() : listPage(page);
  document.querySelectorAll(".nav-item[data-page]").forEach(item => item.classList.toggle("active", item.dataset.page === page));
  document.querySelectorAll(".panel-action[data-go]").forEach(button => button.addEventListener("click", () => render(button.dataset.go)));
  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav-item[data-page]").forEach(item => item.addEventListener("click", () => render(item.dataset.page)));

const modal = document.getElementById("modalBackdrop");
const recordForm = document.getElementById("recordForm");
const recordType = document.getElementById("recordType");

function openModal() { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.getElementById("recordName").focus(); }
function closeModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); recordForm.reset(); }

document.getElementById("newRecordButton").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

recordType.addEventListener("change", () => {
  document.getElementById("valueField").style.display = recordType.value === "cliente" ? "none" : "flex";
});

recordForm.addEventListener("submit", event => {
  event.preventEvent?.();
  event.preventDefault();
  const type = recordType.value;
  const name = document.getElementById("recordName").value.trim();
  const rawValue = document.getElementById("recordValue").value.replace(/\D/g, "");
  const value = rawValue ? Number(rawValue) / (document.getElementById("recordValue").value.includes(",") ? 100 : 1) : 0;
  if (!name) return;

  const id = Math.floor(1000 + Math.random() * 9000);
  const collection = type === "venda" ? "vendas" : type === "produto" ? "produtos" : "clientes";
  records[collection].unshift({
    id: type === "venda" ? "#" + id : type === "produto" ? "PR-" + id : "CL-" + id,
    name,
    date: type === "produto" ? "Novo item" : "26/11/2026",
    value,
    status: type === "produto" ? "Disponível" : type === "cliente" ? "Ativo" : "Pendente"
  });

  const saved = JSON.parse(localStorage.getItem("nexusRecords") || "[]");
  saved.unshift({ type, name, value, id });
  localStorage.setItem("nexusRecords", JSON.stringify(saved));
  closeModal();
  showToast("Registro salvo com sucesso");
  render(type === "produto" ? "estoque" : type === "cliente" ? "clientes" : "vendas");
});

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("globalSearch").addEventListener("keydown", event => {
  if (event.key === "Enter") showToast("Buscando por: " + event.target.value);
});
document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventEvent?.();
    event.preventDefault();
    document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape") closeModal();
});

render("dashboard");
