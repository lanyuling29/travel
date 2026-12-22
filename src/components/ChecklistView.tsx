import { useMemo, useState } from 'react';
import { Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ChecklistGroup, ChecklistItem } from '../types';
import { copyText } from '../utils/navigation';

interface ChecklistViewProps {
  groups: ChecklistGroup[];
  checkedMap: Record<string, boolean>;
  customItems: ChecklistItem[];
  selectedPlan: 'A' | 'B';
  onToggle: (id: string, nextValue: boolean) => void;
  onAddCustom: (text: string, sub: string) => void;
  onDeleteCustom: (id: string) => void;
  onResetAll: () => void;
}

export function ChecklistView({
  groups,
  checkedMap,
  customItems,
  selectedPlan,
  onToggle,
  onAddCustom,
  onDeleteCustom,
  onResetAll,
}: ChecklistViewProps) {
  const [newText, setNewText] = useState('');
  const [newSub, setNewSub] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);

  const isChecked = (item: ChecklistItem) =>
    checkedMap[item.id] !== undefined ? checkedMap[item.id] : !!item.done;

  const { totalCount, doneCount, pct } = useMemo(() => {
    const all = [...groups.flatMap((g) => g.items), ...customItems];
    const done = all.filter((it) => isChecked(it)).length;
    const total = all.length;
    return {
      totalCount: total,
      doneCount: done,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [groups, customItems, checkedMap]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddCustom(newText.trim(), newSub.trim() || '家人补充待办');
    setNewText('');
    setNewSub('');
  }

  async function handleCopyChecklist() {
    const allGroups = [
      ...groups,
      ...(customItems.length > 0 ? [{ id: 'custom', title: '自定义补充清单', items: customItems }] : []),
    ];
    const text = [
      `【2026 闽粤大环线 · 行前清单进度 ${doneCount}/${totalCount} (${pct}%)】`,
      ...allGroups.flatMap((g) => [
        '',
        g.title,
        ...g.items.map((it) => `${isChecked(it) ? '☑' : '☐'} ${it.text}`),
      ]),
    ].join('\n');
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Progress Summary Card */}
      <section className="rounded-2xl bg-white border border-[#E3DFD7] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1A2B3C]">行前准备清单</h2>
            <p className="text-sm text-[#566370] mt-0.5 tabular-nums">
              已完成 <strong className="text-[#235D4E]">{doneCount}</strong> / {totalCount} 项（{pct}%）· 勾选保存在本机
            </p>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleCopyChecklist}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E3DFD7] bg-[#F7F6F3] px-3 py-1.5 text-xs font-medium text-[#235D4E] hover:border-[#235D4E] whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? '已复制' : '复制进度'}
            </button>
            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="min-h-[40px] rounded-lg bg-[#A63D35] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
                >
                  确认重置
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] rounded-lg border border-[#E3DFD7] px-2.5 py-1.5 text-xs text-[#4A5765] whitespace-nowrap"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#E3DFD7] bg-white px-3 py-1.5 text-xs text-[#566370] hover:text-[#1A2B3C] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重置
              </button>
            )}
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-[#EFECE6] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#235D4E] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Add Custom Item Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-[#E3DFD7] p-4 space-y-2.5 no-print"
      >
        <p className="text-sm font-semibold text-[#1A2B3C]">补充家人自定义待办</p>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="例如：给外婆带降压药 / 孩子寒假作业"
            className="sm:col-span-6 min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A2B3C] placeholder:text-[#84909C]"
          />
          <input
            type="text"
            value={newSub}
            onChange={(e) => setNewSub(e.target.value)}
            placeholder="备注（可选）"
            className="sm:col-span-4 min-h-[42px] rounded-lg border border-[#E3DFD7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A2B3C] placeholder:text-[#84909C]"
          />
          <button
            type="submit"
            className="sm:col-span-2 min-h-[42px] inline-flex items-center justify-center gap-1 rounded-lg bg-[#235D4E] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1B4A3E] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            添加
          </button>
        </div>
      </form>

      {/* Built-in Groups */}
      {groups.map((group) => (
        <section
          key={group.id}
          className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden print-break-inside-avoid"
        >
          <h3 className="px-5 py-3.5 text-sm font-bold text-[#1A2B3C] border-b border-[#EFECE6] bg-[#FAF9F6]">
            {group.title}
          </h3>
          <div className="divide-y divide-[#EFECE6]">
            {group.items.map((item) => {
              const checked = isChecked(item);
              const extraSub =
                item.id === 'c2'
                  ? `当前已选：${selectedPlan === 'A' ? '方案 A（看《印象大红袍》）' : '方案 B（室内茶歇，省 ¥3,052）'}`
                  : item.sub;
              return (
                <label
                  key={item.id}
                  className="flex min-h-[58px] items-start gap-3 px-5 py-3.5 cursor-pointer hover:bg-[#FAF9F6] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onToggle(item.id, e.target.checked)}
                    className="mt-1 h-5 w-5 accent-[#235D4E] shrink-0 rounded"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium leading-snug ${
                        checked ? 'line-through text-[#84909C]' : 'text-[#1A2B3C]'
                      }`}
                    >
                      {item.text}
                    </p>
                    <p className="text-xs text-[#667380] mt-0.5 leading-relaxed">{extraSub}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      ))}

      {/* Custom Items Group */}
      {customItems.length > 0 && (
        <section className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden print-break-inside-avoid">
          <h3 className="px-5 py-3.5 text-sm font-bold text-[#1A2B3C] border-b border-[#EFECE6] bg-[#FAF9F6]">
            自定义补充清单
          </h3>
          <div className="divide-y divide-[#EFECE6]">
            {customItems.map((item) => {
              const checked = isChecked(item);
              return (
                <div
                  key={item.id}
                  className="flex min-h-[56px] items-start justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF9F6]"
                >
                  <label className="flex flex-1 items-start gap-3 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => onToggle(item.id, e.target.checked)}
                      className="mt-1 h-5 w-5 accent-[#235D4E] shrink-0 rounded"
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium leading-snug ${
                          checked ? 'line-through text-[#84909C]' : 'text-[#1A2B3C]'
                        }`}
                      >
                        {item.text}
                      </p>
                      <p className="text-xs text-[#667380] mt-0.5">{item.sub}</p>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => onDeleteCustom(item.id)}
                    aria-label={`删除 ${item.text}`}
                    className="p-2 text-[#84909C] hover:text-[#A63D35] transition-colors shrink-0 no-print"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
