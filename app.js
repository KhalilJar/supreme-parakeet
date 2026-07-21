const initialCustomers = [
  {
    id: "c-1001",
    name: "林夏",
    company: "星河科技",
    phone: "13800138000",
    email: "linxia@xinghe.ai",
    status: "活跃",
    tier: "战略",
    lastFollow: "2026-07-18",
    owner: "陈安",
    note: "重点客户，关注私有化部署与数据合规，预计本季度推进采购。",
    timeline: ["2026-07-18 完成方案演示", "2026-07-12 收集安全审计要求", "2026-07-03 首次需求访谈"]
  },
  {
    id: "c-1002",
    name: "周辰",
    company: "北辰零售",
    phone: "13912345678",
    email: "zhouchen@beichen.com",
    status: "潜在",
    tier: "企业",
    lastFollow: "2026-07-15",
    owner: "刘悦",
    note: "正在比较三家供应商，重点关心门店数据同步和价格。",
    timeline: ["2026-07-15 发送报价单", "2026-07-09 预约产品演示", "2026-07-01 官网线索入库"]
  },
  {
    id: "c-1003",
    name: "许诺",
    company: "云帆教育",
    phone: "13788990011",
    email: "xunuo@yunfan.edu",
    status: "流失风险",
    tier: "成长",
    lastFollow: "2026-07-08",
    owner: "王岚",
    note: "使用频率下降，需要安排客户成功回访，确认续费阻碍。",
    timeline: ["2026-07-08 客户反馈使用率低", "2026-06-28 发送培训材料", "2026-06-20 完成续费提醒"]
  },
  {
    id: "c-1004",
    name: "沈墨",
    company: "南星物流",
    phone: "13655556666",
    email: "shenmo@nanxing.io",
    status: "活跃",
    tier: "企业",
    lastFollow: "2026-07-20",
    owner: "陈安",
    note: "本月新增 3 个仓库账号，可能存在扩容机会。",
    timeline: ["2026-07-20 确认扩容需求", "2026-07-13 开通新仓库账号", "2026-07-05 完成季度回访"]
  },
  {
    id: "c-1005",
    name: "顾念",
    company: "青柠医疗",
    phone: "13522223333",
    email: "gunian@limecare.cn",
    status: "已流失",
    tier: "试用",
    lastFollow: "2026-06-29",
    owner: "刘悦",
    note: "试用期结束后未转化，主要原因是预算暂停。",
    timeline: ["2026-06-29 标记为未转化", "2026-06-18 完成试用复盘", "2026-06-02 创建试用账号"]
  },
  {
    id: "c-1006",
    name: "陆白",
    company: "曜石游戏",
    phone: "13477778888",
    email: "lubai@obsidian.games",
    status: "活跃",
    tier: "战略",
    lastFollow: "2026-07-19",
    owner: "王岚",
    note: "计划接入海外团队，重点关注权限体系与英文界面。",
    timeline: ["2026-07-19 讨论海外团队接入", "2026-07-10 开启技术评估", "2026-07-04 完成合同归档"]
  }
];

const state = {
  customers: [...initialCustomers],
  trash: [],
  query: "",
  status: "all",
  tier: "all",
  followStart: "",
  followEnd: "",
  staleOnly: false,
  editingId: null,
  detailId: null,
  deleteId: null
};

