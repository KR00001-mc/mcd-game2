const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxdqBj8ot6YtEhEN5W4xvhnfI5-cacNTlIm1KTLNBz6MXxKLDwwf71wBMA5nXzH1SUL/exec';

const STORAGE_KEY_ACCOUNTS = 'cc_manager_accounts_v2';
const STORAGE_KEY_TXS = 'cc_manager_txs_v2';
const STORAGE_KEY_TODO_STATE = 'cc_manager_todo_state_v1';
const STORAGE_KEY_TUTORIAL_SEEN = 'cc_manager_tutorial_seen_v2';

const ACCOUNT_DEFS = [
  {
    id: 'free',
    bank: '滋賀銀行',
    name: '自由費',
    note: '日常決済・ATM引出・PayPay振替元',
    defaultBalance: 27194,
    goal: null,
    displayMode: 'usable'
  },
  {
    id: 'mc',
    bank: '滋賀銀行',
    name: 'マクド',
    note: 'マクド専用予算枠',
    defaultBalance: 3000,
    goal: null,
    displayMode: 'usable'
  },
  {
    id: 'travel',
    bank: 'ソニー銀行',
    name: '海外旅行積立貯金',
    note: '旅行決済・積立用',
    defaultBalance: 46000,
    goal: 200000,
    displayMode: 'usable'
  },
  {
    id: 'debt',
    bank: '現金',
    name: '父親借金返済',
    note: '現金手渡し返済（新規借入はマイナス計上）',
    defaultBalance: 57571,
    goal: 162033,
    displayMode: 'debt'
  },
  {
    id: 'nisa',
    bank: '関西みらい銀行',
    name: 'NISA積立（オルカン）',
    note: '父親に毎月1万円を渡して代理運用',
    defaultBalance: 20000,
    goal: 1000000,
    displayMode: 'investment'
  },
  {
    id: 'saving',
    bank: 'ゆうちょ銀行',
    name: '普通貯金',
    note: 'サブスク引落・利子付与口座',
    defaultBalance: 10851,
    goal: 200000,
    displayMode: 'usable'
  }
];

const INITIAL_HISTORY_SEED = [
  { id: 101, type: 'income', date: '2026-10-15', account: 'saving', amount: 3, memo: '利子等（ゆうちょ銀行）', cycleKey: null, paid: true },
  { id: 102, type: 'withdraw', date: '2026-10-25', account: 'saving', amount: 770, memo: 'サブスク引落（10月分）', cycleKey: null, paid: true },
  { id: 103, type: 'withdraw', date: '2026-10-28', account: 'debt', amount: 529, memo: '新規借入（現金）', cycleKey: null, paid: true },
  { id: 104, type: 'withdraw', date: '2026-10-30', account: 'debt', amount: 6900, memo: '新規借入（現金）', cycleKey: null, paid: true },
  { id: 105, type: 'withdraw', date: '2026-11-25', account: 'saving', amount: 770, memo: 'サブスク引落（11月分）', cycleKey: null, paid: true }
];

const DEFAULT_ALLOCATIONS = {
  free: 27194,
  mc: 3000,
  travel: 25000,
  debt: 20000,
  nisa: 10000,
  saving: 6000
};

const SHEET_TARGET_ACCOUNTS = ['travel', 'debt', 'nisa', 'saving'];
const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'];

let accountBalances = loadAccounts();
let transactions = loadTransactions();
let todoState = loadTodoState();
let currentTutorialStep = 1;
const totalTutorialSteps = 4;

const nowInit = new Date();
let calYear = nowInit.getFullYear();
let calMonth = nowInit.getMonth() + 1;
let selectedDateStr = formatDateISO(nowInit);

function syncToSpreadsheet(payload) {
  if (!GAS_WEB_APP_URL) return;
  fetch(GAS_WEB_APP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify(payload)
  }).catch(err => {
    console.error('Spreadsheet sync error:', err);
  });
}

function pushFullStateToCloud() {
  syncToSpreadsheet({
    action: 'sync_state',
    updatedAt: new Date().toISOString(),
    accountBalances,
    transactions,
    todoState
  });
}

