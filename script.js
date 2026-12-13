const STORAGE_KEY_BUDGETS = 'cc_manager_budgets_v1';
const STORAGE_KEY_EXPENSES = 'cc_manager_expenses_v1';
const STORAGE_KEY_TUTORIAL_SEEN = 'cc_manager_tutorial_seen_v1';

const CATEGORY_LABELS = {
  free: '自由費',
  mc: 'マクド',
  travel: '海外旅行積立貯金',
  saving: '普通貯金'
};

const DEFAULT_BUDGETS = {
  free: 27194,
  mc: 3000,
  travel: 25000,
  saving: 6000
};

const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'];

let budgets = loadBudgets();
let expenses = loadExpenses();
let currentTutorialStep = 1;
const totalTutorialSteps = 4;

const nowInit = new Date();
let calYear = nowInit.getFullYear();
let calMonth = nowInit.getMonth() + 1;
let selectedDateStr = formatDateISO(nowInit);

function loadBudgets() {
  const saved = localStorage.getItem(STORAGE_KEY_BUDGETS);
  return saved ? JSON.parse(saved) : { ...DEFAULT_BUDGETS };
}

function saveBudgets() {
  localStorage.setItem(STORAGE_KEY_BUDGETS, JSON.stringify(budgets));
}

function loadExpenses() {
  const saved = localStorage.getItem(STORAGE_KEY_EXPENSES);
  return saved ? JSON.parse(saved) : [];
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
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
  const [y, m] = cycleKey.split('-').map(Number);
  const payInfo = getActualCardPayDate(y, m);
  const actualStr = formatMonthDayWithWeek(payInfo.actual);
  if (payInfo.isShifted) {
    return `${y}年${actualStr}払い（休日後ろ倒し）`;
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
  const targetExpenses = expenses.filter(e => e.cycleKey === cycleKey && !e.paid);
  const byCategory = { free: 0, mc: 0, travel: 0, saving: 0 };
  let total = 0;

  targetExpenses.forEach(item => {
    byCategory[item.category] = (byCategory[item.category] || 0) + item.amount;
    total += item.amount;
  });

  return { total, byCategory, count: targetExpenses.length };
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
        ? '給与振込日（15日が休日のため前倒し支給）'
        : '給与振込日（次回クレカ引落分を口座へ確保）'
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
      title: '給与明細確認目安日（予算枠の入力・調整）'
    });
  }

  const dayExpenses = expenses.filter(e => e.date === dateStr);
  if (dayExpenses.length > 0) {
    const dayTotal = dayExpenses.reduce((sum, item) => sum + item.amount, 0);
    events.push({
      type: 'spend',
      shortLabel: formatYen(dayTotal),
      title: `クレカ利用 ${dayExpenses.length}件（合計 ${formatYen(dayTotal)}）`,
      items: dayExpenses
    });
  }

  return events;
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
      document.getElementById('useDate').value = dateStr;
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
  document.getElementById('selectedCycleTag').textContent = formatCycleLabel(cycleKey);

  const listEl = document.getElementById('selectedEventList');
  listEl.innerHTML = '';

  const events = getEventsForDate(selectedDateStr);
  if (events.length === 0) {
    listEl.innerHTML = '<li class="selected-empty">この日の登録イベント・利用記録はありません</li>';
    return;
  }

  events.forEach(ev => {
    const li = document.createElement('li');
    li.className = `selected-event-item ev-${ev.type}`;
    li.innerHTML = `<span>${escapeHtml(ev.title)}</span>`;
    listEl.appendChild(li);

    if (ev.items) {
      ev.items.forEach(exp => {
        const subLi = document.createElement('li');
        subLi.className = 'selected-event-item ev-spend';
        subLi.innerHTML = `
          <span>・${escapeHtml(exp.memo)}（${CATEGORY_LABELS[exp.category]}）</span>
          <strong>${formatYen(exp.amount)}</strong>
        `;
        listEl.appendChild(subLi);
      });
    }
  });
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
    descEl.textContent = '10日頃に給与明細が出たら予算を入力し、引き落とし完了後に「完了を記録する」を押してください。';
  } else if (today.getTime() <= salaryInfo.actual.getTime()) {
    titleEl.textContent = `【給料日直前】${formatMonthDayWithWeek(salaryInfo.actual)}に引き落とし分を確保`;
    descEl.textContent = `給料日に「次回引き落とし予定額」を口座に残してください。${salaryInfo.isShifted ? '（※給料日は前倒しですが、クレカ締め日は15日なので15日までの利用分に注意）' : ''}`;
  } else if (d <= 15) {
    titleEl.textContent = `【締め日直前】15日のクレカ締め日まであと少し`;
    descEl.textContent = '給料日後の期間ですが、15日までに使った分は翌月10日引き落としに上乗せされます。';
  } else {
    titleEl.textContent = `【翌々月サイクル】16日〜翌月15日の利用期間`;
    descEl.textContent = '今からのクレカ利用分は、来月の給料日から引き落とされます。予算残高内で管理しましょう。';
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

  renderBreakdownList('nextPayBreakdown', nextSummary.byCategory);

  const futureSummary = calculateCycleSummary(futureKey);
  document.getElementById('futurePayTotal').textContent = formatYen(futureSummary.total);
  document.getElementById('futurePayPeriodText').textContent = `${formatCycleLabel(futureKey)}（${getCyclePeriodText(futureKey)}）`;
  renderBreakdownList('futurePayBreakdown', futureSummary.byCategory);
}