const elements = {
  tableBody: document.getElementById("customerTableBody"),
  tableWrap: document.getElementById("tableWrap"),
  emptyState: document.getElementById("emptyState"),
  searchInput: document.getElementById("searchInput"),
  statusFilter: document.getElementById("statusFilter"),
  tierFilter: document.getElementById("tierFilter"),
  followStartFilter: document.getElementById("followStartFilter"),
  followEndFilter: document.getElementById("followEndFilter"),
  staleFollowBtn: document.getElementById("staleFollowBtn"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  emptyClearBtn: document.getElementById("emptyClearBtn"),
  emptyAddBtn: document.getElementById("emptyAddBtn"),
  emptyStateBtn: document.getElementById("emptyStateBtn"),
  addCustomerBtn: document.getElementById("addCustomerBtn"),
  resetDataBtn: document.getElementById("resetDataBtn"),
  errorMode: document.getElementById("errorMode"),
  customerDialog: document.getElementById("customerDialog"),
  customerForm: document.getElementById("customerForm"),
  formTitle: document.getElementById("formTitle"),
  formModeLabel: document.getElementById("formModeLabel"),
  formError: document.getElementById("formError"),
  detailDialog: document.getElementById("detailDialog"),
  detailName: document.getElementById("detailName"),
  detailContent: document.getElementById("detailContent"),
  detailTimeline: document.getElementById("detailTimeline"),
  detailEditBtn: document.getElementById("detailEditBtn"),
  confirmDialog: document.getElementById("confirmDialog"),
  confirmText: document.getElementById("confirmText"),
  confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
  toastRegion: document.getElementById("toastRegion"),
  statTotal: document.getElementById("statTotal"),
  statActive: document.getElementById("statActive"),
  statEnterprise: document.getElementById("statEnterprise"),
  statFollow: document.getElementById("statFollow"),
  statTrash: document.getElementById("statTrash"),
  trashViewBtn: document.getElementById("trashViewBtn"),
  trashDialog: document.getElementById("trashDialog"),
  trashList: document.getElementById("trashList"),
  trashEmpty: document.getElementById("trashEmpty"),
  purgeExpiredBtn: document.getElementById("purgeExpiredBtn")
};

function getFilteredCustomers() {
  const query = state.query.trim().toLowerCase();
  return state.customers.filter((customer) => {
    const matchesQuery = !query || [customer.name, customer.company, customer.email, customer.phone]
      .some((value) => value.toLowerCase().includes(query));
    const matchesStatus = state.status === "all" || customer.status === state.status;
    const matchesTier = state.tier === "all" || customer.tier === state.tier;
    const matchesFollowStart = !state.followStart || customer.lastFollow >= state.followStart;
    const matchesFollowEnd = !state.followEnd || customer.lastFollow <= state.followEnd;
    const matchesStale = !state.staleOnly || daysSince(customer.lastFollow) >= 7;
    return matchesQuery && matchesStatus && matchesTier && matchesFollowStart && matchesFollowEnd && matchesStale;
  });
}

function render() {
  renderStats();
  renderTable();
}

function renderStats() {
  elements.statTotal.textContent = state.customers.length;
  elements.statActive.textContent = state.customers.filter((item) => item.status === "活跃").length;
  elements.statEnterprise.textContent = state.customers.filter((item) => ["战略", "企业"].includes(item.tier)).length;
  elements.statFollow.textContent = state.customers.filter((item) => daysSince(item.lastFollow) >= 7).length;
  elements.statTrash.textContent = state.trash.length;
}

function renderTable() {
  const customers = getFilteredCustomers();
  elements.tableBody.innerHTML = customers.map((customer) => `
    <tr>
      <td>
        <div class="customer-cell">
          <div class="avatar" aria-hidden="true">${escapeHtml(customer.name.slice(0, 1))}</div>
          <div>
            <strong>${escapeHtml(customer.name)}</strong>
            <span>${escapeHtml(customer.company)}</span>
          </div>
        </div>
      </td>
      <td class="contact-cell">
        <strong>${escapeHtml(customer.phone)}</strong>
        <span>${escapeHtml(customer.email)}</span>
      </td>
      <td><span class="badge status-${customer.status}">${customer.status}</span></td>
      <td><span class="badge tier">${customer.tier}</span></td>
      <td>
        <strong>${customer.lastFollow}</strong>
        <div class="date-sub">${daysSince(customer.lastFollow)} 天前</div>
      </td>
      <td>
        <div class="row-actions">
          <button type="button" data-action="detail" data-id="${customer.id}">详情</button>
          <button type="button" data-action="edit" data-id="${customer.id}">编辑</button>
          <button class="delete" type="button" data-action="delete" data-id="${customer.id}">删除</button>
        </div>
      </td>
    </tr>
  `).join("");

  const isEmpty = customers.length === 0;
  elements.tableWrap.hidden = isEmpty;
  elements.emptyState.hidden = !isEmpty;
}

function daysSince(dateString) {
  const today = new Date("2026-07-21T00:00:00+08:00");
  const date = new Date(`${dateString}T00:00:00+08:00`);
  return Math.max(0, Math.round((today - date) / 86400000));
}

function openCustomerForm(customer = null) {
  state.editingId = customer?.id ?? null;
  elements.formTitle.textContent = customer ? "编辑客户" : "新增客户";
  elements.formModeLabel.textContent = customer ? "编辑客户" : "新增客户";
  elements.customerForm.name.value = customer?.name ?? "";
  elements.customerForm.company.value = customer?.company ?? "";
  elements.customerForm.phone.value = customer?.phone ?? "";
  elements.customerForm.email.value = customer?.email ?? "";
  elements.customerForm.status.value = customer?.status ?? "活跃";
  elements.customerForm.tier.value = customer?.tier ?? "成长";
  elements.customerForm.lastFollow.value = customer?.lastFollow ?? "2026-07-21";
  elements.customerForm.note.value = customer?.note ?? "";
  setFormError("");
  elements.customerDialog.showModal();
}

function saveCustomer(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(elements.customerForm));
  const error = validateCustomer(data);
  if (error) {
    setFormError(error);
    return;
  }

  if (shouldSimulateError()) {
    showToast("保存失败：模拟接口异常，请关闭错误开关后重试。", "error");
    return;
  }

  if (state.editingId) {
    state.customers = state.customers.map((customer) => customer.id === state.editingId
      ? {
        ...customer,
        ...data,
        timeline: [`2026-07-21 更新客户资料，最近跟进时间调整为 ${data.lastFollow}`, ...customer.timeline.slice(0, 2)]
      }
      : customer);
    showToast("客户信息已更新。", "success");
  } else {
    state.customers = [
      {
        id: `c-${Date.now()}`,
        ...data,
        owner: "当前用户",
        timeline: [`${data.lastFollow} 新增客户并创建跟进记录`]
      },
      ...state.customers
    ];
    showToast("客户已新增。", "success");
  }

  elements.customerDialog.close();
  render();
}