async function pullFullStateFromCloud() {
  if (!GAS_WEB_APP_URL) return;
  try {
    const res = await fetch(`${GAS_WEB_APP_URL}?t=${Date.now()}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.status === 'ok') {
      if (data.accountBalances) {
        accountBalances = data.accountBalances;
        localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accountBalances));
      }
      if (Array.isArray(data.transactions)) {
        transactions = data.transactions;
        localStorage.setItem(STORAGE_KEY_TXS, JSON.stringify(transactions));
      }
      if (data.todoState && data.todoState.monthKey === getCurrentMonthKey()) {
        todoState = data.todoState;
        localStorage.setItem(STORAGE_KEY_TODO_STATE, JSON.stringify(todoState));
      }
      renderAll();
    } else if (data && data.status === 'empty') {
      pushFullStateToCloud();
    }
  } catch (err) {
    console.error('Cloud load error:', err);
  }
}

function formatYearMonthForSheet(dateStr) {
  const [y, m] = dateStr.split('-').map(Number);
  return `${y}/${m}`;
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function loadAccounts() {
  const saved = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
  if (saved) return JSON.parse(saved);
  const initial = {};
  ACCOUNT_DEFS.forEach(acc => {
    initial[acc.id] = acc.defaultBalance;
  });
  return initial;
}

function saveAccounts() {
  localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accountBalances));
}

function loadTransactions() {
  const saved = localStorage.getItem(STORAGE_KEY_TXS);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(STORAGE_KEY_TXS, JSON.stringify(INITIAL_HISTORY_SEED));
  return [...INITIAL_HISTORY_SEED];
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY_TXS, JSON.stringify(transactions));
}

function loadTodoState() {
  const currentMonth = getCurrentMonthKey();
  const saved = localStorage.getItem(STORAGE_KEY_TODO_STATE);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.monthKey === currentMonth) {
      return parsed;
    }
  }
  return {
    monthKey: currentMonth,
    allocations: { ...DEFAULT_ALLOCATIONS },
    checked: {},
    forceExpand: false
  };
}

function saveTodoState() {
  localStorage.setItem(STORAGE_KEY_TODO_STATE, JSON.stringify(todoState));
}

function getAccountDef(id) {
  return ACCOUNT_DEFS.find(a => a.id === id) || ACCOUNT_DEFS[0];
}

function formatAccountLabel(id) {
  const acc = getAccountDef(id);
  return `${acc.bank}（${acc.name}）`;
}

function formatYen(num) {
  return '¥' + Number(num).toLocaleString('ja-JP');
}

function formatDateISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateISO(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function nthWeekdayOfMonth(year, month, weekday, n) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const offset = (weekday - firstDay + 7) % 7;
  return 1 + offset + (n - 1) * 7;
}

function getVernalEquinoxDay(year) {
  return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
}

function getAutumnalEquinoxDay(year) {
  return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
}

function isFixedHoliday(y, m, d) {
  if (m === 1 && d === 1) return true;
  if (m === 1 && d === nthWeekdayOfMonth(y, 1, 1, 2)) return true;
  if (m === 2 && d === 11) return true;
  if (m === 2 && d === 23) return true;
  if (m === 3 && d === getVernalEquinoxDay(y)) return true;
  if (m === 4 && d === 29) return true;
  if (m === 5 && (d === 3 || d === 4 || d === 5)) return true;
  if (m === 7 && d === nthWeekdayOfMonth(y, 7, 1, 3)) return true;
  if (m === 8 && d === 11) return true;
  if (m === 9 && d === nthWeekdayOfMonth(y, 9, 1, 3)) return true;
  if (m === 9 && d === getAutumnalEquinoxDay(y)) return true;
  if (m === 10 && d === nthWeekdayOfMonth(y, 10, 1, 2)) return true;
  if (m === 11 && (d === 3 || d === 23)) return true;
  return false;
}

function isNationalHoliday(dateObj) {
  const y = dateObj.getFullYear();
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();

  if (isFixedHoliday(y, m, d)) return true;

  const prev = new Date(y, m - 1, d - 1);
  const next = new Date(y, m - 1, d + 1);
  if (isFixedHoliday(prev.getFullYear(), prev.getMonth() + 1, prev.getDate()) &&
      isFixedHoliday(next.getFullYear(), next.getMonth() + 1, next.getDate())) {
    return true;
  }

  let check = new Date(y, m - 1, d - 1);
  while (true) {
    const cy = check.getFullYear();
    const cm = check.getMonth() + 1;
    const cd = check.getDate();
    if (!isFixedHoliday(cy, cm, cd)) break;
    if (check.getDay() === 0) return true;
    check = new Date(cy, cm - 1, cd - 1);
  }

  return false;
}

function isBankHoliday(dateObj) {
  const dow = dateObj.getDay();
  if (dow === 0 || dow === 6) return true;

  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  if ((m === 12 && d === 31) || (m === 1 && (d === 2 || d === 3))) {
    return true;
  }

  return isNationalHoliday(dateObj);
}

function getActualSalaryDate(year, month) {
  const nominal = new Date(year, month - 1, 15);
  const actual = new Date(nominal);
  while (isBankHoliday(actual)) {
    actual.setDate(actual.getDate() - 1);
  }
  return {
    nominal,
    actual,
    isShifted: nominal.getTime() !== actual.getTime()
  };
}

function getActualCardPayDate(year, month) {
  const nominal = new Date(year, month - 1, 10);
  const actual = new Date(nominal);
  while (isBankHoliday(actual)) {
    actual.setDate(actual.getDate() + 1);
  }
  return {
    nominal,
    actual,
    isShifted: nominal.getTime() !== actual.getTime()
  };
}

function formatMonthDayWithWeek(dateObj) {
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  const w = WEEKDAYS_JA[dateObj.getDay()];
  return `${m}月${d}日(${w})`;
}

function getPaymentCycleKey(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  let payYear = y;
  let payMonth = m;

  if (d <= 15) {
    payMonth += 1;
  } else {
    payMonth += 2;
  }

  if (payMonth > 12) {
    payYear += Math.floor((payMonth - 1) / 12);
    payMonth = ((payMonth - 1) % 12) + 1;
  }

  return `${payYear}-${String(payMonth).padStart(2, '0')}`;
}

function formatCycleLabel(cycleKey) {
  if (!cycleKey) return '即時反映';
  const [y, m] = cycleKey.split('-').map(Number);
  const payInfo = getActualCardPayDate(y, m);
  const actualStr = formatMonthDayWithWeek(payInfo.actual);
  if (payInfo.isShifted) {
    return `${y}年${actualStr}払い（後ろ倒し）`;
  }
  return `${y}年${actualStr}払い`;
}

function getCyclePeriodText(cycleKey) {
  const [y, m] = cycleKey.split('-').map(Number);
  let startYear = y;
  let startMonth = m - 2;
  let endYear = y;
  let endMonth = m - 1;

  if (startMonth <= 0) {
    startYear -= 1;
    startMonth += 12;
  }
  if (endMonth <= 0) {
    endYear -= 1;
    endMonth += 12;
  }

  return `対象期間: ${startYear}/${startMonth}/16 〜 ${endYear}/${endMonth}/15`;
}

function getUpcomingCycleKeys() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const y = today.getFullYear();
  const m = today.getMonth() + 1;

  const thisMonthPay = getActualCardPayDate(y, m);

  let nextPayYear = y;
  let nextPayMonth = today.getTime() <= thisMonthPay.actual.getTime() ? m : m + 1;

  if (nextPayMonth > 12) {
    nextPayYear += 1;
    nextPayMonth -= 12;
  }

  let futurePayYear = nextPayYear;
  let futurePayMonth = nextPayMonth + 1;
  if (futurePayMonth > 12) {
    futurePayYear += 1;
    futurePayMonth -= 12;
  }

  const nextKey = `${nextPayYear}-${String(nextPayMonth).padStart(2, '0')}`;
  const futureKey = `${futurePayYear}-${String(futurePayMonth).padStart(2, '0')}`;

  return { nextKey, futureKey };
}

function calculateCycleSummary(cycleKey) {
  const targetTxs = transactions.filter(t => t.type === 'card' && t.cycleKey === cycleKey && !t.paid);
  const byAccount = {};
  ACCOUNT_DEFS.forEach(a => { byAccount[a.id] = 0; });
  let total = 0;

  targetTxs.forEach(item => {
    byAccount[item.account] = (byAccount[item.account] || 0) + item.amount;
    total += item.amount;
  });

  return { total, byAccount, count: targetTxs.length };
}

function getTargetPayCycleForSalary(year, month) {
  let payYear = year;
  let payMonth = month + 1;
  if (payMonth > 12) {
    payYear += 1;
    payMonth -= 12;
  }
  return `${payYear}-${String(payMonth).padStart(2, '0')}`;
}

function buildTodoItems(y, m) {
  const targetPayCycleKey = getTargetPayCycleForSalary(y, m);
  const cycleSummary = calculateCycleSummary(targetPayCycleKey);
  const cardByAcc = cycleSummary.byAccount;
  const alloc = todoState.allocations || DEFAULT_ALLOCATIONS;

  const netTravel = (alloc.travel || 0) - (cardByAcc.travel || 0);
  const netSaving = (alloc.saving || 0) - (cardByAcc.saving || 0);
  const netNisa = (alloc.nisa || 0) - (cardByAcc.nisa || 0);
  const netDebt = (alloc.debt || 0) - (cardByAcc.debt || 0);

  const depositTravel = Math.max(0, netTravel);
  const depositSaving = Math.max(0, netSaving);
  const depositNisa = Math.max(0, netNisa);
  const handoverDebt = Math.max(0, netDebt);

  const withdrawTotal = depositTravel + depositSaving + depositNisa + handoverDebt;
  const totalOffsetAmount =
    Math.min(alloc.travel || 0, cardByAcc.travel || 0) +
    Math.min(alloc.saving || 0, cardByAcc.saving || 0) +
    Math.min(alloc.nisa || 0, cardByAcc.nisa || 0) +
    Math.min(alloc.debt || 0, cardByAcc.debt || 0);

  const shigaRemain = (alloc.free || 0) + (alloc.mc || 0) + totalOffsetAmount;

  const items = [];

  if (withdrawTotal > 0) {
    items.push({
      id: 'withdraw_shiga',
      stepTag: 'STEP 1: 引き出し',
      isWithdraw: true,
      title: '滋賀銀行ATMで現金を引き出す',
      amount: withdrawTotal,
      desc: totalOffsetAmount > 0
        ? `クレカ引落相殺分 ${formatYen(totalOffsetAmount)} を自動差し引き済み（滋賀銀行へ残す自由費・引落充当計 ${formatYen(shigaRemain)}）`
        : `口座に残す自由費・マクド計 ${formatYen(shigaRemain)} を除いた他口座・手渡し分を一括引出`
    });
  }

  if (depositTravel > 0) {
    const used = cardByAcc.travel || 0;
    items.push({
      id: 'deposit_travel',
      stepTag: 'STEP 2: ATM入金',
      isWithdraw: false,
      title: 'ソニー銀行ATMへ入金（海外旅行積立貯金）',
      amount: depositTravel,
      desc: used > 0
        ? `積立予定 ${formatYen(alloc.travel)} − クレカ旅行利用 ${formatYen(used)} の差額のみ入金`
        : 'セブン銀行・イオン銀行・ローソン銀行等の提携ATMから入金'
    });
  } else if (netTravel < 0) {
    items.push({
      id: 'transfer_travel_shortage',
      stepTag: '不足分振込',
      isWithdraw: true,
      title: 'ソニー銀行 → 滋賀銀行へ不足分を振込・移動',
      amount: Math.abs(netTravel),
      desc: `クレカ旅行利用 ${formatYen(cardByAcc.travel)} が今月積立 ${formatYen(alloc.travel)} を上回っているため、差額を滋賀銀行へ移動`
    });
  }

  if (depositSaving > 0) {
    const used = cardByAcc.saving || 0;
    items.push({
      id: 'deposit_saving',
      stepTag: 'STEP 3: ATM入金',
      isWithdraw: false,
      title: 'ゆうちょ銀行ATMへ入金（普通貯金）',
      amount: depositSaving,
      desc: used > 0
        ? `積立予定 ${formatYen(alloc.saving)} − クレカ利用 ${formatYen(used)} の差額のみ入金`
        : 'ゆうちょATMへ入金（サブスク引落等の引き落とし口座）'
    });
  } else if (netSaving < 0) {
    items.push({
      id: 'transfer_saving_shortage',
      stepTag: '不足分振込',
      isWithdraw: true,
      title: 'ゆうちょ銀行 → 滋賀銀行へ不足分を振込・移動',
      amount: Math.abs(netSaving),
      desc: `クレカ利用 ${formatYen(cardByAcc.saving)} が今月積立 ${formatYen(alloc.saving)} を上回っているため差額を移動`
    });
  }

  if (depositNisa > 0) {
    const used = cardByAcc.nisa || 0;
    items.push({
      id: 'deposit_nisa',
      stepTag: 'STEP 4: ATM入金 / 手渡し',
      isWithdraw: false,
      title: '関西みらい銀行ATM入金（NISA積立・オルカン）',
      amount: depositNisa,
      desc: used > 0
        ? `積立予定 ${formatYen(alloc.nisa)} − クレカ利用 ${formatYen(used)} の差額を対応`
        : '入金後、父親へ1万円を渡して代理運用を依頼'
    });
  } else if (netNisa < 0) {
    items.push({
      id: 'transfer_nisa_shortage',
      stepTag: '不足分振込',
      isWithdraw: true,
      title: '関西みらい銀行 → 滋賀銀行へ不足分を振込・移動',
      amount: Math.abs(netNisa),
      desc: `クレカ利用 ${formatYen(cardByAcc.nisa)} が今月積立 ${formatYen(alloc.nisa)} を上回っているため差額を移動`
    });
  }

  if (handoverDebt > 0) {
    const used = cardByAcc.debt || 0;
    items.push({
      id: 'handover_debt',
      stepTag: 'STEP 5: 現金手渡し',
      isWithdraw: false,
      title: '父親へ借金返済分を現金で渡す',
      amount: handoverDebt,
      desc: used > 0
        ? `返済予定 ${formatYen(alloc.debt)} − クレカ立替 ${formatYen(used)} の差額を手渡し`
        : '手渡し完了後、残高・目標進捗を確認'
    });
  }

  return { items, withdrawTotal };
}

function applyDailyLayoutPriority() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const y = today.getFullYear();
  const m = today.getMonth() + 1;
  const d = today.getDate();

  const cardPayInfo = getActualCardPayDate(y, m);
  const salaryInfo = getActualSalaryDate(y, m);

  const { items } = buildTodoItems(y, m);
  const isTodoAllDone = items.length > 0 && items.every(item => Boolean(todoState.checked[item.id]));

  let modeLabel = '';
  let orderMap = {};

  if (today.getTime() <= cardPayInfo.actual.getTime()) {
    modeLabel = '優先: 引落・給与明細確認';
    orderMap = {
      'sec-banner': 1,
      'sec-next-pay': 2,
      'sec-accounts': 3,
      'sec-input': 4,
      'sec-todo': 5,
      'sec-future-pay': 6,
      'sec-calendar': 7,
      'sec-history': 8
    };
  } else if (today.getTime() < salaryInfo.actual.getTime()) {
    modeLabel = '優先: 15日締め前チェック';
    orderMap = {
      'sec-banner': 1,
      'sec-input': 2,
      'sec-next-pay': 3,
      'sec-accounts': 4,
      'sec-todo': 5,
      'sec-future-pay': 6,
      'sec-calendar': 7,
      'sec-history': 8
    };
  } else if (d <= 19 && !isTodoAllDone) {
    modeLabel = '優先: 給料日ATM移動TODO';
    orderMap = {
      'sec-banner': 1,
      'sec-todo': 2,
      'sec-accounts': 3,
      'sec-input': 4,
      'sec-next-pay': 5,
      'sec-future-pay': 6,
      'sec-calendar': 7,
      'sec-history': 8
    };
  } else {
    modeLabel = '優先: 日常利用・残高確認';
    orderMap = {
      'sec-banner': 1,
      'sec-input': 2,
      'sec-accounts': 3,
      'sec-next-pay': 4,
      'sec-future-pay': 5,
      'sec-calendar': 6,
      'sec-history': 7,
      'sec-todo': 8
    };
  }

  Object.keys(orderMap).forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.style.order = orderMap[id];
    }
  });

  const tagEl = document.getElementById('priorityModeTag');
  if (tagEl) {
    tagEl.textContent = modeLabel;
  }
}

function renderTodoList() {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth() + 1;
  const salaryInfo = getActualSalaryDate(y, m);

  const nextDay1 = new Date(salaryInfo.actual);
  nextDay1.setDate(nextDay1.getDate() + 1);
  const nextDay2 = new Date(salaryInfo.actual);
  nextDay2.setDate(nextDay2.getDate() + 2);

  document.getElementById('todoMonthBadge').textContent = `${m}月給与分 ATM移動TODO（自動相殺対応）`;
  document.getElementById('todoGuideText').textContent =
    `給料日 ${formatMonthDayWithWeek(salaryInfo.actual)} の翌日 ${formatMonthDayWithWeek(nextDay1)}・翌々日 ${formatMonthDayWithWeek(nextDay2)} 頃に実施`;

  const { items, withdrawTotal } = buildTodoItems(y, m);

  const listEl = document.getElementById('paydayTodoList');
  listEl.innerHTML = '';

  let completedCount = 0;
  items.forEach(item => {
    if (todoState.checked[item.id]) completedCount += 1;
  });

  const totalCount = items.length;
  const isAllDone = totalCount > 0 && completedCount === totalCount;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  document.getElementById('todoProgressBar').style.width = `${percent}%`;
  document.getElementById('todoProgressLabel').textContent = `完了: ${completedCount} / ${totalCount} 項目`;
  document.getElementById('todoTotalWithdrawLabel').textContent = `ATM引出合計: ${formatYen(withdrawTotal)}`;

  if (isAllDone && !todoState.forceExpand) {
    const doneBox = document.createElement('li');
    doneBox.className = 'todo-all-done-box';
    doneBox.innerHTML = `
      <div class="todo-all-done-msg">今月のATM資金移動・手渡しはすべて完了しました</div>
      <button type="button" class="btn-outline-sm" id="expandTodoBtn">項目を再表示</button>
    `;
    listEl.appendChild(doneBox);

    document.getElementById('expandTodoBtn').addEventListener('click', () => {
      todoState.forceExpand = true;
      renderTodoList();
    });
    return;
  }

  if (!isAllDone) {
    todoState.forceExpand = false;
  }

  items.forEach(item => {
    const isChecked = Boolean(todoState.checked[item.id]);

    const li = document.createElement('li');
    li.className = `todo-item ${isChecked ? 'completed' : ''}`;
    li.innerHTML = `
      <input type="checkbox" class="todo-checkbox" data-todo-id="${item.id}" ${isChecked ? 'checked' : ''}>
      <div class="todo-content">
        <div class="todo-top-row">
          <span class="todo-step-tag ${item.isWithdraw ? 'withdraw' : ''}">${item.stepTag}</span>
          <span class="todo-amount">${formatYen(item.amount)}</span>
        </div>
        <div class="todo-title">${item.title}</div>
        <div class="todo-desc">${item.desc}</div>
      </div>
    `;

    li.addEventListener('click', e => {
      if (e.target.classList.contains('todo-checkbox')) return;
      todoState.checked[item.id] = !todoState.checked[item.id];
      todoState.forceExpand = false;
      saveTodoState();
      pushFullStateToCloud();
      renderTodoList();
      applyDailyLayoutPriority();
    });

    const checkbox = li.querySelector('.todo-checkbox');
    checkbox.addEventListener('change', () => {
      todoState.checked[item.id] = checkbox.checked;
      todoState.forceExpand = false;
      saveTodoState();
      pushFullStateToCloud();
      renderTodoList();
      applyDailyLayoutPriority();
    });

    listEl.appendChild(li);
  });

  if (isAllDone && todoState.forceExpand) {
    const collapseLi = document.createElement('li');
    collapseLi.className = 'todo-collapse-wrap';
    collapseLi.innerHTML = `<button type="button" class="btn-outline-sm btn-block" id="collapseTodoBtn">リストを折りたたむ</button>`;
    listEl.appendChild(collapseLi);

    document.getElementById('collapseTodoBtn').addEventListener('click', () => {
      todoState.forceExpand = false;
      renderTodoList();
    });
  }
}

function getEventsForDate(dateStr) {
  const dateObj = parseDateISO(dateStr);
  const y = dateObj.getFullYear();
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  const events = [];

  const salaryInfo = getActualSalaryDate(y, m);
  if (formatDateISO(salaryInfo.actual) === dateStr) {
    events.push({
      type: 'salary',
      shortLabel: '給料日',
      title: salaryInfo.isShifted
        ? '給与振込日（15日が休日のため前倒し支給 / 翌日以降にATM振り分け）'
        : '給与振込日（翌日以降に滋賀銀行ATMから引き出して各行へ入金）'
    });
  }

  const payInfo = getActualCardPayDate(y, m);
  if (formatDateISO(payInfo.actual) === dateStr) {
    const cycleKey = `${y}-${String(m).padStart(2, '0')}`;
    const summary = calculateCycleSummary(cycleKey);
    events.push({
      type: 'pay',
      shortLabel: '引落日',
      title: payInfo.isShifted
        ? `クレカ引落日（10日が休日のため後ろ倒し / 予定額 ${formatYen(summary.total)}）`
        : `クレカ引落日（予定額 ${formatYen(summary.total)}）`
    });
  }

  if (d === 15) {
    events.push({
      type: 'close',
      shortLabel: '締め日',
      title: 'クレカ利用締め日（本日までの利用が翌月10日払い）'
    });
  }

  if (d === 10) {
    events.push({
      type: 'memo',
      shortLabel: '明細確認',
      title: '給与明細確認目安日（給与一括分配ボタンから予算加算）'
    });
  }

  const dayOutTxs = transactions.filter(t => t.date === dateStr && (t.type === 'card' || t.type === 'withdraw'));
  if (dayOutTxs.length > 0) {
    const outTotal = dayOutTxs.reduce((sum, item) => sum + item.amount, 0);
    events.push({
      type: 'spend',
      shortLabel: `-${formatYen(outTotal)}`,
      title: `支出・クレカ利用 ${dayOutTxs.length}件（合計 ${formatYen(outTotal)}）`,
      items: dayOutTxs
    });
  }

  const dayInTxs = transactions.filter(t => t.date === dateStr && t.type === 'income');
  if (dayInTxs.length > 0) {
    const inTotal = dayInTxs.reduce((sum, item) => sum + item.amount, 0);
    events.push({
      type: 'income',
      shortLabel: `+${formatYen(inTotal)}`,
      title: `臨時収入・利子 ${dayInTxs.length}件（合計 +${formatYen(inTotal)}）`,
      items: dayInTxs
    });
  }

  return events;
}

function renderActionBanner() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const y = today.getFullYear();
  const m = today.getMonth() + 1;
  const d = today.getDate();

  const cardPayInfo = getActualCardPayDate(y, m);
  const salaryInfo = getActualSalaryDate(y, m);

  const titleEl = document.getElementById('actionBannerTitle');
  const descEl = document.getElementById('actionBannerDesc');
  const pillsEl = document.getElementById('schedulePills');

  const cardPayText = `今月引落日: ${formatMonthDayWithWeek(cardPayInfo.actual)}${cardPayInfo.isShifted ? ' [後ろ倒し]' : ''}`;
  const salaryText = `今月給料日: ${formatMonthDayWithWeek(salaryInfo.actual)}${salaryInfo.isShifted ? ' [前倒し]' : ''}`;

  pillsEl.innerHTML = `
    <span class="schedule-pill ${cardPayInfo.isShifted ? 'shifted' : ''}">${cardPayText}</span>
    <span class="schedule-pill ${salaryInfo.isShifted ? 'shifted' : ''}">${salaryText}</span>
  `;

  if (today.getTime() <= cardPayInfo.actual.getTime()) {
    titleEl.textContent = `【引落待機】${formatMonthDayWithWeek(cardPayInfo.actual)}の引き落とし＆給与明細確認期間`;
    descEl.textContent = '10日頃に給与明細が出たら「給与一括分配」で加算し、引き落とし完了後に精算ボタンを押してください。';
  } else if (today.getTime() < salaryInfo.actual.getTime()) {
    titleEl.textContent = `【給料日直前】${formatMonthDayWithWeek(salaryInfo.actual)}に給与振込`;
    descEl.textContent = `給料日翌日以降に滋賀銀行ATMから引き出し、各行ATMへ入金します。${salaryInfo.isShifted ? '（※給料日は前倒しですが、クレカ締め日は15日です）' : ''}`;
  } else if (d <= 19) {
    titleEl.textContent = `【ATM振り分け期間】給料日後の資金移動TODOをチェック`;
    descEl.textContent = 'クレカ利用分を自動相殺した差額だけを引き出し、ソニー・ゆうちょ・関西みらい銀行への入金と父親への手渡しを進めましょう。';
  } else {
    titleEl.textContent = `【翌々月サイクル】16日〜翌月15日の利用期間`;
    descEl.textContent = '今からのクレカ利用分は来月給与からの引き落としです。実質使える残高内で管理しましょう。';
  }
}

function renderDashboard() {
  const { nextKey, futureKey } = getUpcomingCycleKeys();
  const today = new Date();
  const day = today.getDate();

  const [ny, nm] = nextKey.split('-').map(Number);
  const nextPayInfo = getActualCardPayDate(ny, nm);

  const nextSummary = calculateCycleSummary(nextKey);
  document.getElementById('nextPayDateLabel').textContent = `次回 ${ny}年${formatMonthDayWithWeek(nextPayInfo.actual)} 引き落とし`;
  document.getElementById('nextPayTotal').textContent = formatYen(nextSummary.total);
  document.getElementById('nextPayPeriodText').textContent = getCyclePeriodText(nextKey);

  const shiftNoteEl = document.getElementById('nextPayShiftNote');
  if (nextPayInfo.isShifted) {
    shiftNoteEl.textContent = `※本来の10日が休日のため、翌営業日の${formatMonthDayWithWeek(nextPayInfo.actual)}に後ろ倒しされます`;
    shiftNoteEl.classList.remove('hidden');
  } else {
    shiftNoteEl.classList.add('hidden');
  }

  const statusEl = document.getElementById('closingStatusText');
  if (day >= 11 && day <= 15) {
    statusEl.textContent = '15日締めまで集計中（今月給与から確保）';
  } else {
    statusEl.textContent = '金額確定済み（引き落とし待ち）';
  }

  renderBreakdownList('nextPayBreakdown', nextSummary.byAccount);

  const futureSummary = calculateCycleSummary(futureKey);
  document.getElementById('futurePayTotal').textContent = formatYen(futureSummary.total);
  document.getElementById('futurePayPeriodText').textContent = `${formatCycleLabel(futureKey)}（${getCyclePeriodText(futureKey)}）`;
  renderBreakdownList('futurePayBreakdown', futureSummary.byAccount);
}

function renderBreakdownList(elementId, byAccount) {
  const listEl = document.getElementById(elementId);
  listEl.innerHTML = '';

  ACCOUNT_DEFS.forEach(acc => {
    const val = byAccount[acc.id] || 0;
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${acc.bank}（${acc.name}）</span>
      <strong>${formatYen(val)}</strong>
    `;
    listEl.appendChild(li);
  });
}

