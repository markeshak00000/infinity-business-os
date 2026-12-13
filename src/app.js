'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const PAGE_META = {
  dashboard: ['نظرة عامة', 'صورة واضحة عن المبيعات والعملاء والعمل الجاري.'],
  leads: ['العملاء المحتملون', 'سجّل المهتمين بخدماتك وتابع كل فرصة حتى تتحول إلى عميل.'],
  clients: ['العملاء', 'قاعدة موحدة لبيانات العملاء والتواصل وسجل التعاملات.'],
  services: ['الخدمات والمنتجات', 'أنشئ كتالوج عروضك وأسعارك وتفاصيل التسليم.'],
  orders: ['الطلبات والمبيعات', 'تابع الطلبات وقيمتها وحالة الدفع والتسليم.'],
  projects: ['المشروعات', 'نظّم المشروعات والميزانيات والمواعيد ومراحل التنفيذ.'],
  tasks: ['المهام', 'حوّل العمل اليومي إلى مهام واضحة بمواعيد وأولويات.'],
  channels: ['قنوات البيع', 'تابع المنصات والحسابات التجارية ومالك كل حساب.'],
  finance: ['المالية', 'سجّل الإيرادات والمصروفات وتابع صافي التدفق المالي.'],
  opportunities: ['الفرص التجارية', 'اجمع فرص الشراكات والمنح والمسابقات والمشروعات الجديدة.'],
  settings: ['الإعدادات والنسخ الاحتياطي', 'تحكم في بيانات مساحة العمل واحفظ نسخة احتياطية.'],
  search: ['نتائج البحث', 'نتائج البحث في سجلات مساحة العمل.']
};

const STATUS = {
  lead: { new: 'جديد', contacted: 'تم التواصل', proposal: 'عرض سعر', won: 'تم الفوز', lost: 'مغلق' },
  project: { planned: 'مخطط', active: 'قيد التنفيذ', review: 'مراجعة', completed: 'مكتمل', paused: 'متوقف' },
  task: { todo: 'لم تبدأ', doing: 'قيد التنفيذ', done: 'مكتملة' },
  order: { draft: 'مسودة', pending: 'بانتظار الدفع', paid: 'مدفوع', working: 'قيد التنفيذ', delivered: 'تم التسليم', cancelled: 'ملغي' },
  service: { active: 'متاحة', paused: 'متوقفة' },
  channel: { active: 'نشطة', review: 'تحتاج مراجعة', paused: 'متوقفة' },
  opportunity: { new: 'جديدة', studying: 'قيد الدراسة', applied: 'تم التقديم', won: 'تم الفوز', closed: 'مغلقة' }
};

