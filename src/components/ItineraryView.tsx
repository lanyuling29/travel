import { useState } from 'react';
import { ChevronDown, ChevronsDownUp, Navigation, Check, UtensilsCrossed, Compass } from 'lucide-react';
import { itineraryData } from '../data/travelData';
import type { DetailTone, ItineraryItem } from '../types';
import { buildAmapUrl, getTodayDayIndex } from '../utils/navigation';
import { SafeImage } from './SafeImage';

interface ItineraryViewProps {
  selectedPlan: 'A' | 'B';
  onSelectPlan: (plan: 'A' | 'B') => void;
  d6Variant: 'shantou_only' | 'include_nanao';
  onSelectD6Variant: (variant: 'shantou_only' | 'include_nanao') => void;
  onJumpToFoodCity: (city: string) => void;
}

function getToneClass(tone?: DetailTone): string {
  switch (tone) {
    case 'tea':
      return 'text-[#1F5345]';
    case 'gold':
      return 'text-[#8B5D16]';
    case 'warn':
      return 'text-[#9A362E]';
    default:
      return 'text-[#1A2B3C]';
  }
}

function getCatColor(cat: ItineraryItem['cat']): string {
  switch (cat) {
    case 'meal':
      return 'text-[#A05212]';
    case 'hotel':
      return 'text-[#4D3788]';
    case 'drive':
      return 'text-[#1C5B7E]';
    case 'sight':
    default:
      return 'text-[#235D4E]';
  }
}