function renderAccounts() {
  const listEl = document.getElementById('accountList');
  listEl.innerHTML = '';

  const unpaidCardTxs = transactions.filter(t => t.type === 'card' && !t.paid);
  const reservedByAcc = {};
  ACCOUNT_DEFS.forEach(a => { reservedByAcc[a.id] = 0; });
  unpaidCardTxs.forEach(t => {
    reservedByAcc[t.account] = (reservedByAcc[t.account] || 0) + t.amount;
  });

  ACCOUNT_DEFS.forEach(acc => {
    const rawBal = accountBalances[acc.id] || 0;
    const reserved = reservedByAcc[acc.id] || 0;
    const usable = rawBal - reserved;

    let mainLabel = '実質使える額';
    let mainAmount = usable;
    let detailHtml = `
      <div>現在残高: <strong>${formatYen(rawBal)}</strong></div>
      <div>クレカ引落予約: ${formatYen(reserved)}</div>
    `;

    if (acc.displayMode === 'debt') {
      const remainDebt = Math.max(0, (acc.goal || 0) - rawBal);
      mainLabel = '返済累計額';
      mainAmount = rawBal;
      detailHtml = `
        <div>借金総額: <strong>${formatYen(acc.goal || 0)}</strong></div>
        <div>残り残債: ${formatYen(remainDebt)}</div>
      `;
    } else if (acc.displayMode === 'investment') {
      const remainGoal = Math.max(0, (acc.goal || 0) - rawBal);
      mainLabel = '積立運用累計';
      mainAmount = rawBal;
      detailHtml = `
        <div>目標額: <strong>${formatYen(acc.goal || 0)}</strong></div>
        <div>目標まであと: ${formatYen(remainGoal)}</div>
      `;
    }

    let goalHtml = '';
    if (acc.goal) {
      const percent = Math.min(100, Math.max(0, Math.round((rawBal / acc.goal) * 100)));
      const remainGoal = Math.max(0, acc.goal - rawBal);
      const goalPrefix = acc.displayMode === 'debt' ? '返済率' : '達成率';
      const remainPrefix = acc.displayMode === 'debt' ? '完済まであと' : 'あと';
      goalHtml = `
        <div class="goal-wrap">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${percent}%"></div>
          </div>
          <div class="goal-sub">
            <span>目標 ${formatYen(acc.goal)}（${goalPrefix} ${percent}%）</span>
            <span>${remainPrefix} ${formatYen(remainGoal)}</span>
          </div>
        </div>
      `;
    }

    const card = document.createElement('div');
    card.className = 'account-card';
    card.innerHTML = `
      <div class="account-top">
        <div class="account-name-wrap">
          <span class="account-bank">${acc.bank}</span>
          <span class="account-title">${acc.name}</span>
          <span class="account-note">${acc.note}</span>
        </div>
        <button type="button" class="account-edit-btn" data-acc-id="${acc.id}">残高修正</button>
      </div>
      <div class="account-balances">
        <div>
          <span class="helper-text">${mainLabel}</span>
          <div class="bal-usable ${mainAmount < 0 ? 'negative' : ''}">${formatYen(mainAmount)}</div>
        </div>
        <div class="bal-detail">
          ${detailHtml}
        </div>
      </div>
      ${goalHtml}
    `;
    listEl.appendChild(card);
  });
}