const SCHEMAS = {
  leads: {
    label: 'عميل محتمل', plural: 'العملاء المحتملون', statusType: 'lead',
    fields: [
      { key: 'name', label: 'اسم الشخص', required: true }, { key: 'company', label: 'الشركة أو النشاط' },
      { key: 'phone', label: 'الهاتف أو واتساب', type: 'tel' }, { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
      { key: 'service', label: 'الخدمة المطلوبة' }, { key: 'budget', label: 'الميزانية المتوقعة', type: 'number', min: 0 },
      { key: 'status', label: 'حالة الفرصة', type: 'select', options: STATUS.lead, default: 'new' },
      { key: 'source', label: 'مصدر العميل' }, { key: 'notes', label: 'ملاحظات', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'name', label: 'الاسم', sub: 'company' }, { key: 'service', label: 'الخدمة' },
      { key: 'source', label: 'المصدر' }, { key: 'budget', label: 'القيمة', money: true },
      { key: 'status', label: 'الحالة', badge: true }, { key: 'createdAt', label: 'تاريخ الإضافة', date: true }
    ]
  },
  clients: {
    label: 'عميل', plural: 'العملاء',
    fields: [
      { key: 'name', label: 'اسم العميل', required: true }, { key: 'company', label: 'الشركة أو النشاط' },
      { key: 'phone', label: 'الهاتف أو واتساب', type: 'tel' }, { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
      { key: 'country', label: 'الدولة' }, { key: 'source', label: 'مصدر التعارف' },
      { key: 'notes', label: 'ملاحظات العميل', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'name', label: 'العميل', sub: 'company' }, { key: 'phone', label: 'الهاتف' },
      { key: 'email', label: 'البريد' }, { key: 'country', label: 'الدولة' },
      { key: 'createdAt', label: 'تاريخ الإضافة', date: true }
    ]
  },
  services: {
    label: 'خدمة أو منتج', plural: 'الخدمات والمنتجات', statusType: 'service',
    fields: [
      { key: 'name', label: 'اسم الخدمة أو المنتج', required: true }, { key: 'category', label: 'التصنيف' },
      { key: 'price', label: 'السعر المبدئي', type: 'number', min: 0 }, { key: 'delivery', label: 'مدة التسليم' },
      { key: 'status', label: 'الحالة', type: 'select', options: STATUS.service, default: 'active' },
      { key: 'description', label: 'وصف العرض وما يتضمنه', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'name', label: 'الخدمة', sub: 'category' }, { key: 'price', label: 'السعر المبدئي', money: true },
      { key: 'delivery', label: 'مدة التسليم' }, { key: 'status', label: 'الحالة', badge: true }
    ]
  },
  projects: {
    label: 'مشروع', plural: 'المشروعات', statusType: 'project',
    fields: [
      { key: 'name', label: 'اسم المشروع', required: true }, { key: 'client', label: 'العميل' },
      { key: 'service', label: 'الخدمة' }, { key: 'budget', label: 'ميزانية المشروع', type: 'number', min: 0 },
      { key: 'spent', label: 'التكلفة الفعلية', type: 'number', min: 0 },
      { key: 'status', label: 'حالة المشروع', type: 'select', options: STATUS.project, default: 'planned' },
      { key: 'startDate', label: 'تاريخ البداية', type: 'date' }, { key: 'dueDate', label: 'موعد التسليم', type: 'date' },
      { key: 'details', label: 'تفاصيل المشروع', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'name', label: 'المشروع', sub: 'client' }, { key: 'budget', label: 'الميزانية', money: true },
      { key: 'spent', label: 'التكلفة', money: true }, { key: 'status', label: 'الحالة', badge: true },
      { key: 'dueDate', label: 'التسليم', date: true }
    ]
  },
  tasks: {
    label: 'مهمة', plural: 'المهام', statusType: 'task',
    fields: [
      { key: 'title', label: 'عنوان المهمة', required: true }, { key: 'related', label: 'مرتبطة بمشروع أو عميل' },
      { key: 'priority', label: 'الأولوية', type: 'select', options: { low: 'منخفضة', medium: 'متوسطة', high: 'عالية' }, default: 'medium' },
      { key: 'status', label: 'الحالة', type: 'select', options: STATUS.task, default: 'todo' },
      { key: 'dueDate', label: 'موعد الاستحقاق', type: 'date' }, { key: 'details', label: 'تفاصيل', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'title', label: 'المهمة', sub: 'related' }, { key: 'priority', label: 'الأولوية', optionMap: { low: 'منخفضة', medium: 'متوسطة', high: 'عالية' } },
      { key: 'status', label: 'الحالة', badge: true }, { key: 'dueDate', label: 'الموعد', date: true }
    ]
  },
  orders: {
    label: 'طلب', plural: 'الطلبات والمبيعات', statusType: 'order',
    fields: [
      { key: 'title', label: 'اسم الطلب أو وصفه', required: true }, { key: 'client', label: 'اسم العميل' },
      { key: 'amount', label: 'قيمة الطلب', type: 'number', min: 0, required: true },
      { key: 'status', label: 'الحالة', type: 'select', options: STATUS.order, default: 'pending' },
      { key: 'payment', label: 'طريقة الدفع المتفق عليها' }, { key: 'date', label: 'تاريخ الطلب', type: 'date', defaultToday: true },
      { key: 'notes', label: 'ملاحظات', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'title', label: 'الطلب', sub: 'client' }, { key: 'amount', label: 'القيمة', money: true },
      { key: 'status', label: 'الحالة', badge: true }, { key: 'date', label: 'التاريخ', date: true },
      { key: 'payment', label: 'الدفع' }
    ]
  },
  transactions: {
    label: 'حركة مالية', plural: 'الحركات المالية',
    fields: [
      { key: 'type', label: 'نوع الحركة', type: 'select', options: { income: 'إيراد', expense: 'مصروف' }, default: 'income', required: true },
      { key: 'category', label: 'التصنيف', required: true }, { key: 'amount', label: 'المبلغ', type: 'number', min: 0.01, required: true },
      { key: 'date', label: 'التاريخ', type: 'date', defaultToday: true }, { key: 'related', label: 'مرتبط بعميل أو طلب' },
      { key: 'note', label: 'التفاصيل', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'category', label: 'التصنيف', sub: 'related' }, { key: 'type', label: 'النوع', optionMap: { income: 'إيراد', expense: 'مصروف' } },
      { key: 'amount', label: 'المبلغ', money: true }, { key: 'date', label: 'التاريخ', date: true }, { key: 'note', label: 'التفاصيل' }
    ]
  },
  opportunities: {
    label: 'فرصة تجارية', plural: 'الفرص التجارية', statusType: 'opportunity',
    fields: [
      { key: 'title', label: 'اسم الفرصة', required: true }, { key: 'type', label: 'نوع الفرصة', placeholder: 'منحة، مسابقة، شراكة، عميل...' },
      { key: 'value', label: 'القيمة أو الجائزة المتوقعة', type: 'number', min: 0 },
      { key: 'deadline', label: 'آخر موعد', type: 'date' }, { key: 'url', label: 'الرابط الرسمي', type: 'url' },
      { key: 'status', label: 'الحالة', type: 'select', options: STATUS.opportunity, default: 'new' },
      { key: 'details', label: 'الشروط والملاحظات', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'title', label: 'الفرصة', sub: 'type' }, { key: 'value', label: 'القيمة', money: true },
      { key: 'deadline', label: 'الموعد النهائي', date: true }, { key: 'status', label: 'الحالة', badge: true }
    ]
  },
  channels: {
    label: 'قناة بيع', plural: 'قنوات البيع', statusType: 'channel',
    fields: [
      { key: 'name', label: 'اسم المنصة أو القناة', required: true }, { key: 'owner', label: 'مالك الحساب', required: true },
      { key: 'url', label: 'رابط الموقع', type: 'url' }, { key: 'status', label: 'الحالة', type: 'select', options: STATUS.channel, default: 'review' },
      { key: 'notes', label: 'ملاحظات وشروط مهمة', type: 'textarea', full: true }
    ],
    columns: [
      { key: 'name', label: 'القناة', sub: 'owner' }, { key: 'url', label: 'الموقع' },
      { key: 'status', label: 'الحالة', badge: true }
    ]
  }
};

let database = null;
let currentPage = 'dashboard';
let currentSearch = '';
let editing = null;
let activeListFilter = '';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function money(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 }).format(number) + ' ج.م';
}
function number(value) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 }).format(Number(value || 0)); }
function dateLabel(value) {
  if (!value) return '—';
  const source = String(value);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(source) ? new Date(`${source}T00:00:00`) : new Date(source);
  if (Number.isNaN(date.getTime())) return escapeHtml(value);
  return new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}
