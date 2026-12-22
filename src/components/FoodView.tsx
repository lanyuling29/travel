import { useMemo, useState } from 'react';
import { Navigation, Search, X, Utensils } from 'lucide-react';
import { foodGuides } from '../data/travelData';
import type { FoodCity } from '../types';
import { buildAmapUrl } from '../utils/navigation';
import { SafeImage } from './SafeImage';

const CITIES: FoodCity[] = ['全部', '潮州', '武夷山', '长汀', '建瓯', '泰宁', '南靖土楼', '汕头'];

interface FoodViewProps {
  activeCity: FoodCity;
  onChangeCity: (city: FoodCity) => void;
}

export function FoodView({ activeCity, onChangeCity }: FoodViewProps) {
  const [query, setQuery] = useState('');

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foodGuides
      .filter((g) => activeCity === '全部' || g.city === activeCity)
      .map((g) => {
        if (!q) return g;
        const cityMatch =
          g.city.toLowerCase().includes(q) ||
          g.subtitle.toLowerCase().includes(q) ||
          g.signatureDishes.some((d) => d.toLowerCase().includes(q));
        const matchedRestaurants = g.restaurants.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.area.toLowerCase().includes(q) ||
            r.tag.toLowerCase().includes(q) ||
            r.highlight.toLowerCase().includes(q) ||
            r.mustOrder.some((m) => m.toLowerCase().includes(q))
        );
        if (matchedRestaurants.length > 0) {
          return { ...g, restaurants: matchedRestaurants };
        }
        return cityMatch ? g : null;
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [activeCity, query]);

  return (
    <div className="space-y-5">
      {/* Intro & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A2B3C] text-balance">
            沿途 7 城必吃榜餐厅与招牌菜
          </h2>
          <p className="mt-1 text-sm text-[#566370]">
            已补齐泰宁大金湖与南靖土楼餐厅推荐；每家店都标明必点菜、人均参考与高德导航。
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0 no-print">
          <Search className="h-4 w-4 text-[#667380] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜菜名或店名，如牛肉火锅、鱼头"
            aria-label="搜索餐厅或菜品"
            className="w-full min-h-[44px] rounded-xl border border-[#E3DFD7] bg-white pl-9 pr-9 py-2 text-sm text-[#1A2B3C] placeholder:text-[#84909C] focus:border-[#235D4E]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#667380] hover:text-[#1A2B3C]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* City Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-print">
        {CITIES.map((city) => {
          const active = city === activeCity;
          return (
            <button
              key={city}
              type="button"
              onClick={() => onChangeCity(city)}
              className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium border transition-colors ${
                active
                  ? 'bg-[#235D4E] border-[#235D4E] text-white'
                  : 'bg-white border-[#E3DFD7] text-[#4A5765] hover:border-[#235D4E]/50'
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>

      {filteredGuides.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E3DFD7] p-10 text-center space-y-2">
          <Utensils className="h-7 w-7 text-[#84909C] mx-auto" strokeWidth={1.6} />
          <p className="text-sm text-[#4A5765]">没有找到匹配“{query}”的餐厅或菜品。</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onChangeCity('全部');
            }}
            className="mt-2 inline-flex min-h-[40px] items-center rounded-lg border border-[#E3DFD7] px-4 py-1.5 text-xs font-medium text-[#235D4E] hover:border-[#235D4E]"
          >
            查看全部 7 城必吃榜
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGuides.map((guide) => (
            <section
              key={guide.city}
              className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden print-break-inside-avoid"
            >
              {/* City Header */}
              <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E3DFD7]">
                {guide.coverImage && (
                  <div className="lg:col-span-4 h-48 lg:h-full overflow-hidden">
                    <SafeImage
                      src={guide.coverImage}
                      alt={guide.coverAlt || guide.city}
                      className="h-full w-full object-cover"
                      fallbackLabel={guide.city}
                    />
                  </div>
                )}
                <div
                  className={`${
                    guide.coverImage ? 'lg:col-span-8' : 'lg:col-span-12'
                  } p-5 sm:p-6 flex flex-col justify-between gap-4`}
                >
                  <div>
                    <p className="text-xs font-medium text-[#235D4E] tabular-nums">
                      {guide.dayTag} · 必吃榜共 {guide.restaurants.length} 家推荐
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#1A2B3C] mt-1">{guide.city}</h3>
                    <p className="text-sm text-[#566370] mt-1">{guide.subtitle}</p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#1A2B3C]">本城必吃招牌菜</p>
                    <p className="text-sm text-[#36424E] leading-relaxed">
                      {guide.signatureDishes.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Restaurants Grid */}
              <div className="divide-y divide-[#EFECE6] md:divide-y-0 md:grid md:grid-cols-2 md:gap-px md:bg-[#EFECE6]">
                {guide.restaurants.map((rest) => (
                  <article key={rest.id} className="bg-white p-5 flex flex-col justify-between gap-3.5">
                    <div className="space-y-2.5">
                      {rest.image && (
                        <div className="h-32 w-full rounded-xl overflow-hidden bg-[#EFECE6]">
                          <SafeImage
                            src={rest.image}
                            alt={rest.imageAlt || rest.name}
                            className="h-full w-full object-cover"
                            fallbackLabel={rest.name}
                          />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#667380]">
                        <span className="font-medium text-[#235D4E]">{rest.tag}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rest.bestForMeal}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-medium text-[#1A2B3C]">{rest.avgPrice}</span>
                      </div>

                      <h4 className="text-base font-bold text-[#1A2B3C] leading-snug">{rest.name}</h4>
                      <p className="text-xs text-[#667380]">位置：{rest.area}</p>

                      <p className="text-sm text-[#36424E] leading-relaxed">{rest.highlight}</p>

                      <div className="pt-1">
                        <p className="text-xs font-semibold text-[#8B5D16]">必点菜品</p>
                        <p className="text-sm text-[#1A2B3C] mt-0.5 leading-relaxed">
                          {rest.mustOrder.join('、')}
                        </p>
                      </div>

                      {rest.tip && (
                        <p className="text-xs text-[#9A362E] bg-[#F9ECEA] rounded-lg px-3 py-2 leading-relaxed">
                          提醒：{rest.tip}
                        </p>
                      )}
                    </div>

                    <div className="pt-1 no-print">
                      <a
                        href={buildAmapUrl(rest.navQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E3DFD7] bg-[#F7F6F3] px-3 py-1.5 text-xs font-medium text-[#235D4E] hover:border-[#235D4E] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        高德导航去这家
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              {/* Footer Tips */}
              <div className="border-t border-[#E3DFD7] bg-[#FAF9F6] px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed text-[#4A5765]">
                <p>
                  <span className="font-semibold text-[#9A362E]">避坑提醒：</span>
                  {guide.avoidPitfalls}
                </p>
                <p>
                  <span className="font-semibold text-[#1F5345]">老少同行建议：</span>
                  {guide.familyTip}
                </p>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