function renderCalendar() {
  document.getElementById('calendarMonthTitle').textContent = `${calYear}年${calMonth}月`;
  const gridEl = document.getElementById('calendarGrid');
  gridEl.innerHTML = '';

  const firstDayOfWeek = new Date(calYear, calMonth - 1, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();
  const todayStr = formatDateISO(new Date());

  for (let i = 0; i < firstDayOfWeek; i++) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'cal-cell empty';
    gridEl.appendChild(emptyDiv);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(calYear, calMonth - 1, day);
    const dateStr = formatDateISO(dateObj);
    const dow = dateObj.getDay();
    const holiday = isNationalHoliday(dateObj) || dow === 0;

    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    if (holiday) cell.classList.add('holiday');
    if (dow === 6) cell.classList.add('sat');
    if (dateStr === todayStr) cell.classList.add('today');
    if (dateStr === selectedDateStr) cell.classList.add('selected');

    const dayNumEl = document.createElement('span');
    dayNumEl.className = 'cal-day-num';
    dayNumEl.textContent = day;
    cell.appendChild(dayNumEl);

    const tagsWrap = document.createElement('div');
    tagsWrap.className = 'cal-tags';

    const events = getEventsForDate(dateStr);
    events.forEach(ev => {
      const tag = document.createElement('span');
      tag.className = `cal-tag tag-${ev.type}`;
      tag.textContent = ev.shortLabel;
      tagsWrap.appendChild(tag);
    });

    cell.appendChild(tagsWrap);
    cell.addEventListener('click', () => {
      selectedDateStr = dateStr;
      document.getElementById('txDate').value = dateStr;
      updateCyclePreview();
      renderCalendar();
      renderSelectedDayPanel();
    });

    gridEl.appendChild(cell);
  }
}