function validateCustomer(data) {
  if (!data.name.trim()) return "请填写客户姓名。";
  if (!data.company.trim()) return "请填写公司名称。";
  if (!/^1\d{10}$/.test(data.phone.trim())) return "请输入 11 位中国大陆手机号。";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return "请输入有效邮箱地址。";
  const duplicated = state.customers.find((customer) => customer.id !== state.editingId
    && (customer.phone === data.phone.trim() || customer.email === data.email.trim()));
  if (duplicated) return `该手机号或邮箱已属于客户「${duplicated.name}」，请避免重复建档。`;
  if (!data.lastFollow) return "请选择最近跟进时间。";
  if (data.lastFollow > "2026-07-21") return "最近跟进时间不能晚于今天。";
  return "";
}

function setFormError(message) {
  elements.formError.textContent = message;
  elements.formError.hidden = !message;
}

function openDetail(id) {
  const customer = findCustomer(id);
  if (!customer) return;
  state.detailId = id;
  elements.detailName.textContent = `${customer.name} · ${customer.company}`;
  elements.detailContent.innerHTML = [
    ["手机号", customer.phone],
    ["邮箱", customer.email],
    ["客户状态", customer.status],
    ["客户等级", customer.tier],
    ["负责人", customer.owner],
    ["最近跟进", customer.lastFollow],
    ["备注", customer.note]
  ].map(([label, value]) => `
    <div class="detail-item ${label === "备注" ? "full" : ""}">
      <span>${label}</span>
      ${label === "备注" ? `<p>${escapeHtml(value)}</p>` : `<strong>${escapeHtml(value)}</strong>`}
    </div>
  `).join("");
  elements.detailTimeline.innerHTML = customer.timeline.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  elements.detailDialog.showModal();
}

function openDeleteConfirm(id) {
  const customer = findCustomer(id);
  if (!customer) return;
  state.deleteId = id;
  elements.confirmText.textContent = `将「${customer.name} / ${customer.company}」移入回收站。客户会保留 30 天，期间可恢复；到期后才会永久删除。`;
  elements.confirmDialog.showModal();
}

function deleteCustomer() {
  if (!state.deleteId) return;
  if (shouldSimulateError()) {
    showToast("删除失败：模拟接口异常，客户数据未变更。", "error");
    return;
  }

  const customer = findCustomer(state.deleteId);
  if (!customer) return;
  state.customers = state.customers.filter((item) => item.id !== state.deleteId);
  state.trash = [
    {
      ...customer,
      deletedAt: "2026-07-21",
      purgeAt: "2026-08-20"
    },
    ...state.trash
  ];
  state.deleteId = null;
  elements.confirmDialog.close();
  render();
  showToast("客户已移入回收站，30 天后才会永久删除。", "success");
}

function openTrash() {
  renderTrash();
  elements.trashDialog.showModal();
}

function renderTrash() {
  elements.trashEmpty.hidden = state.trash.length > 0;
  elements.trashList.hidden = state.trash.length === 0;
  elements.trashList.innerHTML = state.trash.map((customer) => `
    <article class="trash-item">
      <div>
        <strong>${escapeHtml(customer.name)} · ${escapeHtml(customer.company)}</strong>
        <span>删除时间：${customer.deletedAt}，预计永久删除：${customer.purgeAt}</span>
      </div>
      <div class="trash-actions">
        <button type="button" data-trash-action="restore" data-id="${customer.id}">恢复</button>
        <button class="delete" type="button" data-trash-action="purge" data-id="${customer.id}">永久删除</button>
      </div>
    </article>
  `).join("");
}

