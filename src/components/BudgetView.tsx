import { useMemo, useState } from 'react';
import { Check, Copy, Plus, Trash2, AlertCircle } from 'lucide-react';
import { budgetBaseItems, TRIP_META } from '../data/travelData';
import type { ExpenseRecord } from '../types';
import { copyText, formatCurrency } from '../utils/navigation';

interface BudgetViewProps {
  selectedPlan: 'A' | 'B';
  onSelectPlan: (plan: 'A' | 'B') => void;
  kidsFreeShow: boolean;
  onToggleKidsFreeShow: () => void;
  expenses: ExpenseRecord[];
  onAddExpense: (record: Omit<ExpenseRecord, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

const EXPENSE_CATEGORIES: ExpenseRecord['category'][] = [
  '交通',
  '住宿',
  '司机补贴',
  '餐饮',
  '门票演出',
  '特产杂费',
];

export function BudgetView({
  selectedPlan,
  onSelectPlan,
  kidsFreeShow,
  onToggleKidsFreeShow,
  expenses,
  onAddExpense,
  onDeleteExpense,
}: BudgetViewProps) {
  const [date, setDate] = useState('2026-12-24');
  const [category, setCategory] = useState<ExpenseRecord['category']>('餐饮');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [copied, setCopied] = useState(false);

  const computed = useMemo(() => {
    const showDeduction =
      selectedPlan === 'B'
        ? TRIP_META.impressionSavingsFullGroup
        : kidsFreeShow
          ? TRIP_META.kids * TRIP_META.impressionPricePerPerson
          : 0;

    const lineItems = budgetBaseItems.map((item) => {
      if (item.id === 'b-tickets') {
        const adjusted = item.baseAmount - showDeduction;
        const statusDesc =
          selectedPlan === 'B'
            ? '已切换方案 B（不含《印象大红袍》，立省 ¥3,052）'
            : kidsFreeShow
              ? '含《印象大红袍》（已扣 2 名儿童免票 ¥436）'
              : '含《印象大红袍》14人全额估算（¥3,052）';
        return {
          ...item,
          amount: adjusted,
          desc: `${statusDesc} · 已扣竹筏 ¥1,820 及学生优惠`,
        };
      }
      return { ...item, amount: item.baseAmount };
    });

    const total = lineItems.reduce((sum, it) => sum + it.amount, 0);
    const sharedTotal = lineItems
      .filter((it) => it.id !== 'b-tickets')
      .reduce((sum, it) => sum + it.amount, 0);
    const ticketTotal = lineItems.find((it) => it.id === 'b-tickets')!.amount;

    // 均摊基础费 + 门票按成人/学生儿童差额分配，确保 8*成人 + 6*学生儿童 === total
    const sharedPerPerson = sharedTotal / TRIP_META.groupSize;
    const adultTicketPer =
      selectedPlan === 'B' ? 622 : kidsFreeShow ? 840 : 840;
    const adultTicketSum = adultTicketPer * TRIP_META.adults;
    const kidTicketSum = ticketTotal - adultTicketSum;
    const kidTicketPer = kidTicketSum / TRIP_META.studentsAndKids;

    const adultExact = sharedPerPerson + adultTicketPer;
    const kidExact = sharedPerPerson + kidTicketPer;

    const adultDisplay = Math.round(adultExact);
    const kidDisplay = Math.round(kidExact);
    const checkSum = adultExact * TRIP_META.adults + kidExact * TRIP_META.studentsAndKids;

    return {
      lineItems,
      total,
      sharedTotal,
      ticketTotal,
      adultDisplay,
      kidDisplay,
      adultExactText: adultExact.toFixed(2),
      kidExactText: kidExact.toFixed(2),
      checkSum,
      showDeduction,
      avgAll: Math.round(total / TRIP_META.groupSize),
    };
  }, [selectedPlan, kidsFreeShow]);

  const actualTotal = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const remaining = computed.total - actualTotal;
  const spendPct = Math.min(100, Math.round((actualTotal / computed.total) * 100) || 0);

  const payerTotals = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach((e) => {
      const key = e.payer.trim() || '未署名';
      map[key] = (map[key] || 0) + e.amount;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim()) {
      setFormError('请填写支出项目名称');
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      setFormError('请输入大于 0 的金额');
      return;
    }
    setFormError('');
    onAddExpense({
      date,
      category,
      title: title.trim(),
      amount: Math.round(num * 100) / 100,
      payer: payer.trim() || '未署名',
      note: note.trim() || undefined,
    });
    setTitle('');
    setAmount('');
    setNote('');
  }

  async function handleCopySummary() {
    const lines = [
      `【2026 闽粤大环线 · 预算与记账汇总】`,
      `当前方案：${selectedPlan === 'A' ? '方案A（含《印象大红袍》）' : '方案B（室内茶歇，省¥3,052）'}`,
      `预估总预算：${formatCurrency(computed.total)}（8成人约${formatCurrency(computed.adultDisplay)}/人，6学生/儿童约${formatCurrency(computed.kidDisplay)}/人）`,
      `实际已支出：${formatCurrency(actualTotal)}（剩余 ${formatCurrency(remaining)}）`,
      '',
      payerTotals.length > 0
        ? `垫付统计：\n${payerTotals.map(([name, val]) => `- ${name}：${formatCurrency(val)}`).join('\n')}`
        : '暂未录入实际支出明细。',
    ];
    if (expenses.length > 0) {
      lines.push(
        '',
        '支出明细：',
        ...expenses.map((ex) => `${ex.date.slice(5)} ${ex.title} ${formatCurrency(ex.amount)}（${ex.payer}垫付）`)
      );
    }
    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-6">
      {/* Dynamic Total Hero */}
      <section className="rounded-2xl bg-[#1A2B3C] text-white p-5 sm:p-6 print-break-inside-avoid">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-white/80 tracking-wide">
              全团 14 人预估总开支（已修正司机补贴 ¥1,720，不含竹筏 ¥1,820）
            </p>
            <p className="font-display text-4xl font-bold tabular-nums mt-1.5 tracking-tight">
              {formatCurrency(computed.total)}
            </p>
            <p className="text-xs text-white/75 mt-1 tabular-nums">
              全团均摊参考 {formatCurrency(computed.avgAll)} / 人 · 8×¥{computed.adultExactText} + 6×¥{computed.kidExactText} = {formatCurrency(computed.checkSum)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 no-print">
            <button
              type="button"
              onClick={() => onSelectPlan('A')}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedPlan === 'A'
                  ? 'bg-white text-[#1A2B3C]'
                  : 'bg-white/12 text-white hover:bg-white/20'
              }`}
            >
              方案 A（含演出）
            </button>
            <button
              type="button"
              onClick={() => onSelectPlan('B')}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedPlan === 'B'
                  ? 'bg-[#2E7A66] text-white'
                  : 'bg-white/12 text-white hover:bg-white/20'
              }`}
            >
              方案 B（省 ¥3,052）
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-white/15">
          <div>
            <p className="text-xs text-white/70">成人人均 (8人)</p>
            <p className="text-lg font-bold tabular-nums mt-0.5">{formatCurrency(computed.adultDisplay)}</p>
          </div>
          <div>
            <p className="text-xs text-white/70">初中生/儿童 (6人)</p>
            <p className="text-lg font-bold tabular-nums mt-0.5">{formatCurrency(computed.kidDisplay)}</p>
          </div>
          <div>
            <p className="text-xs text-white/70">实际已支出</p>
            <p className="text-lg font-bold tabular-nums mt-0.5 text-[#8EE0C8]">{formatCurrency(actualTotal)}</p>
          </div>
          <div>
            <p className="text-xs text-white/70">剩余预算空间</p>
            <p
              className={`text-lg font-bold tabular-nums mt-0.5 ${
                remaining < 0 ? 'text-[#F5B0AA]' : 'text-white'
              }`}
            >
              {formatCurrency(remaining)}
            </p>
          </div>
        </div>
      </section>

      {/* Budget Breakdown + Live Math Note */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden print-break-inside-avoid">
          <div className="px-5 py-4 border-b border-[#E3DFD7] flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#1A2B3C]">预估费用明细（自动核算）</h3>
            {selectedPlan === 'A' && (
              <label className="inline-flex items-center gap-2 text-xs text-[#4A5765] cursor-pointer no-print">
                <input
                  type="checkbox"
                  checked={kidsFreeShow}
                  onChange={onToggleKidsFreeShow}
                  className="h-4 w-4 accent-[#235D4E] rounded"
                />
                <span>2名儿童免票演出（再减 ¥436）</span>
              </label>
            )}
          </div>

          <div className="divide-y divide-[#EFECE6]">
            {computed.lineItems.map((item) => (
              <div key={item.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A2B3C]">{item.name}</p>
                  <p className="text-xs text-[#566370] mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
                <p className="text-base font-bold tabular-nums text-[#1A2B3C] whitespace-nowrap shrink-0">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            ))}
          </div>

          <div className="px-5 py-3 bg-[#F9F2E6] border-t border-[#EADBC2] text-xs text-[#5E4114] leading-relaxed">
            已修复原网页两处算术问题：① 司机补贴 <span className="tabular-nums font-semibold">100×7 + 170×6 = ¥1,720</span>（原误写 ¥1,620）；② 成人与学生/儿童人均改为公式实时核算，总和与全团预算严格一致。
          </div>
        </section>

        {/* AA Actual Expense Recorder */}
        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white border border-[#E3DFD7] p-5 space-y-4 no-print">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#1A2B3C]">记一笔实际花费（AA 记账）</h3>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E3DFD7] bg-[#F7F6F3] px-2.5 py-1 text-xs font-medium text-[#235D4E] hover:border-[#235D4E] whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '已复制账单' : '复制发群'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#566370] tabular-nums">
                <span>预算执行进度</span>
                <span>{spendPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#EFECE6] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    actualTotal > computed.total ? 'bg-[#A63D35]' : 'bg-[#235D4E]'
                  }`}
                  style={{ width: `${spendPct}%` }}
                />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#1A2B3C]"
                  aria-label="日期"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseRecord['category'])}
                  className="min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#1A2B3C]"
                  aria-label="分类"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="支出内容，如：潮州官塘兄弟牛肉火锅"
                className="w-full min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A2B3C] placeholder:text-[#84909C]"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="金额（元）"
                  className="min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A2B3C] placeholder:text-[#84909C] tabular-nums"
                />
                <input
                  type="text"
                  value={payer}
                  onChange={(e) => setPayer(e.target.value)}
                  placeholder="垫付人，如：大姐 / 爸爸"
                  className="min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A2B3C] placeholder:text-[#84909C]"
                />
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="备注（可选，如含两瓶酒）"
                className="w-full min-h-[40px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1A2B3C] placeholder:text-[#84909C]"
              />

              {formError && (
                <p className="flex items-center gap-1.5 text-xs text-[#A63D35]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#235D4E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1B4A3E] transition-colors"
              >
                <Plus className="h-4 w-4" />
                添加到本机账本
              </button>
            </form>
          </div>

          {/* Recorded Expenses List & Payer Totals */}
          <div className="rounded-2xl bg-white border border-[#E3DFD7] p-5 space-y-3 print-break-inside-avoid">
            <h4 className="text-sm font-bold text-[#1A2B3C]">已记录支出（保存在本机）</h4>

            {payerTotals.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4A5765] pb-2 border-b border-[#EFECE6]">
                {payerTotals.map(([name, val]) => (
                  <span key={name} className="tabular-nums">
                    {name}垫付 <strong className="text-[#1A2B3C]">{formatCurrency(val)}</strong>
                  </span>
                ))}
              </div>
            )}

            {expenses.length === 0 ? (
              <p className="text-xs text-[#667380] py-3">
                还没有实际支出记录。出发后谁付了定金、饭钱、门票，随时记在上面，返程一键复制发群核对。
              </p>
            ) : (
              <ul className="divide-y divide-[#EFECE6]">
                {expenses.map((ex) => (
                  <li key={ex.id} className="py-2.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1A2B3C]">{ex.title}</p>
                      <p className="text-xs text-[#667380] tabular-nums mt-0.5">
                        {ex.date.slice(5)} · {ex.category} · {ex.payer}垫付
                        {ex.note ? ` · ${ex.note}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold tabular-nums text-[#1A2B3C]">
                        {formatCurrency(ex.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(ex.id)}
                        aria-label={`删除 ${ex.title}`}
                        className="p-1.5 text-[#84909C] hover:text-[#A63D35] transition-colors no-print"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