function renderSelectedDayPanel() {
  const dateObj = parseDateISO(selectedDateStr);
  const label = `${dateObj.getFullYear()}年${formatMonthDayWithWeek(dateObj)}`;
  document.getElementById('selectedDateLabel').textContent = label;

  const cycleKey = getPaymentCycleKey(selectedDateStr);
  document.getElementById('selectedCycleTag').textContent = `クレカなら${formatCycleLabel(cycleKey)}`;

  const listEl = document.getElementById('selectedEventList');
  listEl.innerHTML = '';

  const events = getEventsForDate(selectedDateStr);
  if (events.length === 0) {
    listEl.innerHTML = '<li class="selected-empty">この日の登録イベント・入出金はありません</li>';
    return;
  }

  events.forEach(ev => {
    const li = document.createElement('li');
    li.className = `selected-event-item ev-${ev.type}`;
    li.innerHTML = `<span>${escapeHtml(ev.title)}</span>`;
    listEl.appendChild(li);

    if (ev.items) {
      ev.items.forEach(tx => {
        const subLi = document.createElement('li');
        subLi.className = `selected-event-item ev-${ev.type}`;
        const sign = tx.type === 'income' ? '+' : '-';
        const typeTag = tx.type === 'card' ? '[クレカ]' : tx.type === 'withdraw' ? '[即時出金]' : '[入金]';
        subLi.innerHTML = `
          <span>・${typeTag} ${escapeHtml(tx.memo)}（${formatAccountLabel(tx.account)}）</span>
          <strong>${sign}${formatYen(tx.amount)}</strong>
        `;
        listEl.appendChild(subLi);
      });
    }
  });
}