function restoreCustomer(id) {
  const customer = state.trash.find((item) => item.id === id);
  if (!customer) return;
  const { deletedAt, purgeAt, ...restored } = customer;
  state.trash = state.trash.filter((item) => item.id !== id);
  state.customers = [restored, ...state.customers];
  render();
  renderTrash();
  showToast("客户已从回收站恢复。", "success");
}

function purgeCustomer(id) {
  state.trash = state.trash.filter((item) => item.id !== id);
  render();
  renderTrash();
  showToast("客户已永久删除。", "success");
}

function purgeExpiredTrash() {
  const before = state.trash.length;
  state.trash = state.trash.filter((item) => item.purgeAt > "2026-07-21");
  render();
  renderTrash();
  const removed = before - state.trash.length;
  showToast(removed ? `已清理 ${removed} 条过期记录。` : "暂无过期记录需要清理。", "success");
}

function clearFilters() {
  state.query = "";
  state.status = "all";
  state.tier = "all";
  state.followStart = "";
  state.followEnd = "";
  state.staleOnly = false;
  elements.searchInput.value = "";
  elements.statusFilter.value = "all";
  elements.tierFilter.value = "all";
  elements.followStartFilter.value = "";
  elements.followEndFilter.value = "";
  elements.staleFollowBtn.classList.remove("active-filter");
  render();
}

function triggerEmptyState() {
  state.query = "__empty_demo__";
  elements.searchInput.value = "__empty_demo__";
  render();
  showToast("已触发空状态，可点击清空筛选恢复。", "success");
}

function applyStaleFollowFilter() {
  state.staleOnly = !state.staleOnly;
  elements.staleFollowBtn.classList.toggle("active-filter", state.staleOnly);
  render();
  showToast(state.staleOnly ? "已筛选 7 天内未跟进客户。" : "已取消未跟进筛选。", "success");
}

function resetData() {
  state.customers = [...initialCustomers];
  state.trash = [];
  clearFilters();
  showToast("演示数据已重置。", "success");
}

function shouldSimulateError() {
  return elements.errorMode.checked;
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  elements.toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function findCustomer(id) {
  return state.customers.find((customer) => customer.id === id);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

elements.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  render();
});

elements.statusFilter.addEventListener("change", (event) => {
  state.status = event.target.value;
  render();
});

elements.tierFilter.addEventListener("change", (event) => {
  state.tier = event.target.value;
  render();
});

elements.followStartFilter.addEventListener("change", (event) => {
  state.followStart = event.target.value;
  if (state.followEnd && state.followStart > state.followEnd) {
    showToast("开始日期不能晚于结束日期。", "error");
    state.followStart = "";
    elements.followStartFilter.value = "";
  }
  render();
});

elements.followEndFilter.addEventListener("change", (event) => {
  state.followEnd = event.target.value;
  if (state.followStart && state.followStart > state.followEnd) {
    showToast("结束日期不能早于开始日期。", "error");
    state.followEnd = "";
    elements.followEndFilter.value = "";
  }
  render();
});

elements.tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "detail") openDetail(id);
  if (action === "edit") openCustomerForm(findCustomer(id));
  if (action === "delete") openDeleteConfirm(id);
});

elements.customerForm.addEventListener("submit", saveCustomer);
elements.addCustomerBtn.addEventListener("click", () => openCustomerForm());
elements.emptyAddBtn.addEventListener("click", () => openCustomerForm());
elements.clearFiltersBtn.addEventListener("click", clearFilters);
elements.emptyClearBtn.addEventListener("click", clearFilters);
elements.staleFollowBtn.addEventListener("click", applyStaleFollowFilter);
elements.emptyStateBtn.addEventListener("click", triggerEmptyState);
elements.resetDataBtn.addEventListener("click", resetData);
elements.confirmDeleteBtn.addEventListener("click", deleteCustomer);
elements.trashViewBtn.addEventListener("click", openTrash);
elements.purgeExpiredBtn.addEventListener("click", purgeExpiredTrash);
elements.trashList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-trash-action]");
  if (!button) return;
  if (button.dataset.trashAction === "restore") restoreCustomer(button.dataset.id);
  if (button.dataset.trashAction === "purge") purgeCustomer(button.dataset.id);
});
elements.detailEditBtn.addEventListener("click", () => {
  const customer = findCustomer(state.detailId);
  elements.detailDialog.close();
  openCustomerForm(customer);
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => elements.customerDialog.close());
});

document.querySelectorAll("[data-close-detail]").forEach((button) => {
  button.addEventListener("click", () => elements.detailDialog.close());
});

document.querySelectorAll("[data-close-confirm]").forEach((button) => {
  button.addEventListener("click", () => elements.confirmDialog.close());
});

document.querySelectorAll("[data-close-trash]").forEach((button) => {
  button.addEventListener("click", () => elements.trashDialog.close());
});

render();
