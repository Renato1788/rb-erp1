const records = {
  vendas: [
    { id: "#V-1048", name: "Ana Carolina Silva", date: "28/11/2026", value: 4850, status: "Pago" },
    { id: "#V-1047", name: "Comércio Oliveira", date: "28/11/2026", value: 3210, status: "Pendente" },
    { id: "#V-1046", name: "Roberto Almeida", date: "27/11/2026", value: 1275, status: "Pago" },
    { id: "#V-1045", name: "Studio Moderno", date: "26/11/2026", value: 890, status: "Pago" },
    { id: "#V-1044", name: "Fernanda Costa", date: "25/11/2026", value: 2450, status: "Atrasado" }
  ],
  produtos: [
    { id: "PR-001", name: "Notebook Pro 14", quantity: 42, value: 3200, status: "Disponível" },
    { id: "PR-002", name: "Monitor 27” 4K", quantity: 8, value: 1850, status: "Baixo" },
    { id: "PR-003", name: "Teclado Mecânico", quantity: 0, value: 420, status: "Esgotado" }
  ],
  clientes: []
};

const storageKey = "rbErpRecords";
const savedRecords = loadSavedRecords();
savedRecords.forEach(record => {
  const collection = record.type === "venda" ? "vendas" : record.type === "produto" ? "produtos" : "clientes";
  records[collection].push({
    id: record.type === "venda" ? "#V-" + record.id : record.type === "produto" ? "PR-" + record.id : "CL-" + record.id,
    name: record.name,
    date: record.date || today(),
    value: Number(record.value) || 0,
    quantity: Number(record.quantity) || 0,
    contact: record.contact || "",
    status: record.status || (record.type === "cliente" ? "Ativo" : record.type === "produto" ? "Disponível" : "Pendente")
  });
});

const content = document.getElementById("content");
let currentPage = "dashboard";
let statusFilter = "todos";
let searchQuery = "";
const pageTitles = {
  dashboard: ["Dashboard", "Visão geral do desempenho da sua empresa"],
  vendas: ["Vendas", "Acompanhe pedidos e faturamento"],
  estoque: ["Estoque", "Controle produtos e níveis de estoque"],
  clientes: ["Clientes", "Gerencie sua base de clientes"],
  financeiro: ["Financeiro", "Contas, fluxo de caixa e resultados"],
  compras: ["Compras", "Pedidos e fornecedores"],
  relatorios: ["Relatórios", "Análises e indicadores"],
  configuracoes: ["Configurações", "Preferências e dados da empresa"],
  busca: ["Resultados da busca", "Pesquise vendas, produtos e clientes"]
};

function loadSavedRecords() {
  let stored;
  try {
    stored = localStorage.getItem(storageKey);
    if (stored === null) stored = localStorage.getItem("nexusRecords");
  } catch (error) {
    showToast("Não foi possível acessar os dados salvos neste navegador.");
    return [];
  }
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new TypeError("Formato de dados inválido");
    return parsed.filter(record =>
      record && ["venda", "produto", "cliente"].includes(record.type) &&
      typeof record.name === "string" && record.name.trim()
    );
  } catch (error) {
    showToast("Os registros salvos estão inválidos. Os dados iniciais continuam disponíveis.");
    return [];
  }
}