function today() { const d = new Date(); const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return local.toISOString().slice(0, 10); }
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'error' : ''}`;
  toast.textContent = message;
  $('#toast-region').appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}
function safeStatus(value, type) {
  const label = STATUS[type]?.[value] || value || 'غير محدد';
  const style = ['won', 'completed', 'done', 'paid', 'delivered', 'active'].includes(value) ? 'success'
    : ['lost', 'cancelled', 'closed', 'paused'].includes(value) ? 'danger'
    : ['new', 'planned', 'todo', 'draft'].includes(value) ? 'info' : 'warning';
  return `<span class="badge ${style}">${escapeHtml(label)}</span>`;
}
function ensureDatabaseShape(data) {
  const collections = ['leads', 'clients', 'services', 'projects', 'tasks', 'orders', 'transactions', 'opportunities', 'channels'];
  for (const key of collections) if (!Array.isArray(data[key])) data[key] = [];
  if (!data.settings) data.settings = { currency: 'EGP', businessName: 'INFINITY BUSINESS OS' };
  return data;
}
async function persist() {
  database.updatedAt = new Date().toISOString();
  await window.businessOS.saveData(database);
  updateLeadCount();
}
function updateLeadCount() { const el = $('#lead-count'); if (el) el.textContent = String(database?.leads?.filter((x) => !['won', 'lost'].includes(x.status)).length || 0); }

function renderHeading(title, description, button = '') {
  return `<div class="page-heading"><div><span class="eyebrow">INFINITY WORKSPACE</span><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div><div class="heading-actions">${button}</div></div>`;
}
function addButton(type, label = 'إضافة سجل جديد') {
  return `<button class="btn btn-primary" data-action="new" data-type="${escapeHtml(type)}">＋ ${escapeHtml(label)}</button>`;
}
function displayColumn(record, column) {
  const value = record[column.key];
  if (column.money) return money(value);
  if (column.date) return dateLabel(value);
  if (column.badge) return safeStatus(value, SCHEMAS[currentPage]?.statusType || currentPage.replace(/s$/, ''));
  if (column.optionMap) return escapeHtml(column.optionMap[value] || value || '—');
  return escapeHtml(value || '—');
}
function renderTablePage(type, options = {}) {
  const schema = SCHEMAS[type];
  if (!schema) return '';
  const records = [...(database[type] || [])].sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
  const filtered = records.filter((record) => {
    const query = (options.query || '').trim().toLowerCase();
    const matchesQuery = !query || Object.values(record).some((value) => String(value ?? '').toLowerCase().includes(query));
    const matchesStatus = !activeListFilter || record.status === activeListFilter;
    return matchesQuery && matchesStatus;
  });
  const columns = schema.columns;
  const tableHeader = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('');
  let body = '';
  if (!filtered.length) {
    body = `<tr><td colspan="${columns.length + 1}"><div class="table-empty"><div class="empty-symbol">◇</div><strong>لا توجد سجلات بعد</strong><p>أضف أول ${escapeHtml(schema.label)} لبدء تنظيم العمل.</p><button class="btn btn-secondary" data-action="new" data-type="${type}">＋ إضافة ${escapeHtml(schema.label)}</button></div></td></tr>`;
  } else {
    body = filtered.map((record) => `<tr>${columns.map((column) => {
      if (column.sub) return `<td><span class="cell-title">${escapeHtml(record[column.key] || '—')}</span><span class="cell-sub">${escapeHtml(record[column.sub] || '')}</span></td>`;
      if (column.key === 'url' && record.url) return `<td><button class="row-link" data-action="open-url" data-url="${escapeHtml(record.url)}">فتح الرابط ↗</button></td>`;
      return `<td>${displayColumn(record, column)}</td>`;
    }).join('')}<td><div class="row-actions"><button data-action="edit" data-type="${type}" data-id="${escapeHtml(record.id)}">تعديل</button><button class="delete-action" data-action="delete" data-type="${type}" data-id="${escapeHtml(record.id)}">حذف</button></div></td></tr>`).join('');
  }
  const statusSelect = schema.statusType ? `<select id="status-filter" data-table-type="${type}"><option value="">كل الحالات</option>${Object.entries(STATUS[schema.statusType]).map(([key, label]) => `<option value="${key}" ${activeListFilter === key ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('')}</select>` : '';
  const toolbar = `<div class="table-toolbar"><div><h3>${escapeHtml(schema.plural)}</h3><small>${filtered.length} سجل من أصل ${records.length}</small></div><div class="table-filter"><input id="table-search" data-table-type="${type}" type="search" placeholder="بحث في السجلات..." value="${escapeHtml(options.query || '')}">${statusSelect}</div></div>`;
  const heading = options.noHeading ? '' : renderHeading(PAGE_META[type][0], PAGE_META[type][1], addButton(type, `إضافة ${schema.label}`));
  return `${heading}<section class="table-card">${toolbar}<div class="table-wrap"><table><thead><tr>${tableHeader}<th>الإجراءات</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
}

function computeTotals() {
  const income = database.transactions.filter((x) => x.type === 'income').reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const expenses = database.transactions.filter((x) => x.type === 'expense').reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const openLeads = database.leads.filter((x) => !['won', 'lost'].includes(x.status)).length;
  const activeProjects = database.projects.filter((x) => ['planned', 'active', 'review'].includes(x.status)).length;
  const pendingOrders = database.orders.filter((x) => !['delivered', 'cancelled'].includes(x.status)).length;
  return { income, expenses, net: income - expenses, openLeads, activeProjects, pendingOrders };
}
function drawFinanceChart() {
  const canvas = $('#finance-chart');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(300, Math.round(rect.width * dpr));
  canvas.height = Math.max(150, Math.round(rect.height * dpr));
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: new Intl.DateTimeFormat('ar-EG', { month: 'short' }).format(d), income: 0, expense: 0 });
  }
  database.transactions.forEach((item) => {
    const month = months.find((m) => m.key === String(item.date || '').slice(0, 7));
    if (month) month[item.type === 'income' ? 'income' : 'expense'] += Number(item.amount || 0);
  });
  const max = Math.max(100, ...months.flatMap((m) => [m.income, m.expense])) * 1.2;
  const pad = { top: 16, bottom: 27, left: 10, right: 10 };
  const chartH = h - pad.top - pad.bottom;
  const groupW = (w - pad.left - pad.right) / 6;
  ctx.font = '10px Cairo, Tahoma, sans-serif';
  ctx.textAlign = 'center';
  months.forEach((m, i) => {
    const center = pad.left + groupW * i + groupW / 2;
    const barW = Math.min(22, groupW * .24);
    const incomeH = chartH * m.income / max;
    const expenseH = chartH * m.expense / max;
    ctx.fillStyle = '#3998e5';
    ctx.beginPath(); ctx.roundRect(center - barW - 2, pad.top + chartH - incomeH, barW, Math.max(2, incomeH), 5); ctx.fill();
    ctx.fillStyle = '#39b895';
    ctx.beginPath(); ctx.roundRect(center + 2, pad.top + chartH - expenseH, barW, Math.max(2, expenseH), 5); ctx.fill();
    ctx.fillStyle = '#8298b2';
    ctx.fillText(m.label, center, h - 7);
  });
  ctx.strokeStyle = '#263950'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, pad.top + chartH + .5); ctx.lineTo(w, pad.top + chartH + .5); ctx.stroke();
}
function dashboardMiniList(items, type, labelKey, subKey, dateKey) {
  if (!items.length) return `<div class="empty-state"><strong>لا توجد بيانات بعد</strong>ابدأ بإضافة سجلاتك لمتابعتها هنا.</div>`;
  return `<div class="mini-list">${items.slice(0, 5).map((item) => `<div class="mini-row"><div class="mini-avatar">${escapeHtml(String(item[labelKey] || '•').slice(0, 1))}</div><main><strong>${escapeHtml(item[labelKey] || 'بدون عنوان')}</strong><small>${escapeHtml(item[subKey] || '—')}</small></main><em>${dateKey ? dateLabel(item[dateKey]) : ''}</em></div>`).join('')}</div>`;
}
function renderDashboard() {
  const t = computeTotals();
  const cards = [
    ['إجمالي الإيرادات المسجلة', money(t.income), '◈', 'كل الإيرادات التي سجلتها', '#398bff'],
    ['إجمالي المصروفات', money(t.expenses), '↗', 'كل المصروفات التي سجلتها', '#ff9d43'],
    ['صافي الحركة المالية', money(t.net), '＝', 'الإيرادات ناقص المصروفات', '#34c6a0'],
    ['فرص البيع المفتوحة', number(t.openLeads), '◎', 'عملاء محتملون يحتاجون متابعة', '#a58bff']
  ];
  const stats = cards.map((c, i) => `<article class="stat-card" style="--glow:${c[4]}"><div class="stat-top"><span>${c[0]}</span><div class="stat-icon">${c[2]}</div></div><div class="stat-value ${i === 2 ? (t.net >= 0 ? 'positive' : 'negative') : ''}">${c[1]}</div><div class="stat-foot">${c[3]}</div></article>`).join('');
  const recentTasks = [...database.tasks].filter((x) => x.status !== 'done').sort((a,b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')));
  const recentLeads = [...database.leads].sort((a,b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return `${renderHeading('نظرة عامة', 'مرحبًا بك في مركز إدارة أعمالك. كل الأرقام هنا مبنية على السجلات التي تدخلها بنفسك.', '<button class="btn btn-secondary" data-action="backup">⇩ نسخة احتياطية</button>')}
    <section class="welcome-card"><div><span class="eyebrow">YOUR NEXT MOVE STARTS HERE</span><h2>كل شغلك. في مكان واحد.</h2><p>من أول عميل محتمل إلى تسليم المشروع وتسجيل الإيراد؛ نظّم خطواتك، راقب تقدمك، واتخذ قراراتك بناءً على بياناتك الفعلية.</p><div class="subtle-note">المنطقة الزمنية والتواريخ حسب إعدادات جهازك.</div></div><div class="welcome-symbol">∞</div></section>
    <section class="stats-grid">${stats}</section>
    <section class="dashboard-grid"><article class="panel"><div class="panel-head"><div><h3>الحركة المالية</h3><p>آخر ستة أشهر — من الحركات التي سجلتها</p></div><div class="chart-legend"><span><i class="legend-dot" style="background:#3998e5"></i>إيرادات</span><span><i class="legend-dot" style="background:#39b895"></i>مصروفات</span></div></div><div class="chart-box"><canvas id="finance-chart"></canvas></div></article>
      <article class="panel"><div class="panel-head"><div><h3>إجراءات سريعة</h3><p>أضف سجلًا جديدًا دون التنقل بين الصفحات</p></div></div><div class="quick-grid"><button class="quick-action" data-action="new" data-type="leads"><span>◎</span>عميل محتمل</button><button class="quick-action" data-action="new" data-type="clients"><span>♙</span>عميل جديد</button><button class="quick-action" data-action="new" data-type="services"><span>◇</span>خدمة جديدة</button><button class="quick-action" data-action="new" data-type="orders"><span>▤</span>طلب جديد</button><button class="quick-action" data-action="new" data-type="projects"><span>▣</span>مشروع</button><button class="quick-action" data-action="new" data-type="tasks"><span>✓</span>مهمة</button><button class="quick-action" data-action="new" data-type="transactions"><span>◈</span>حركة مالية</button><button class="quick-action" data-action="new" data-type="opportunities"><span>✧</span>فرصة</button></div></article></section>
    <section class="bottom-grid"><article class="panel"><div class="panel-head"><div><h3>أحدث العملاء المحتملين</h3><p>تابع الاستفسارات الجديدة</p></div><button class="btn btn-ghost" data-nav="leads">عرض الكل ←</button></div>${dashboardMiniList(recentLeads, 'leads', 'name', 'service', 'createdAt')}</article>
      <article class="panel"><div class="panel-head"><div><h3>المهام القادمة</h3><p>${recentTasks.length} مهمة غير مكتملة</p></div><button class="btn btn-ghost" data-nav="tasks">عرض الكل ←</button></div>${dashboardMiniList(recentTasks, 'tasks', 'title', 'related', 'dueDate')}</article></section>`;
}
function renderFinance() {
  const t = computeTotals();
  const tx = [...database.transactions].sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')));
  const list = renderTablePage('transactions', { noHeading: true });
  return `${renderHeading(PAGE_META.finance[0], PAGE_META.finance[1], addButton('transactions', 'تسجيل حركة مالية'))}
    <section class="finance-summary"><div class="finance-box"><span>إجمالي الإيرادات</span><strong class="positive">${money(t.income)}</strong></div><div class="finance-box"><span>إجمالي المصروفات</span><strong>${money(t.expenses)}</strong></div><div class="finance-box"><span>صافي الحركة</span><strong class="${t.net >= 0 ? 'positive' : 'negative'}">${money(t.net)}</strong></div></section>${list}`;
}
function renderChannels() {
  const cards = database.channels.length ? database.channels.map((c) => `<article class="channel-card"><div class="channel-logo">${escapeHtml(String(c.name || 'ق').slice(0,1))}</div><div class="channel-content"><h3>${escapeHtml(c.name)}</h3><p>مالك الحساب: ${escapeHtml(c.owner || 'غير محدد')}</p><p>${escapeHtml(c.url || 'لا يوجد رابط')}</p>${safeStatus(c.status, 'channel')}<div class="channel-actions"><button class="btn btn-secondary" data-action="edit" data-type="channels" data-id="${escapeHtml(c.id)}">تعديل</button>${c.url ? `<button class="btn btn-ghost" data-action="open-url" data-url="${escapeHtml(c.url)}">فتح الموقع ↗</button>` : ''}</div></div></article>`).join('') : '<div class="empty-state">لا توجد قنوات بيع مسجلة.</div>';
  return `${renderHeading(PAGE_META.channels[0], PAGE_META.channels[1], addButton('channels', 'إضافة قناة'))}<div class="channel-card-grid">${cards}</div><div class="settings-note">تنبيه: اسم مالك الحساب هنا للتوثيق فقط. لا تضع كلمات المرور أو رموز التحقق أو بيانات الدفع في البرنامج. يجب أن يستخدم كل حساب صاحبه الحقيقي ووفق شروط المنصة.</div>`;
}
function renderSettings() {
  return `${renderHeading(PAGE_META.settings[0], PAGE_META.settings[1])}
    <div class="settings-grid"><article class="settings-card"><h3>النسخ الاحتياطي</h3><p>احفظ نسخة JSON من قاعدة البيانات على جهازك، أو استعد نسخة سابقة. احتفظ بنسخة في مكان آمن خارج الجهاز أيضًا.</p><div class="settings-actions"><button class="btn btn-primary" data-action="backup">⇩ إنشاء نسخة احتياطية</button><button class="btn btn-secondary" data-action="restore">⇧ استعادة نسخة</button></div></article>
    <article class="settings-card"><h3>تصدير السجلات</h3><p>يمكنك إخراج نسخة CSV من سجلات العملاء والطلبات والحركات المالية لاستخدامها في برامج أخرى عند الحاجة.</p><div class="settings-actions"><button class="btn btn-secondary" data-action="csv" data-type="clients">تصدير العملاء CSV</button><button class="btn btn-secondary" data-action="csv" data-type="orders">تصدير الطلبات CSV</button><button class="btn btn-secondary" data-action="csv" data-type="transactions">تصدير المالية CSV</button></div></article>
    <article class="settings-card"><h3>بيانات مساحة العمل</h3><p>INFINITY BUSINESS OS<br>الإصدار: ${escapeHtml(awaitVersion)}<br>التخزين: ملف محلي على جهاز Windows<br>الاتصال بالخادم: غير مستخدم</p><div class="settings-actions"><button class="btn btn-ghost" data-action="about">حول البرنامج</button></div></article>
    <article class="settings-card"><h3>الخصوصية وسلامة البيانات</h3><p>لا تضع كلمات مرور أو أرقام بطاقات أو مفاتيح API أو رموز تحقق. البرنامج لا يرسل البيانات إلى الإنترنت ولا يوفر مزامنة سحابية في هذا الإصدار.</p><div class="settings-note">النسخ الاحتياطي مسؤوليتك. جرّب الاستعادة على نسخة محفوظة، ولا تشارك ملفات البيانات مع أشخاص غير موثوقين.</div></article></div>`;
}
let awaitVersion = '1.1.0';
function renderSearch() {
  const q = currentSearch.trim().toLowerCase();
  const groups = Object.entries(SCHEMAS).map(([type, schema]) => {
    const matches = database[type].filter((item) => Object.values(item).some((v) => String(v ?? '').toLowerCase().includes(q)));
    return matches.map((item) => `<div class="mini-row"><div class="mini-avatar">${escapeHtml(String(item.name || item.title || schema.label).slice(0,1))}</div><main><strong>${escapeHtml(item.name || item.title || schema.label)}</strong><small>${escapeHtml(schema.label)} · ${escapeHtml(item.company || item.client || item.category || '')}</small></main><button class="btn btn-ghost" data-action="edit" data-type="${type}" data-id="${escapeHtml(item.id)}">فتح السجل</button></div>`).join('');
  }).join('');
  const any = Object.values(SCHEMAS).some((s, i) => {
    const type = Object.keys(SCHEMAS)[i]; return database[type].some((item) => Object.values(item).some((v) => String(v ?? '').toLowerCase().includes(q)));
  });
  return `${renderHeading('نتائج البحث', `نتائج البحث عن: ${currentSearch}`)}<section class="panel">${any ? `<div class="mini-list">${groups}</div>` : '<div class="empty-state"><strong>لا توجد نتائج مطابقة</strong>جرّب اسمًا أو كلمة مختلفة.</div>'}</section>`;
}
function renderPage() {
  if (!database) return;
  const meta = PAGE_META[currentPage] || PAGE_META.dashboard;
  $('#page-breadcrumb').textContent = meta[0];
  $$('.nav-item[data-nav]').forEach((button) => button.classList.toggle('active', button.dataset.nav === currentPage));
  let html = '';
  if (currentPage === 'dashboard') html = renderDashboard();
  else if (currentPage === 'finance') html = renderFinance();
  else if (currentPage === 'channels') html = renderChannels();
  else if (currentPage === 'settings') html = renderSettings();
  else if (currentPage === 'search') html = renderSearch();
  else html = renderTablePage(currentPage);
  $('#page-content').innerHTML = html;
  updateLeadCount();
  if (currentPage === 'dashboard') requestAnimationFrame(drawFinanceChart);
  if (currentPage === 'finance') {
    // Keep finance filters local to the finance page while using the transaction schema.
  }
}

function fieldMarkup(field, value) {
  const id = `field-${field.key}`;
  const required = field.required ? '<span class="required">*</span>' : '';
  const common = `id="${id}" name="${field.key}" data-field="${field.key}" ${field.required ? 'required' : ''}`;
  const val = value ?? (field.defaultToday ? today() : field.default ?? '');
  let control = '';
  if (field.type === 'select') {
    control = `<select ${common}><option value="">اختر...</option>${Object.entries(field.options).map(([key, label]) => `<option value="${escapeHtml(key)}" ${String(val) === key ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('')}</select>`;
  } else if (field.type === 'textarea') {
    control = `<textarea ${common} placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(val)}</textarea>`;
  } else {
    const type = field.type || 'text';
    control = `<input ${common} type="${type}" value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || '')}" ${field.min !== undefined ? `min="${field.min}"` : ''} ${type === 'number' ? 'step="0.01"' : ''}>`;
  }
  return `<div class="field ${field.full ? 'full' : ''}"><label for="${id}">${escapeHtml(field.label)} ${required}</label>${control}</div>`;
}
function openModal(type, id = null) {
  const schema = SCHEMAS[type];
  if (!schema) return;
  editing = { type, id };
  const existing = id ? database[type].find((item) => item.id === id) : null;
  $('#modal-eyebrow').textContent = existing ? 'تحديث السجل' : 'إضافة سجل جديد';
  $('#modal-title').textContent = existing ? `تعديل ${schema.label}` : `إضافة ${schema.label}`;
  $('#modal-submit').textContent = existing ? 'حفظ التعديلات' : 'حفظ البيانات';
  $('#form-error').textContent = '';
  $('#modal-fields').innerHTML = schema.fields.map((field) => fieldMarkup(field, existing?.[field.key])).join('');
  $('#modal-backdrop').classList.remove('hidden');
  const first = $('#modal-fields input, #modal-fields select, #modal-fields textarea');
  first?.focus();
}
function closeModal() {
  $('#modal-backdrop').classList.add('hidden');
  $('#record-form').reset();
  editing = null;
}
function collectForm() {
  const schema = SCHEMAS[editing.type];
  const result = {};
  for (const field of schema.fields) {
    const input = $(`[data-field="${field.key}"]`, $('#modal-fields'));
    let value = input?.value?.trim() ?? '';
    if (field.required && !value) throw new Error(`يرجى إدخال: ${field.label}`);
    if (field.type === 'number' && value !== '') {
      const numeric = Number(value);
      if (!Number.isFinite(numeric) || numeric < Number(field.min ?? 0)) throw new Error(`قيمة ${field.label} غير صحيحة.`);
      value = numeric;
    }
    if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('صيغة البريد الإلكتروني غير صحيحة.');
    if (field.type === 'url' && value && !/^https:\/\//i.test(value)) throw new Error('استخدم رابطًا يبدأ بـ https://');
    result[field.key] = value;
  }
  return result;
}
async function submitForm(event) {
  event.preventDefault();
  if (!editing) return;
  try {
    const values = collectForm();
    const { type, id } = editing;
    if (id) {
      const index = database[type].findIndex((item) => item.id === id);
      if (index < 0) throw new Error('لم يتم العثور على السجل المطلوب.');
      database[type][index] = { ...database[type][index], ...values, updatedAt: new Date().toISOString() };
    } else {
      database[type].unshift({ id: crypto.randomUUID(), ...values, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    await persist();
    closeModal();
    if (currentPage === 'search') currentPage = type;
    renderPage();
    showToast(id ? 'تم حفظ التعديلات بنجاح.' : 'تمت إضافة السجل بنجاح.');
  } catch (error) {
    $('#form-error').textContent = error.message || 'حدث خطأ أثناء حفظ البيانات.';
  }
}
async function deleteRecord(type, id) {
  const schema = SCHEMAS[type];
  const record = database[type].find((item) => item.id === id);
  if (!record) return;
  const title = record.name || record.title || schema.label;
  if (!confirm(`هل تريد حذف «${title}»؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
  database[type] = database[type].filter((item) => item.id !== id);
  await persist(); renderPage(); showToast('تم حذف السجل.');
}
async function exportBackup() {
  try {
    const result = await window.businessOS.exportBackup(database);
    if (!result.canceled) showToast('تم حفظ النسخة الاحتياطية بنجاح.');
  } catch (error) { showToast(error.message || 'تعذر إنشاء النسخة الاحتياطية.', 'error'); }
}
async function importBackup() {
  if (!confirm('ستحل بيانات النسخة الاحتياطية محل البيانات الحالية. أنشئ نسخة احتياطية من بياناتك الحالية أولًا. هل تريد المتابعة؟')) return;
  try {
    const result = await window.businessOS.importBackup();
    if (!result.canceled) { database = ensureDatabaseShape(result.data); renderPage(); showToast('تم استعادة النسخة الاحتياطية.'); }
  } catch (error) { showToast(error.message || 'تعذرت استعادة النسخة.', 'error'); }
}
function csvCell(value) { return `"${String(value ?? '').replace(/"/g, '""')}"`; }
async function exportCsv(type) {
  const records = database[type] || [];
  const schema = SCHEMAS[type];
  if (!schema) return;
  const keys = schema.fields.map((f) => f.key);
  const labels = schema.fields.map((f) => f.label);
  const rows = [labels.map(csvCell).join(','), ...records.map((r) => keys.map((k) => csvCell(r[k])).join(','))];
  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `INFINITY-${type}-${today()}.csv`; a.click(); URL.revokeObjectURL(url);
  showToast('تم تجهيز ملف CSV للتنزيل.');
}

$('#main-nav').addEventListener('click', (event) => {
  const button = event.target.closest('[data-nav]');
  if (button) { currentPage = button.dataset.nav; currentSearch = ''; activeListFilter = ''; $('#global-search').value = ''; renderPage(); }
});
$('#page-content').addEventListener('click', async (event) => {
  const nav = event.target.closest('[data-nav]');
  if (nav) { currentPage = nav.dataset.nav; activeListFilter = ''; renderPage(); return; }
  const action = event.target.closest('[data-action]');
  if (!action) return;
  const { action: name, type, id, url } = action.dataset;
  if (name === 'new') openModal(type);
  else if (name === 'edit') openModal(type, id);
  else if (name === 'delete') await deleteRecord(type, id);
  else if (name === 'backup') await exportBackup();
  else if (name === 'restore') await importBackup();
  else if (name === 'csv') exportCsv(type);
  else if (name === 'open-url') {
    try { await window.businessOS.openExternal(url); } catch (error) { showToast(error.message || 'تعذر فتح الرابط.', 'error'); }
  } else if (name === 'about') alert('INFINITY BUSINESS OS\nالإصدار 1.1.0\nمساحة عمل محلية لإدارة الأعمال.\nالبيانات تحفظ على هذا الجهاز فقط.');
});
$('#page-content').addEventListener('input', (event) => {
  if (event.target.id === 'table-search') {
    const query = event.target.value;
    const cursor = query.length;
    const tableType = event.target.dataset.tableType;
    const html = renderTablePage(tableType, { query });
    const holder = document.createElement('div'); holder.innerHTML = html;
    const oldCard = $('#page-content .table-card'); const newCard = $('.table-card', holder);
    if (oldCard && newCard) oldCard.replaceWith(newCard);
    const input = $('#table-search'); if (input) { input.focus(); input.setSelectionRange(cursor, cursor); }
  }
});
$('#page-content').addEventListener('change', (event) => {
  if (event.target.id === 'status-filter') {
    activeListFilter = event.target.value;
    const tableType = event.target.dataset.tableType;
    const html = renderTablePage(tableType, { query: $('#table-search')?.value || '' });
    const holder = document.createElement('div'); holder.innerHTML = html;
    const oldCard = $('#page-content .table-card'); const newCard = $('.table-card', holder);
    if (oldCard && newCard) oldCard.replaceWith(newCard);
  }
});
$('#record-form').addEventListener('submit', submitForm);
$('#modal-close').addEventListener('click', closeModal);
$('#modal-cancel').addEventListener('click', closeModal);
$('#modal-backdrop').addEventListener('click', (event) => { if (event.target.id === 'modal-backdrop') closeModal(); });
$('#backup-shortcut').addEventListener('click', exportBackup);
$('#global-search').addEventListener('input', (event) => {
  currentSearch = event.target.value;
  if (currentSearch.trim().length >= 2) currentPage = 'search';
  else if (currentPage === 'search') currentPage = 'dashboard';
  renderPage();
  const input = $('#global-search'); input.focus(); input.setSelectionRange(currentSearch.length, currentSearch.length);
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#global-search').focus(); }
  if (event.key === 'Escape' && !$('#modal-backdrop').classList.contains('hidden')) closeModal();
});
window.addEventListener('resize', () => { if (currentPage === 'dashboard') drawFinanceChart(); });

(async function initialize() {
  try {
    database = ensureDatabaseShape(await window.businessOS.loadData());
    awaitVersion = await window.businessOS.getVersion();
    renderPage();
  } catch (error) {
    $('#page-content').innerHTML = `<div class="empty-state"><strong>تعذر فتح قاعدة البيانات</strong><p>${escapeHtml(error.message || 'خطأ غير معروف')}</p><p>أغلق البرنامج وافتحه مرة أخرى. لا تحذف ملف البيانات يدويًا.</p></div>`;
  }
})();
