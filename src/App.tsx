import { useEffect, useState } from 'react';
import {
  CalendarDays,
  UtensilsCrossed,
  Map as MapIcon,
  Wallet,
  CheckSquare,
  PhoneCall,
  Printer,
  Type,
} from 'lucide-react';
import {
  defaultDriverContact,
  defaultHotelContacts,
  initialChecklistGroups,
  TRIP_META,
} from './data/travelData';
import type {
  ChecklistItem,
  DriverContact,
  ExpenseRecord,
  FoodCity,
  HotelContact,
  TabId,
} from './types';
import { ItineraryView } from './components/ItineraryView';
import { FoodView } from './components/FoodView';
import { RouteMapView } from './components/RouteMapView';
import { BudgetView } from './components/BudgetView';
import { ChecklistView } from './components/ChecklistView';
import { ContactsDrawer } from './components/ContactsDrawer';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: typeof CalendarDays }[] = [
  { id: 'itinerary', label: '每日行程', shortLabel: '行程', icon: CalendarDays },
  { id: 'food', label: '必吃榜', shortLabel: '必吃', icon: UtensilsCrossed },
  { id: 'route', label: '路线图', shortLabel: '路线', icon: MapIcon },
  { id: 'budget', label: '预算记账', shortLabel: '预算', icon: Wallet },
  { id: 'checklist', label: '出行清单', shortLabel: '清单', icon: CheckSquare },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('itinerary');
  const [foodCity, setFoodCity] = useState<FoodCity>('全部');
  const [contactsOpen, setContactsOpen] = useState(false);

  const [largeFont, setLargeFont] = useState<boolean>(() => readStorage('minyue2026_large_font', false));
  const [selectedPlan, setSelectedPlan] = useState<'A' | 'B'>(() =>
    readStorage<'A' | 'B'>('minyue2026_plan', 'A')
  );
  const [kidsFreeShow, setKidsFreeShow] = useState<boolean>(() =>
    readStorage('minyue2026_kids_free_show', false)
  );
  const [d6Variant, setD6Variant] = useState<'shantou_only' | 'include_nanao'>(() =>
    readStorage<'shantou_only' | 'include_nanao'>('minyue2026_d6_variant', 'shantou_only')
  );
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>('minyue2026_checklist_v2', {})
  );
  const [customItems, setCustomItems] = useState<ChecklistItem[]>(() =>
    readStorage<ChecklistItem[]>('minyue2026_custom_checklist', [])
  );
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() =>
    readStorage<ExpenseRecord[]>('minyue2026_expenses', [])
  );
  const [driver, setDriver] = useState<DriverContact>(() =>
    readStorage<DriverContact>('minyue2026_driver', defaultDriverContact)
  );
  const [hotels, setHotels] = useState<HotelContact[]>(() =>
    readStorage<HotelContact[]>('minyue2026_hotels', defaultHotelContacts)
  );

  useEffect(() => {
    document.documentElement.dataset.fontSize = largeFont ? 'large' : 'normal';
    localStorage.setItem('minyue2026_large_font', JSON.stringify(largeFont));
  }, [largeFont]);

  useEffect(() => {
    localStorage.setItem('minyue2026_plan', JSON.stringify(selectedPlan));
  }, [selectedPlan]);

  useEffect(() => {
    localStorage.setItem('minyue2026_kids_free_show', JSON.stringify(kidsFreeShow));
  }, [kidsFreeShow]);

  useEffect(() => {
    localStorage.setItem('minyue2026_d6_variant', JSON.stringify(d6Variant));
  }, [d6Variant]);

  useEffect(() => {
    localStorage.setItem('minyue2026_checklist_v2', JSON.stringify(checkedMap));
  }, [checkedMap]);

  useEffect(() => {
    localStorage.setItem('minyue2026_custom_checklist', JSON.stringify(customItems));
  }, [customItems]);

  useEffect(() => {
    localStorage.setItem('minyue2026_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('minyue2026_driver', JSON.stringify(driver));
  }, [driver]);

  useEffect(() => {
    localStorage.setItem('minyue2026_hotels', JSON.stringify(hotels));
  }, [hotels]);

  function switchTab(tab: TabId) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleJumpToFoodCity(city: string) {
    setFoodCity(city as FoodCity);
    switchTab('food');
  }

  function handleAddExpense(record: Omit<ExpenseRecord, 'id'>) {
    const newRec: ExpenseRecord = { ...record, id: `exp-${Date.now()}` };
    setExpenses((prev) => [newRec, ...prev]);
  }

  function handleDeleteExpense(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function handleAddCustomItem(text: string, sub: string) {
    setCustomItems((prev) => [...prev, { id: `custom-${Date.now()}`, text, sub, done: false, custom: true }]);
  }

  function handleDeleteCustomItem(id: string) {
    setCustomItems((prev) => prev.filter((it) => it.id !== id));
    setCheckedMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleResetChecklist() {
    setCheckedMap({});
    setCustomItems([]);
  }

  function handleUpdateHotel(id: string, next: HotelContact) {
    setHotels((prev) => prev.map((h) => (h.id === id ? next : h)));
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3] text-[#1A2B3C]">
      {/* Top Bar Contract: 3 zones separated cleanly, <= 56px mobile sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E3DFD7] no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[54px] md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => switchTab('itinerary')}
            className="font-display text-lg font-bold tracking-tight text-[#1A2B3C] whitespace-nowrap shrink-0"
          >
            闽粤大环线
          </button>

          {/* Zone 2: Desktop single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="主导航">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#235D4E] font-semibold' : 'text-[#4A5765] hover:text-[#1A2B3C]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#235D4E] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setContactsOpen(true)}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#235D4E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1B4A3E] transition-colors whitespace-nowrap shrink-0"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            通讯录
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-5">
        {/* Compact Workspace Meta & Controls Bar (lives outside <header>) */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E3DFD7]">
          <div className="space-y-0.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1A2B3C] text-balance">
              {TRIP_META.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#566370] tabular-nums">
              {TRIP_META.dateRange} · 14游客 + 1司机 · 18座中巴 · 5间房已订（6晚）
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 no-print">
            <button
              type="button"
              onClick={() => setLargeFont((v) => !v)}
              className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                largeFont
                  ? 'bg-[#E9F2EF] border-[#235D4E] text-[#1F5345]'
                  : 'bg-white border-[#E3DFD7] text-[#4A5765] hover:border-[#235D4E]/50'
              }`}
              aria-pressed={largeFont}
            >
              <Type className="h-3.5 w-3.5" />
              {largeFont ? '切回标准字号' : '长辈大字模式'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#E3DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#4A5765] hover:border-[#235D4E]/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              打印 / PDF
            </button>
          </div>
        </section>

        {/* Active View */}
        {activeTab === 'itinerary' && (
          <ItineraryView
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
            d6Variant={d6Variant}
            onSelectD6Variant={setD6Variant}
            onJumpToFoodCity={handleJumpToFoodCity}
          />
        )}
        {activeTab === 'food' && <FoodView activeCity={foodCity} onChangeCity={setFoodCity} />}
        {activeTab === 'route' && <RouteMapView />}
        {activeTab === 'budget' && (
          <BudgetView
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
            kidsFreeShow={kidsFreeShow}
            onToggleKidsFreeShow={() => setKidsFreeShow((v) => !v)}
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}
        {activeTab === 'checklist' && (
          <ChecklistView
            groups={initialChecklistGroups}
            checkedMap={checkedMap}
            customItems={customItems}
            selectedPlan={selectedPlan}
            onToggle={(id, next) => setCheckedMap((prev) => ({ ...prev, [id]: next }))}
            onAddCustom={handleAddCustomItem}
            onDeleteCustom={handleDeleteCustomItem}
            onResetAll={handleResetChecklist}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#E3DFD7] bg-white/70 py-5 text-center text-xs text-[#667380] no-print">
        <p>数据、勾选清单、记账与通讯录均自动保存在当前设备浏览器中；出发前可点击右上角“打印 / PDF”存一份离线版。</p>
      </footer>

      {/* Mobile Fixed Bottom Nav (56px height -> total sticky ~110px, strictly <=15% cap on phones) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E3DFD7] pb-safe no-print"
        aria-label="底部导航"
      >
        <div className="grid grid-cols-5 h-[56px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#235D4E] font-semibold' : 'text-[#667380]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.2 : 1.7} />
                <span className="text-[11px] leading-tight whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Contacts & Hotels Drawer */}
      <ContactsDrawer
        open={contactsOpen}
        onClose={() => setContactsOpen(false)}
        driver={driver}
        hotels={hotels}
        onUpdateDriver={setDriver}
        onUpdateHotel={handleUpdateHotel}
      />
    </div>
  );
}