function renderBreakdownList(elementId, byCategory) {
  const listEl = document.getElementById(elementId);
  listEl.innerHTML = '';

  Object.keys(CATEGORY_LABELS).forEach(catKey => {
    const val = byCategory[catKey] || 0;
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${CATEGORY_LABELS[catKey]}</span>
      <strong>${formatYen(val)}</strong>
    `;
    listEl.appendChild(li);
  });
}

function renderBudgets() {
  const listEl = document.getElementById('budgetList');
  listEl.innerHTML = '';

  const unpaidExpenses = expenses.filter(e => !e.paid);
  const usedByCat = { free: 0, mc: 0, travel: 0, saving: 0 };
  unpaidExpenses.forEach(e => {
    usedByCat[e.category] += e.amount;
  });

  Object.keys(CATEGORY_LABELS).forEach(catKey => {
    const limit = budgets[catKey] || 0;
    const used = usedByCat[catKey] || 0;
    const remain = limit - used;
    const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    const isOver = remain < 0;

    const div = document.createElement('div');
    div.className = 'budget-item';
    div.innerHTML = `
      <div class="budget-item-top">
        <span>${CATEGORY_LABELS[catKey]}</span>
        <span class="${isOver ? 'text-danger' : ''}">残り ${formatYen(remain)}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill ${isOver ? 'over' : ''}" style="width: ${percent}%"></div>
      </div>
      <div class="budget-item-sub">
        <span>クレカ利用確保分: ${formatYen(used)}</span>
        <span>予算枠: ${formatYen(limit)}</span>
      </div>
    `;
    listEl.appendChild(div);
  });
}

function renderHistory() {
  const listEl = document.getElementById('historyList');
  const filter = document.getElementById('filterCycle').value;
  listEl.innerHTML = '';

  const filtered = expenses
    .filter(e => (filter === 'unpaid' ? !e.paid : true))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  if (filtered.length === 0) {
    listEl.innerHTML = '<li class="helper-text">該当する履歴はありません</li>';
    return;
  }

  filtered.forEach(item => {
    const li = document.createElement('li');
    li.className = `history-item ${item.paid ? 'paid' : ''}`;
    li.innerHTML = `
      <div class="history-info">
        <span class="history-title">${escapeHtml(item.memo)}</span>
        <span class="history-meta">${item.date} / ${CATEGORY_LABELS[item.category]} / ${formatCycleLabel(item.cycleKey)}${item.paid ? '（済）' : ''}</span>
      </div>
      <div class="history-right">
        <span class="history-amount">${formatYen(item.amount)}</span>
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
  const dateVal = document.getElementById('useDate').value;
  const previewEl = document.getElementById('cyclePreview');
  if (!dateVal) {
    previewEl.textContent = '';
    return;
  }
  const cycleKey = getPaymentCycleKey(dateVal);
  previewEl.textContent = `→ ${formatCycleLabel(cycleKey)} の請求に計上されます`;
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
  const todayStr = formatDateISO(new Date());
  document.getElementById('useDate').value = todayStr;
  updateCyclePreview();

  document.getElementById('useDate').addEventListener('change', e => {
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
    document.getElementById('useDate').value = selectedDateStr;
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

  document.getElementById('toggleBudgetEditBtn').addEventListener('click', () => {
    const form = document.getElementById('budgetForm');
    form.classList.toggle('hidden');
    if (!form.classList.contains('hidden')) {
      document.getElementById('budgetFree').value = budgets.free;
      document.getElementById('budgetMc').value = budgets.mc;
      document.getElementById('budgetTravel').value = budgets.travel;
      document.getElementById('budgetSaving').value = budgets.saving;
    }
  });

  document.getElementById('budgetForm').addEventListener('submit', e => {
    e.preventDefault();
    budgets.free = Number(document.getElementById('budgetFree').value) || 0;
    budgets.mc = Number(document.getElementById('budgetMc').value) || 0;
    budgets.travel = Number(document.getElementById('budgetTravel').value) || 0;
    budgets.saving = Number(document.getElementById('budgetSaving').value) || 0;
    saveBudgets();
    document.getElementById('budgetForm').classList.add('hidden');
    renderAll();
  });

  document.getElementById('expenseForm').addEventListener('submit', e => {
    e.preventDefault();
    const date = document.getElementById('useDate').value;
    const category = document.getElementById('category').value;
    const amount = Number(document.getElementById('amount').value);
    const memo = document.getElementById('memo').value.trim();

    if (!date || amount <= 0 || !memo) return;

    expenses.push({
      id: Date.now(),
      date,
      category,
      amount,
      memo,
      cycleKey: getPaymentCycleKey(date),
      paid: false
    });

    saveExpenses();
    selectedDateStr = date;
    const dObj = parseDateISO(date);
    calYear = dObj.getFullYear();
    calMonth = dObj.getMonth() + 1;

    document.getElementById('amount').value = '';
    document.getElementById('memo').value = '';
    renderAll();
  });

  document.getElementById('historyList').addEventListener('click', e => {
    if (e.target.classList.contains('delete-btn')) {
      const id = Number(e.target.dataset.id);
      expenses = expenses.filter(item => item.id !== id);
      saveExpenses();
      renderAll();
    }
  });

  document.getElementById('filterCycle').addEventListener('change', renderHistory);

  document.getElementById('markPaidBtn').addEventListener('click', () => {
    const { nextKey } = getUpcomingCycleKeys();
    const targetCount = expenses.filter(e => e.cycleKey === nextKey && !e.paid).length;
    if (targetCount === 0) {
      alert('この月の未払いデータはありません。');
      return;
    }
    if (confirm(`${formatCycleLabel(nextKey)} の利用分（${targetCount}件）を引き落とし完了として処理しますか？`)) {
      expenses.forEach(e => {
        if (e.cycleKey === nextKey) {
          e.paid = true;
        }
      });
      saveExpenses();
      renderAll();
    }
  });

  renderAll();

  if (!localStorage.getItem(STORAGE_KEY_TUTORIAL_SEEN)) {
    openTutorial();
  }
}

function renderAll() {
  renderActionBanner();
  renderCalendar();
  renderSelectedDayPanel();
  renderDashboard();
  renderBudgets();
  renderHistory();
}

document.addEventListener('DOMContentLoaded', initApp);