function renderHistory() {
  const listEl = document.getElementById('historyList');
  const filter = document.getElementById('filterHistory').value;
  listEl.innerHTML = '';

  const filtered = transactions
    .filter(t => {
      if (filter === 'unpaid') return t.type === 'card' && !t.paid;
      if (filter === 'cashflow') return t.type === 'withdraw' || t.type === 'income';
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  if (filtered.length === 0) {
    listEl.innerHTML = '<li class="helper-text">該当する履歴はありません</li>';
    return;
  }

  filtered.forEach(item => {
    const li = document.createElement('li');
    const isPaidCard = item.type === 'card' && item.paid;
    li.className = `history-item ${isPaidCard ? 'paid' : ''}`;

    let typeLabel = '';
    let amountClass = '';
    let sign = '';
    if (item.type === 'card') {
      typeLabel = `クレカ / ${formatCycleLabel(item.cycleKey)}${item.paid ? '（引落済）' : ''}`;
      amountClass = 'amount-minus';
      sign = '-';
    } else if (item.type === 'withdraw') {
      typeLabel = '即時出金・振替（残高反映済）';
      amountClass = 'amount-minus';
      sign = '-';
    } else {
      typeLabel = '臨時収入・利子（残高加算済）';
      amountClass = 'amount-plus';
      sign = '+';
    }

    li.innerHTML = `
      <div class="history-info">
        <span class="history-title">${escapeHtml(item.memo)}</span>
        <span class="history-meta">${item.date} / ${formatAccountLabel(item.account)} / ${typeLabel}</span>
      </div>
      <div class="history-right">
        <span class="history-amount ${amountClass}">${sign}${formatYen(item.amount)}</span>
        <button type="button" class="delete-btn" data-id="${item.id}">削除</button>
      </div>
    `;
    listEl.appendChild(li);
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function updateCyclePreview() {
  const txType = document.getElementById('txType').value;
  const dateVal = document.getElementById('txDate').value;
  const previewEl = document.getElementById('cyclePreview');

  if (txType === 'withdraw') {
    previewEl.textContent = '→ 選択した口座の残高から即座に差し引かれます';
    return;
  }
  if (txType === 'income') {
    previewEl.textContent = '→ 選択した口座の残高に即座に加算されます';
    return;
  }
  if (!dateVal) {
    previewEl.textContent = '';
    return;
  }
  const cycleKey = getPaymentCycleKey(dateVal);
  previewEl.textContent = `→ ${formatCycleLabel(cycleKey)} の請求に計上されます`;
}

function setTxType(type) {
  document.getElementById('txType').value = type;
  document.querySelectorAll('.tx-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });

  const submitBtn = document.getElementById('txSubmitBtn');
  const memoInput = document.getElementById('txMemo');
  submitBtn.className = 'btn btn-block';

  if (type === 'card') {
    submitBtn.classList.add('btn-primary');
    submitBtn.textContent = 'クレカ利用として記録する';
    memoInput.placeholder = '例: Amazon、JR切符、マック、旅行予約など';
  } else if (type === 'withdraw') {
    submitBtn.classList.add('btn-danger');
    submitBtn.textContent = '即時出金・振替を記録する';
    memoInput.placeholder = '例: ATM引出、PayPayチャージ、サブスク引落(-770)、新規借入';
  } else {
    submitBtn.classList.add('btn-success');
    submitBtn.textContent = '臨時収入・利子を加算する';
    memoInput.placeholder = '例: 誕生日祝い、お年玉、銀行利子付与など';
  }

  updateCyclePreview();
}

function openTutorial() {
  currentTutorialStep = 1;
  updateTutorialView();
  document.getElementById('tutorialModal').classList.remove('hidden');
}

function closeTutorial() {
  document.getElementById('tutorialModal').classList.add('hidden');
  localStorage.setItem(STORAGE_KEY_TUTORIAL_SEEN, 'true');
}

function updateTutorialView() {
  document.getElementById('stepIndicator').textContent = `STEP ${currentTutorialStep} / ${totalTutorialSteps}`;

  document.querySelectorAll('.tutorial-step').forEach(el => {
    const stepNum = Number(el.dataset.step);
    el.classList.toggle('hidden', stepNum !== currentTutorialStep);
  });

  const prevBtn = document.getElementById('prevStepBtn');
  const nextBtn = document.getElementById('nextStepBtn');

  prevBtn.style.visibility = currentTutorialStep === 1 ? 'hidden' : 'visible';
  nextBtn.textContent = currentTutorialStep === totalTutorialSteps ? '完了して始める' : '次へ';
}

function initApp() {
  const accSelect = document.getElementById('txAccount');
  ACCOUNT_DEFS.forEach(acc => {
    const opt = document.createElement('option');
    opt.value = acc.id;
    opt.textContent = `${acc.bank}（${acc.name}）`;
    accSelect.appendChild(opt);
  });

  const todayStr = formatDateISO(new Date());
  document.getElementById('txDate').value = todayStr;
  setTxType('card');

  document.querySelectorAll('.tx-tab').forEach(btn => {
    btn.addEventListener('click', () => setTxType(btn.dataset.type));
  });

  document.getElementById('txDate').addEventListener('change', e => {
    updateCyclePreview();
    if (e.target.value) {
      selectedDateStr = e.target.value;
      const dObj = parseDateISO(selectedDateStr);
      calYear = dObj.getFullYear();
      calMonth = dObj.getMonth() + 1;
      renderCalendar();
      renderSelectedDayPanel();
    }
  });

  document.getElementById('resetTodoBtn').addEventListener('click', () => {
    if (confirm('今月のATM移動TODOのチェック状態をすべて未完了に戻しますか？')) {
      todoState.checked = {};
      todoState.forceExpand = false;
      saveTodoState();
      pushFullStateToCloud();
      renderTodoList();
      applyDailyLayoutPriority();
    }
  });

  document.getElementById('toggleSalaryAllocBtn').addEventListener('click', () => {
    const form = document.getElementById('salaryAllocForm');
    form.classList.toggle('hidden');
    if (!form.classList.contains('hidden') && todoState.allocations) {
      document.getElementById('allocFree').value = todoState.allocations.free;
      document.getElementById('allocMc').value = todoState.allocations.mc;
      document.getElementById('allocTravel').value = todoState.allocations.travel;
      document.getElementById('allocDebt').value = todoState.allocations.debt;
      document.getElementById('allocNisa').value = todoState.allocations.nisa;
      document.getElementById('allocSaving').value = todoState.allocations.saving;
    }
  });

  document.getElementById('salaryAllocForm').addEventListener('submit', e => {
    e.preventDefault();
    const map = {
      free: Number(document.getElementById('allocFree').value) || 0,
      mc: Number(document.getElementById('allocMc').value) || 0,
      travel: Number(document.getElementById('allocTravel').value) || 0,
      debt: Number(document.getElementById('allocDebt').value) || 0,
      nisa: Number(document.getElementById('allocNisa').value) || 0,
      saving: Number(document.getElementById('allocSaving').value) || 0
    };

    const date = document.getElementById('txDate').value || formatDateISO(new Date());
    let totalAdded = 0;

    Object.keys(map).forEach(accId => {
      const val = map[accId];
      if (val > 0) {
        accountBalances[accId] = (accountBalances[accId] || 0) + val;
        totalAdded += val;
        transactions.push({
          id: Date.now() + Math.floor(Math.random() * 1000),
          type: 'income',
          date,
          account: accId,
          amount: val,
          memo: '給与分配加算',
          cycleKey: null,
          paid: true
        });
      }
    });

    todoState.monthKey = getCurrentMonthKey();
    todoState.allocations = { ...map };
    todoState.checked = {};
    todoState.forceExpand = false;
    saveTodoState();

    if (totalAdded > 0) {
      saveAccounts();
      saveTransactions();
      syncToSpreadsheet({
        action: 'salary_alloc',
        yearMonth: formatYearMonthForSheet(date),
        allocations: {
          travel: map.travel,
          debt: map.debt,
          nisa: map.nisa,
          saving: map.saving
        }
      });
      pushFullStateToCloud();
      document.getElementById('salaryAllocForm').classList.add('hidden');
      renderAll();
      alert(`合計 ${formatYen(totalAdded)} を各口座の残高に加算し、スプレッドシートへの同期とATM移動TODOの更新を行いました。`);
    }
  });

  document.getElementById('accountList').addEventListener('click', e => {
    if (e.target.classList.contains('account-edit-btn')) {
      const accId = e.target.dataset.accId;
      const acc = getAccountDef(accId);
      const current = accountBalances[accId] || 0;
      const input = prompt(`${acc.bank}（${acc.name}）の現在の累計・残高を入力してください:`, current);
      if (input !== null && input.trim() !== '' && !isNaN(Number(input))) {
        accountBalances[accId] = Number(input);
        saveAccounts();
        pushFullStateToCloud();
        renderAll();
      }
    }
  });

  document.getElementById('transactionForm').addEventListener('submit', e => {
    e.preventDefault();
    const type = document.getElementById('txType').value;
    const date = document.getElementById('txDate').value;
    const account = document.getElementById('txAccount').value;
    const amount = Number(document.getElementById('txAmount').value);
    const memo = document.getElementById('txMemo').value.trim();

    if (!date || amount <= 0 || !memo) return;

    if (type === 'withdraw') {
      accountBalances[account] = (accountBalances[account] || 0) - amount;
      saveAccounts();
    } else if (type === 'income') {
      accountBalances[account] = (accountBalances[account] || 0) + amount;
      saveAccounts();
    }

    if ((type === 'withdraw' || type === 'income') && SHEET_TARGET_ACCOUNTS.includes(account)) {
      syncToSpreadsheet({
        action: 'single_tx',
        type,
        account,
        amount,
        memo
      });
    }

    transactions.push({
      id: Date.now(),
      type,
      date,
      account,
      amount,
      memo,
      cycleKey: type === 'card' ? getPaymentCycleKey(date) : null,
      paid: type !== 'card'
    });

    saveTransactions();
    pushFullStateToCloud();
    selectedDateStr = date;
    const dObj = parseDateISO(date);
    calYear = dObj.getFullYear();
    calMonth = dObj.getMonth() + 1;

    document.getElementById('txAmount').value = '';
    document.getElementById('txMemo').value = '';
    renderAll();
  });

  document.getElementById('historyList').addEventListener('click', e => {
    if (e.target.classList.contains('delete-btn')) {
      const id = Number(e.target.dataset.id);
      const target = transactions.find(item => item.id === id);
      if (!target) return;

      if (target.type === 'withdraw') {
        accountBalances[target.account] = (accountBalances[target.account] || 0) + target.amount;
        saveAccounts();
      } else if (target.type === 'income') {
        accountBalances[target.account] = (accountBalances[target.account] || 0) - target.amount;
        saveAccounts();
      } else if (target.type === 'card' && target.paid) {
        accountBalances[target.account] = (accountBalances[target.account] || 0) + target.amount;
        saveAccounts();
      }

      transactions = transactions.filter(item => item.id !== id);
      saveTransactions();
      pushFullStateToCloud();
      renderAll();
    }
  });

  document.getElementById('filterHistory').addEventListener('change', renderHistory);

  document.getElementById('markPaidBtn').addEventListener('click', () => {
    const { nextKey } = getUpcomingCycleKeys();
    const targetTxs = transactions.filter(t => t.type === 'card' && t.cycleKey === nextKey && !t.paid);
    if (targetTxs.length === 0) {
      alert('この月の未引き落としクレカデータはありません。');
      return;
    }
    if (confirm(`${formatCycleLabel(nextKey)} の利用分（${targetTxs.length}件）を引き落とし完了とし、各口座の現在残高から差し引きますか？`)) {
      targetTxs.forEach(t => {
        t.paid = true;
        accountBalances[t.account] = (accountBalances[t.account] || 0) - t.amount;
      });
      saveAccounts();
      saveTransactions();
      pushFullStateToCloud();
      renderAll();
    }
  });

  document.getElementById('prevMonthBtn').addEventListener('click', () => {
    calMonth -= 1;
    if (calMonth < 1) {
      calMonth = 12;
      calYear -= 1;
    }
    renderCalendar();
  });

  document.getElementById('nextMonthBtn').addEventListener('click', () => {
    calMonth += 1;
    if (calMonth > 12) {
      calMonth = 1;
      calYear += 1;
    }
    renderCalendar();
  });

  document.getElementById('todayMonthBtn').addEventListener('click', () => {
    const now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth() + 1;
    selectedDateStr = formatDateISO(now);
    document.getElementById('txDate').value = selectedDateStr;
    updateCyclePreview();
    renderCalendar();
    renderSelectedDayPanel();
  });

  document.getElementById('openTutorialBtn').addEventListener('click', openTutorial);
  document.getElementById('closeTutorialBtn').addEventListener('click', closeTutorial);

  document.getElementById('prevStepBtn').addEventListener('click', () => {
    if (currentTutorialStep > 1) {
      currentTutorialStep -= 1;
      updateTutorialView();
    }
  });

  document.getElementById('nextStepBtn').addEventListener('click', () => {
    if (currentTutorialStep < totalTutorialSteps) {
      currentTutorialStep += 1;
      updateTutorialView();
    } else {
      closeTutorial();
    }
  });

  renderAll();
  pullFullStateFromCloud();

  if (!localStorage.getItem(STORAGE_KEY_TUTORIAL_SEEN)) {
    openTutorial();
  }
}

function renderAll() {
  renderActionBanner();
  renderTodoList();
  renderDashboard();
  renderAccounts();
  renderCalendar();
  renderSelectedDayPanel();
  renderHistory();
  applyDailyLayoutPriority();
}

document.addEventListener('DOMContentLoaded', initApp);