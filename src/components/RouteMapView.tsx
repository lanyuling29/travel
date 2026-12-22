import { useState } from 'react';
import { Navigation, MapPin } from 'lucide-react';
import { routeStops, TRIP_META } from '../data/travelData';
import { buildAmapUrl, buildBaiduMapUrl } from '../utils/navigation';
import { SafeImage } from './SafeImage';

export function RouteMapView() {
  const [selectedId, setSelectedId] = useState<string>('wuyishan');
  const activeStop = routeStops.find((s) => s.id === selectedId) || routeStops[0];

  const mainStops = routeStops.filter((s) => !s.optional);
  const loopPath =
    mainStops.map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${s.x} ${s.y}`).join(' ') +
    ` L ${mainStops[0].x} ${mainStops[0].y}`;
  const shantou = routeStops.find((s) => s.id === 'shantou')!;
  const nanao = routeStops.find((s) => s.id === 'nanao')!;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#1A2B3C] text-balance">
          闽粤 7 天大环线示意与里程总览
        </h2>
        <p className="mt-1 text-sm text-[#566370] tabular-nums">
          总里程约 {TRIP_META.totalDistanceKm.replace('约 ', '')} · 自北向南气温从 0°C 逐步回升至 22°C · 点击站点查看详情与导航
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* SVG Map Panel */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E3DFD7] p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#667380]">
            <span>示意图（按地理方位绘制，点击圆点切换）</span>
            <span className="tabular-nums">实线：主环线 · 虚线：南澳岛可选</span>
          </div>

          <div className="w-full overflow-hidden rounded-xl bg-[#F4F3EE] border border-[#E8E4DC]">
            <svg
              viewBox="0 0 540 490"
              className="w-full h-auto max-h-[500px] block"
              role="img"
              aria-label="2026闽粤7天6晚大环线路线示意图"
            >
              {/* Subtle regional outline background */}
              <path
                d="M 270 28 C 335 30 390 78 425 148 C 460 215 470 285 452 345 C 430 390 365 442 295 466 C 215 480 142 440 105 385 C 62 320 55 245 88 180 C 125 110 198 30 270 28 Z"
                fill="#EAE8E0"
                stroke="#DAD6CB"
                strokeWidth="1.5"
              />

              {/* Province hint labels (subtle editorial labels) */}
              <text x="275" y="195" fontSize="13" fill="#8C897E" textAnchor="middle" letterSpacing="6">
                福建
              </text>
              <text x="215" y="445" fontSize="12" fill="#8C897E" textAnchor="middle" letterSpacing="4">
                粤东潮汕
              </text>

              {/* Main loop route */}
              <path
                d={loopPath}
                fill="none"
                stroke="#235D4E"
                strokeWidth="2.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity="0.82"
              />

              {/* Optional Nan'ao spur */}
              <path
                d={`M ${shantou.x} ${shantou.y} L ${nanao.x} ${nanao.y}`}
                fill="none"
                stroke="#96661C"
                strokeWidth="2.2"
                strokeDasharray="6 5"
                strokeLinecap="round"
              />

              {/* Interactive Stops */}
              {routeStops.map((stop) => {
                const isSelected = stop.id === selectedId;
                const isStay = !!stop.stay;
                const dx = stop.labelOffset?.dx ?? 0;
                const dy = stop.labelOffset?.dy ?? -14;
                const anchor = stop.labelOffset?.anchor ?? 'middle';
                return (
                  <g
                    key={stop.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(stop.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${stop.name}，${stop.dayTag}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(stop.id);
                      }
                    }}
                  >
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={isSelected ? 15 : 10}
                      fill={stop.optional ? '#96661C' : '#235D4E'}
                      opacity={isSelected ? 0.18 : 0}
                    />
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={isStay ? 8 : 6}
                      fill={
                        isSelected
                          ? stop.optional
                            ? '#96661C'
                            : '#235D4E'
                          : '#FFFFFF'
                      }
                      stroke={stop.optional ? '#96661C' : '#235D4E'}
                      strokeWidth="2.6"
                    />
                    <text
                      x={stop.x + dx}
                      y={stop.y + dy}
                      textAnchor={anchor}
                      fontSize={isSelected ? '14' : '12.5'}
                      fontWeight={isSelected ? '700' : '600'}
                      fill="#1A2B3C"
                    >
                      {stop.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Stop Detail Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden">
            {activeStop.image && (
              <div className="h-44 w-full overflow-hidden bg-[#EFECE6]">
                <SafeImage
                  src={activeStop.image}
                  alt={activeStop.imageAlt || activeStop.name}
                  className="h-full w-full object-cover"
                  fallbackLabel={activeStop.name}
                />
              </div>
            )}
            <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#235D4E] tabular-nums">{activeStop.dayTag}</p>
                <h3 className="font-display text-2xl font-bold text-[#1A2B3C] mt-1">{activeStop.name}</h3>
              </div>
              <MapPin className="h-5 w-5 text-[#235D4E] shrink-0 mt-1" />
            </div>

            <dl className="divide-y divide-[#EFECE6] text-sm border-t border-b border-[#EFECE6]">
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-[#667380]">较上一站里程</dt>
                <dd className="font-medium text-[#1A2B3C] tabular-nums">{activeStop.kmFromPrev}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-[#667380]">参考车程</dt>
                <dd className="font-medium text-[#1A2B3C] tabular-nums">{activeStop.driveTime}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-[#667380]">12月底参考气温</dt>
                <dd className="font-medium text-[#1A2B3C] tabular-nums">{activeStop.temp}</dd>
              </div>
              {activeStop.stay && (
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#667380]">过夜酒店</dt>
                  <dd className="font-medium text-[#235D4E] text-right">{activeStop.stay}</dd>
                </div>
              )}
            </dl>

            <p className="text-sm text-[#36424E] leading-relaxed">{activeStop.note}</p>

            <div className="flex flex-wrap gap-2 no-print">
              <a
                href={buildAmapUrl(activeStop.navQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#235D4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B4A3E] transition-colors whitespace-nowrap shrink-0"
              >
                <Navigation className="h-3.5 w-3.5" />
                高德地图导航
              </a>
              <a
                href={buildBaiduMapUrl(activeStop.navQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E3DFD7] bg-[#F7F6F3] px-4 py-2 text-xs font-medium text-[#1A2B3C] hover:border-[#235D4E] transition-colors whitespace-nowrap shrink-0"
              >
                百度地图查看
              </a>
            </div>
            </div>
          </div>

          {/* Mini Temperature & Wear Tip */}
          <div className="rounded-2xl bg-[#F9F2E6] border border-[#EADBC2] p-4 space-y-1.5 text-sm text-[#5E4114]">
            <p className="font-semibold text-[#1A2B3C]">跨省穿衣速记（洋葱式穿搭）</p>
            <p className="leading-relaxed">
              D1–D2 武夷山最低接近 0°C，务必厚羽绒服+帽子围巾；D3 玉华洞内 18°C 需方便脱穿；D5–D7 抵达潮汕最高可达 22°C，换薄外套或卫衣最舒服。
            </p>
          </div>
        </div>
      </div>

      {/* Ordered Segment Table */}
      <div className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden print-break-inside-avoid">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E3DFD7] bg-[#FAF9F6] text-xs font-semibold text-[#566370]">
                <th className="px-4 py-3">序号</th>
                <th className="px-4 py-3">站点</th>
                <th className="px-4 py-3">行程日期</th>
                <th className="px-4 py-3">里程</th>
                <th className="px-4 py-3">车程参考</th>
                <th className="px-4 py-3">参考气温</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {routeStops.map((stop) => {
                const isSelected = stop.id === selectedId;
                return (
                  <tr
                    key={stop.id}
                    onClick={() => setSelectedId(stop.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#E9F2EF]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <td className="px-4 py-3 tabular-nums text-[#667380]">{stop.order + 1}</td>
                    <td className="px-4 py-3 font-semibold text-[#1A2B3C]">{stop.name}</td>
                    <td className="px-4 py-3 text-[#4A5765] tabular-nums">{stop.dayTag}</td>
                    <td className="px-4 py-3 text-[#1A2B3C] tabular-nums">{stop.kmFromPrev}</td>
                    <td className="px-4 py-3 text-[#4A5765] tabular-nums">{stop.driveTime}</td>
                    <td className="px-4 py-3 text-[#4A5765] tabular-nums">{stop.temp}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