function today() {
  return new Date().toLocaleDateString("pt-BR");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function money(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function pageHeader(page) {
  const [title, subtitle] = pageTitles[page];
  return `
    <div class="page-header">
      <div><h1>${title}</h1><p>${subtitle}</p></div>
      <div class="date-chip">&#128197; ${escapeHtml(today())}</div>
    </div>`;
}

function statusClass(status) {
  const normalized = String(status || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return ["pago", "pendente", "atrasado", "disponivel", "baixo", "esgotado", "ativo"].includes(normalized)
    ? normalized
    : "pendente";
}

function dashboard() {
  const revenue = records.vendas.reduce((sum, sale) => sum + Number(sale.value || 0), 0);
  const lowStock = records.produtos.filter(product => Number(product.quantity || 0) <= 10).length;
  const target = 100000;
  const goalPercent = Math.min(100, Math.round(revenue / target * 100));
  const chartDays = getChartDays();
  return `${pageHeader("dashboard")}
    <div class="metrics">
      ${metric("Vendas registradas", money(revenue), "blue", "R$", `${records.vendas.length} pedidos no sistema`)}
      ${metric("Vendas pendentes", String(records.vendas.filter(sale => sale.status !== "Pago").length), "orange", "!", "Aguardando recebimento")}
      ${metric("Produtos com estoque baixo", String(lowStock), "red", "!", "10 unidades ou menos")}
      ${metric("Clientes cadastrados", String(records.clientes.length), "green", "◎", "Base de clientes")}
    </div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-header"><h2>Faturamento</h2><span class="chart-range">Últimos 7 dias</span></div>
        <div class="chart">
          ${chartDays.map(day => `<div class="bar-column" title="${money(day.value)}"><div class="bar" style="height:${day.height}%"></div><span class="bar-label">${day.label}</span></div>`).join("")}
        </div>
      </section>
      <section class="panel">
        <div class="panel-header"><h2>Meta de vendas</h2><button class="panel-action" data-go="vendas">Ver vendas</button></div>
        <div class="goal-ring" style="background:conic-gradient(var(--blue) 0 ${goalPercent}%, #edf0f5 ${goalPercent}% 100%)"><div class="goal-ring-text"><strong>${goalPercent}%</strong><span>da meta atingida</span></div></div>
        <div class="goal-summary">
          <div><strong>${money(revenue)}</strong><span>Registrado</span></div>
          <div><strong>${money(target)}</strong><span>Meta</span></div>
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

function getChartDays() {
  const todayDate = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(todayDate);
    date.setDate(todayDate.getDate() - (6 - index));
    const label = date.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
    const key = date.toLocaleDateString("pt-BR");
    const value = records.vendas.filter(sale => sale.date === key)
      .reduce((sum, sale) => sum + Number(sale.value || 0), 0);
    return { label: label.slice(0, 3), value };
  });
  const max = Math.max(1, ...days.map(day => day.value));
  return days.map(day => ({ ...day, height: day.value ? Math.max(8, Math.round(day.value / max * 92)) : 0 }));
}

function metric(title, value, color, icon, change) {
  const negative = change.startsWith("-");
  return `<article class="metric-card">
    <div class="metric-top"><span class="metric-title">${escapeHtml(title)}</span><span class="metric-icon ${color}">${escapeHtml(icon)}</span></div>
    <div class="metric-value">${escapeHtml(value)}</div>
    <div class="metric-change ${negative ? "negative" : ""}">${escapeHtml(change)}</div>
  </article>`;
}

function saleRow(row) {
  const initials = escapeHtml(row.name.split(" ").slice(0,2).map(word => word[0]).join("").toUpperCase());
  return `<tr><td><strong>${escapeHtml(row.id)}</strong></td><td><div class="client-cell"><span class="mini-avatar">${initials}</span>${escapeHtml(row.name)}</div></td><td>${escapeHtml(row.date)}</td><td><strong>${money(row.value)}</strong></td><td><span class="status ${statusClass(row.status)}">${escapeHtml(row.status)}</span></td></tr>`;
}

function listPage(page) {
  let headers = "", collection = [];
  if (page === "estoque") {
    headers = "<th>Código</th><th>Produto</th><th>Disponibilidade</th><th>Preço</th><th>Status</th>";
    collection = records.produtos;
  } else if (page === "vendas") {
    headers = "<th>Pedido</th><th>Cliente</th><th>Data</th><th>Valor</th><th>Status</th>";
    collection = records.vendas;
  } else if (page === "clientes") {
    headers = "<th>Código</th><th>Cliente</th><th>Contato</th><th>Cadastro</th><th>Status</th>";
    collection = records.clientes;
  } else {
    if (page === "financeiro") return financePage();
    return emptyModulePage(page);
  }
  const filtered = collection.filter(item =>
    statusFilter === "todos" || statusClass(item.status) === statusFilter
  );
  const rows = page === "vendas" ? filtered.map(saleRow).join("") :
    page === "estoque" ? filtered.map(item => `<tr><td><strong>${escapeHtml(item.id)}</strong></td><td>${escapeHtml(item.name)}</td><td>${Number(item.quantity || 0)} unidades</td><td><strong>${money(item.value)}</strong></td><td><span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td></tr>`).join("") :
    filtered.map(row => `<tr><td><strong>${escapeHtml(row.id)}</strong></td><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.contact || "—")}</td><td>${escapeHtml(row.date)}</td><td><span class="status ativo">Ativo</span></td></tr>`).join("");
  const emptyMessage = page === "clientes" ? "Nenhum cliente cadastrado." : "Nenhum registro corresponde ao filtro.";
  return `${pageHeader(page)}<section class="panel">
    <div class="panel-header"><h2>Lista de ${pageTitles[page][0]}</h2>
      <div class="table-actions">
        <select class="table-filter" id="statusFilter" aria-label="Filtrar por status">
          ${statusOptions(page)}
        </select>
        <button class="secondary-button export-button" id="exportCsv">Exportar CSV</button>
      </div>
    </div>
    <div class="table-wrap"><table class="data-table"><thead><tr>${headers}</tr></thead><tbody>${rows || `<tr><td colspan="5"><div class="empty-state">${emptyMessage}</div></td></tr>`}</tbody></table></div>
  </section>`;
}

function statusOptions(page) {
  const options = page === "estoque"
    ? [["disponivel", "Disponível"], ["baixo", "Baixo"], ["esgotado", "Esgotado"]]
    : page === "vendas"
      ? [["pago", "Pago"], ["pendente", "Pendente"], ["atrasado", "Atrasado"]]
      : [["ativo", "Ativo"]];
  return `<option value="todos">Todos os status</option>${options.map(([value, label]) => `<option value="${value}" ${statusFilter === value ? "selected" : ""}>${label}</option>`).join("")}`;
}

function financePage() {
  const received = records.vendas.filter(sale => sale.status === "Pago").reduce((sum, sale) => sum + Number(sale.value || 0), 0);
  const pending = records.vendas.filter(sale => sale.status !== "Pago").reduce((sum, sale) => sum + Number(sale.value || 0), 0);
  const movements = records.vendas.slice(0, 5).map(saleRow).join("");
  return `${pageHeader("financeiro")}
    <div class="generic-grid">
      ${genericCard("Recebido", money(received), "Vendas com status pago")}
      ${genericCard("A receber", money(pending), "Vendas pendentes ou atrasadas")}
      ${genericCard("Vendas registradas", money(received + pending), `${records.vendas.length} movimentações`)}
    </div>
    <section class="panel" style="margin-top:16px"><div class="panel-header"><h2>Movimentações de vendas</h2><button class="secondary-button export-button" id="exportCsv">Exportar CSV</button></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Valor</th><th>Status</th></tr></thead><tbody>${movements}</tbody></table></div>
    </section>`;
}

function emptyModulePage(page) {
  const messages = {
    compras: "Registre compras e fornecedores para acompanhar pedidos de entrada.",
    relatorios: "Os relatórios serão gerados a partir dos dados cadastrados no sistema.",
    configuracoes: "As preferências da empresa poderão ser configuradas nesta área."
  };
  return `${pageHeader(page)}<section class="panel empty-module"><div class="empty-icon">&#9638;</div><h2>${escapeHtml(pageTitles[page][0])}</h2><p>${escapeHtml(messages[page])}</p>
    ${page === "relatorios" ? '<button class="primary-button" data-go="financeiro">Ver resumo financeiro</button>' : ""}
    ${page === "compras" ? '<button class="primary-button" id="newRecordFromModule">Cadastrar produto</button>' : ""}
  </section>`;
}

function genericCard(title, value, subtitle) {
  return `<article class="panel generic-card"><p>${escapeHtml(title)}</p><div class="metric-value">${escapeHtml(value)}</div><span class="metric-change">${escapeHtml(subtitle)}</span></article>`;
}

function normalizeText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function searchPage() {
  const query = normalizeText(searchQuery.trim());
  const entries = [
    ...records.vendas.map(item => ({ ...item, type: "Venda", page: "vendas" })),
    ...records.produtos.map(item => ({ ...item, type: "Produto", page: "estoque" })),
    ...records.clientes.map(item => ({ ...item, type: "Cliente", page: "clientes" }))
  ].filter(item => [item.id, item.name, item.contact, item.status].some(value => normalizeText(value).includes(query)));

  const rows = entries.map(item => `<tr>
    <td>${escapeHtml(item.type)}</td><td><strong>${escapeHtml(item.id)}</strong></td>
    <td>${escapeHtml(item.name)}</td><td>${money(item.value)}</td>
    <td><span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td>
    <td><button class="panel-action" data-go="${item.page}">Abrir</button></td>
  </tr>`).join("");
  return `${pageHeader("busca")}<section class="panel">
    <div class="panel-header"><h2>${entries.length} resultado${entries.length === 1 ? "" : "s"} para “${escapeHtml(searchQuery.trim())}”</h2></div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Tipo</th><th>Código</th><th>Descrição</th><th>Valor</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6"><div class="empty-state">Nenhum registro encontrado. Tente outro termo.</div></td></tr>'}</tbody>
    </table></div>
  </section>`;
}

function exportCurrentTable() {
  const page = currentPage === "financeiro" ? "vendas" : currentPage;
  const source = page === "estoque" ? records.produtos : page === "clientes" ? records.clientes : records.vendas;
  const headings = page === "estoque"
    ? ["Código", "Produto", "Quantidade", "Preço", "Status"]
    : page === "clientes"
      ? ["Código", "Cliente", "Contato", "Cadastro", "Status"]
      : ["Pedido", "Cliente", "Data", "Valor", "Status"];
  const rows = source.filter(item => statusFilter === "todos" || statusClass(item.status) === statusFilter)
    .map(item => page === "estoque"
      ? [item.id, item.name, item.quantity || 0, item.value, item.status]
      : page === "clientes"
        ? [item.id, item.name, item.contact || "", item.date, item.status]
        : [item.id, item.name, item.date, item.value, item.status]);
  const csvEscape = value => {
    let text = String(value ?? "");
    if (/^[=+\-@]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [headings, ...rows].map(row => row.map(csvEscape).join(";")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `rb-erp-${page}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
  showToast("Arquivo CSV exportado");
}

function render(page) {
  if (page !== currentPage) statusFilter = "todos";
  currentPage = page;
  content.innerHTML = page === "dashboard" ? dashboard() : page === "busca" ? searchPage() : listPage(page);
  document.querySelectorAll(".nav-item[data-page]").forEach(item => item.classList.toggle("active", item.dataset.page === page));
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => {
    document.getElementById("globalSearch").value = "";
    searchQuery = "";
    render(button.dataset.go);
  }));
  const filter = document.getElementById("statusFilter");
  if (filter) filter.addEventListener("change", () => { statusFilter = filter.value; render(page); });
  const exportButton = document.getElementById("exportCsv");
  if (exportButton) exportButton.addEventListener("click", exportCurrentTable);
  const createFromModule = document.getElementById("newRecordFromModule");
  if (createFromModule) createFromModule.addEventListener("click", () => { recordType.value = "produto"; updateRecordFields(); openModal(); });
  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav-item[data-page]").forEach(item => item.addEventListener("click", () => {
  document.getElementById("globalSearch").value = "";
  searchQuery = "";
  render(item.dataset.page);
}));