export function ItineraryView({
  selectedPlan,
  onSelectPlan,
  d6Variant,
  onSelectD6Variant,
  onJumpToFoodCity,
}: ItineraryViewProps) {
  const todayIdx = getTodayDayIndex(itineraryData.map((d) => d.isoDate));
  const [dayIndex, setDayIndex] = useState<number>(todayIdx ?? 0);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [previewAb, setPreviewAb] = useState<'A' | 'B' | null>(selectedPlan);

  const currentDay = itineraryData[dayIndex];
  const activeVariant = currentDay.variants?.find((v) => v.id === d6Variant);
  const displayedItems = activeVariant ? [...currentDay.items, ...activeVariant.items] : currentDay.items;

  const allExpanded = displayedItems.length > 0 && displayedItems.every((it) => openIds[it.id]);

  function toggleItem(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleToggleAll() {
    if (allExpanded) {
      const next = { ...openIds };
      displayedItems.forEach((it) => {
        delete next[it.id];
      });
      setOpenIds(next);
    } else {
      const next = { ...openIds };
      displayedItems.forEach((it) => {
        next[it.id] = true;
      });
      setOpenIds(next);
    }
  }

  function handleDayChange(idx: number) {
    setDayIndex(idx);
    if (itineraryData[idx].abCard) {
      setPreviewAb(selectedPlan);
    } else {
      setPreviewAb(null);
    }
  }

  function getDayFoodCity(day: string): string | null {
    switch (day) {
      case 'D1':
        return '建瓯';
      case 'D2':
        return '武夷山';
      case 'D3':
        return '泰宁';
      case 'D4':
        return '长汀';
      case 'D5':
        return '南靖土楼';
      case 'D6':
        return '汕头';
      case 'D7':
        return '潮州';
      default:
        return null;
    }
  }

  const foodCity = getDayFoodCity(currentDay.day);

  return (
    <div className="space-y-5">
      {/* Day Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {itineraryData.map((d, idx) => {
          const isActive = idx === dayIndex;
          const isToday = idx === todayIdx;
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => handleDayChange(idx)}
              className={`min-h-[48px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-center transition-colors border ${
                isActive
                  ? 'bg-[#235D4E] border-[#235D4E] text-white'
                  : 'bg-white border-[#E3DFD7] text-[#4A5765] hover:border-[#235D4E]/50'
              }`}
            >
              <span className="block text-sm font-semibold tabular-nums leading-tight">
                {d.day}
                {isToday ? ' · 今天' : ''}
              </span>
              <span
                className={`block text-[11px] tabular-nums mt-0.5 leading-tight ${
                  isActive ? 'text-white/85' : 'text-[#667380]'
                }`}
              >
                {d.dateLabel} {d.weekday}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main 2-column Desktop Split / Stacked Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Day Summary Editorial Card */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <div className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden print-break-inside-avoid">
            {currentDay.heroImage && (
              <div className="relative h-44 w-full overflow-hidden">
                <SafeImage
                  src={currentDay.heroImage}
                  alt={currentDay.heroAlt || currentDay.title}
                  className="h-full w-full object-cover"
                  fallbackLabel={currentDay.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-xs font-medium tracking-wide text-white/90 tabular-nums">
                    {currentDay.day} · {currentDay.dateLabel} {currentDay.weekday}
                  </p>
                </div>
              </div>
            )}

            <div className="p-5 space-y-3.5">
              {!currentDay.heroImage && (
                <p className="text-xs font-medium text-[#235D4E] tabular-nums">
                  {currentDay.day} · {currentDay.dateLabel} {currentDay.weekday}
                </p>
              )}
              <h2 className="font-display text-xl font-bold leading-snug text-[#1A2B3C] text-balance">
                {currentDay.title}
              </h2>

              <dl className="divide-y divide-[#EFECE6] text-sm border-t border-[#EFECE6]">
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#667380] shrink-0">当日车程</dt>
                  <dd className="text-right font-medium text-[#1A2B3C] tabular-nums">
                    {activeVariant ? activeVariant.distance : currentDay.distance}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#667380] shrink-0">参考气温</dt>
                  <dd className="text-right font-medium text-[#1A2B3C] tabular-nums">{currentDay.tempRange}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#667380] shrink-0">晚间住宿</dt>
                  <dd className="text-right font-medium text-[#1A2B3C]">{currentDay.hotel}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#667380] shrink-0">行程要点</dt>
                  <dd className="text-right text-[#235D4E] font-medium">{currentDay.highlight}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-2 pt-1 no-print">
                <button
                  type="button"
                  onClick={handleToggleAll}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#E3DFD7] bg-[#F7F6F3] px-3.5 py-2 text-xs font-medium text-[#1A2B3C] hover:border-[#235D4E]/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <ChevronsDownUp className="h-3.5 w-3.5" />
                  {allExpanded ? '收起全部节点' : '展开全部节点'}
                </button>
                {foodCity && (
                  <button
                    type="button"
                    onClick={() => onJumpToFoodCity(foodCity)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#E9F2EF] px-3.5 py-2 text-xs font-medium text-[#1F5345] hover:bg-[#DCEAE5] transition-colors whitespace-nowrap shrink-0"
                  >
                    <UtensilsCrossed className="h-3.5 w-3.5" />
                    查看{foodCity}必吃榜
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* D6 Variant Switcher */}
          {currentDay.variants && (
            <div className="rounded-2xl bg-white border border-[#E3DFD7] p-4 space-y-3 no-print">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1A2B3C]">
                <Compass className="h-4 w-4 text-[#235D4E]" />
                <span>D6 下午路线选择</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {currentDay.variants.map((variant) => {
                  const active = d6Variant === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onSelectD6Variant(variant.id)}
                      className={`text-left rounded-xl border p-3 transition-colors ${
                        active
                          ? 'border-[#235D4E] bg-[#E9F2EF]'
                          : 'border-[#E3DFD7] bg-[#F7F6F3] hover:border-[#235D4E]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1A2B3C]">{variant.label}</span>
                        {active && <Check className="h-4 w-4 text-[#235D4E] shrink-0" />}
                      </div>
                      <p className="mt-1 text-xs text-[#4A5765] leading-relaxed">{variant.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        {/* Right Column: Timeline Accordion List */}
        <section className="lg:col-span-8 space-y-3">
          {displayedItems.map((item) => {
            const isOpen = !!openIds[item.id];
            return (
              <article
                key={item.id}
                className={`rounded-2xl bg-white border transition-colors overflow-hidden print-break-inside-avoid ${
                  isOpen ? 'border-[#235D4E]/50' : 'border-[#E3DFD7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[68px] text-left px-4 py-3.5 sm:px-5 sm:py-4 flex items-start justify-between gap-3 hover:bg-[#FAF9F6] transition-colors"
                >
                  <div className="min-w-0 flex-1 flex items-start gap-3">
                    {item.image && (
                      <div className="w-[74px] h-[58px] sm:w-[92px] sm:h-[68px] shrink-0 rounded-xl overflow-hidden bg-[#EFECE6] mt-0.5">
                        <SafeImage
                          src={item.image}
                          alt={item.imageAlt || item.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-semibold text-[#1A2B3C] tabular-nums whitespace-nowrap shrink-0">
                          {item.time}
                        </span>
                        <span className="text-[#C8C2B6]" aria-hidden="true">·</span>
                        <span className={`font-medium whitespace-nowrap shrink-0 ${getCatColor(item.cat)}`}>
                          {item.catLabel}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#1A2B3C] leading-snug">{item.title}</h3>
                      <p className="text-sm text-[#566370] leading-relaxed">{item.brief}</p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-[#667380] shrink-0 mt-1 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#235D4E]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-dashed border-[#E3DFD7] bg-[#FAF9F6] px-4 py-3.5 sm:px-5 sm:py-4 space-y-3 text-sm leading-relaxed">
                    {item.image && (
                      <div className="overflow-hidden rounded-xl border border-[#E3DFD7] max-w-md">
                        <SafeImage
                          src={item.image}
                          alt={item.imageAlt || item.title}
                          className="w-full h-44 sm:h-48 object-cover"
                          fallbackLabel={item.title}
                        />
                      </div>
                    )}
                    {item.details.map((det, i) => (
                      <p key={i} className="text-[#36424E]">
                        <span className={`font-semibold ${getToneClass(det.tone)}`}>{det.label}：</span>
                        {det.text}
                      </p>
                    ))}
                    {item.navQuery && (
                      <div className="pt-1 no-print">
                        <a
                          href={buildAmapUrl(item.navQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E3DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#235D4E] hover:border-[#235D4E] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          高德地图导航
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          {/* Interactive A/B Decision Card (D1) */}
          {currentDay.abCard && (
            <div className="rounded-2xl bg-white border border-[#E3DFD7] p-4 sm:p-5 space-y-4 print-break-inside-avoid">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#1A2B3C] leading-snug">{currentDay.abCard.title}</h3>
                <span className="text-xs font-semibold text-[#235D4E] tabular-nums whitespace-nowrap shrink-0">
                  {currentDay.abCard.time}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[currentDay.abCard.planA, currentDay.abCard.planB].map((opt) => {
                  const isChosen = selectedPlan === opt.key;
                  const isPreviewing = previewAb === opt.key;
                  return (
                    <div
                      key={opt.key}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                        isChosen
                          ? opt.key === 'A'
                            ? 'border-[#1A2B3C] bg-[#F2F5F8]'
                            : 'border-[#235D4E] bg-[#E9F2EF]'
                          : 'border-[#E3DFD7] bg-[#FAF9F6]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewAb(isPreviewing ? null : opt.key)}
                        className="text-left space-y-1.5"
                      >
                        <p className="text-xs font-medium text-[#566370]">
                          {opt.badge}
                          {isChosen ? ' · 当前已选定' : ''}
                        </p>
                        <h4 className="text-base font-bold text-[#1A2B3C]">{opt.name}</h4>
                        <p className="text-sm font-semibold tabular-nums text-[#235D4E]">{opt.priceText}</p>
                        <p className="text-xs text-[#4A5765] leading-relaxed">{opt.short}</p>
                      </button>

                      <div className="flex items-center gap-2 pt-1 no-print">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPlan(opt.key);
                            setPreviewAb(opt.key);
                          }}
                          className={`flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            isChosen
                              ? 'bg-[#235D4E] text-white'
                              : 'bg-white border border-[#CFC9BD] text-[#1A2B3C] hover:border-[#235D4E]'
                          }`}
                        >
                          {isChosen && <Check className="h-3.5 w-3.5" />}
                          {isChosen ? `已选定方案 ${opt.key}` : `选定方案 ${opt.key}`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewAb(isPreviewing ? null : opt.key)}
                          className="min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium text-[#4A5765] hover:bg-black/5 whitespace-nowrap shrink-0"
                        >
                          {isPreviewing ? '收起' : '详情'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {previewAb && (
                <div className="rounded-xl border border-[#E3DFD7] bg-[#FAF9F6] p-4 space-y-2 text-sm leading-relaxed text-[#36424E]">
                  {(() => {
                    const info = previewAb === 'A' ? currentDay.abCard!.planA : currentDay.abCard!.planB;
                    return (
                      <>
                        <p className="font-bold text-[#1A2B3C]">
                          方案 {info.key} 详解：{info.name}
                        </p>
                        <p>
                          <span className="font-semibold text-[#1F5345]">有什么好处：</span>
                          {info.benefits}
                        </p>
                        <p>
                          <span className="font-semibold text-[#1A2B3C]">为什么值得选：</span>
                          {info.whyChoose}
                        </p>
                        <p>
                          <span className="font-semibold text-[#9A362E]">贴心提醒：</span>
                          {info.tips}
                        </p>
                      </>
                    );
                  })()}
                </div>
              )}

              <p className="text-xs text-[#667380] bg-[#F9F2E6] rounded-lg px-3 py-2 leading-relaxed">
                {currentDay.abCard.note}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