const modal = document.getElementById("modalBackdrop");
const recordForm = document.getElementById("recordForm");
const recordType = document.getElementById("recordType");

function openModal() { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.getElementById("recordName").focus(); }
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  recordForm.reset();
  updateRecordFields();
}

function updateRecordFields() {
  const type = recordType.value;
  const valueInput = document.getElementById("recordValue");
  const contactField = document.getElementById("contactField");
  const quantityField = document.getElementById("quantityField");
  document.getElementById("valueField").hidden = type === "cliente";
  contactField.hidden = type !== "cliente";
  quantityField.hidden = type !== "produto";
  valueInput.required = type !== "cliente";
  document.getElementById("recordContact").required = false;
  document.getElementById("recordQuantity").required = type === "produto";
  document.getElementById("recordName").placeholder = type === "venda"
    ? "Nome do cliente da venda"
    : type === "produto" ? "Nome do produto" : "Nome do cliente";
}

document.getElementById("newRecordButton").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

recordType.addEventListener("change", updateRecordFields);

recordForm.addEventListener("submit", event => {
  event.preventDefault();
  const type = recordType.value;
  const name = document.getElementById("recordName").value.trim();
  const value = type === "cliente" ? 0 : Number(document.getElementById("recordValue").value);
  const quantity = type === "produto" ? Number(document.getElementById("recordQuantity").value) : 0;
  const contact = document.getElementById("recordContact").value.trim();
  if (!name) return;
  if ((type !== "cliente" && (!Number.isFinite(value) || value <= 0)) ||
      (type === "produto" && (!Number.isInteger(quantity) || quantity < 0))) {
    showToast("Informe um valor e uma quantidade válidos.");
    return;
  }

  const id = Date.now().toString().slice(-8);
  const collection = type === "venda" ? "vendas" : type === "produto" ? "produtos" : "clientes";
  const status = type === "produto"
    ? quantity === 0 ? "Esgotado" : quantity <= 10 ? "Baixo" : "Disponível"
    : type === "cliente" ? "Ativo" : "Pendente";
  const record = {
    id: type === "venda" ? "#V-" + id : type === "produto" ? "PR-" + id : "CL-" + id,
    name,
    date: today(),
    value,
    quantity,
    contact,
    status
  };
  records[collection].unshift(record);

  const saved = savedRecords;
  saved.unshift({ type, name, value, quantity, contact, id, date: record.date, status });
  let persisted = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
    persisted = true;
  } catch (error) {
    showToast("Registro disponível nesta sessão, mas não foi possível salvá-lo no navegador.");
  }
  closeModal();
  if (persisted) showToast("Registro salvo com sucesso");
  statusFilter = "todos";
  render(type === "produto" ? "estoque" : type === "cliente" ? "clientes" : "vendas");
});

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("globalSearch").addEventListener("input", event => {
  searchQuery = event.target.value;
  if (searchQuery.trim()) render("busca");
  else if (currentPage === "busca") render("dashboard");
});
document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape") closeModal();
});

updateRecordFields();
render("dashboard");
