import { useState } from 'react';
import { X, Phone, Navigation, Copy, Check, Pencil } from 'lucide-react';
import { emergencyNumbers, IMAGES } from '../data/travelData';
import type { DriverContact, HotelContact } from '../types';
import { buildAmapUrl, copyText } from '../utils/navigation';
import { SafeImage } from './SafeImage';

interface ContactsDrawerProps {
  open: boolean;
  onClose: () => void;
  driver: DriverContact;
  hotels: HotelContact[];
  onUpdateDriver: (next: DriverContact) => void;
  onUpdateHotel: (id: string, next: HotelContact) => void;
}

export function ContactsDrawer({
  open,
  onClose,
  driver,
  hotels,
  onUpdateDriver,
  onUpdateHotel,
}: ContactsDrawerProps) {
  const [editingDriver, setEditingDriver] = useState(false);
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  async function handleCopy(key: string, text: string) {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-end bg-black/45 backdrop-blur-[2px] no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="行程关键通讯录与酒店信息"
    >
      <div
        className="w-full md:w-[460px] max-h-[88vh] md:h-full md:max-h-full bg-[#F7F6F3] rounded-t-3xl md:rounded-none md:rounded-l-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="w-10 h-1.5 bg-[#CFC9BD] rounded-full mx-auto mt-3 md:hidden" />

        <div className="px-5 py-4 flex items-center justify-between border-b border-[#E3DFD7] bg-white shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A2B3C]">关键通讯录与酒店信息</h2>
            <p className="text-xs text-[#667380] mt-0.5">支持编辑补充电话与房号（保存在本机）</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭通讯录"
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-[#4A5765] hover:bg-[#F1EFE9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Driver Card */}
          <section className="rounded-2xl bg-white border border-[#E3DFD7] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1A2B3C]">包车司机与车辆</h3>
              <button
                type="button"
                onClick={() => setEditingDriver(!editingDriver)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#235D4E] hover:bg-[#E9F2EF]"
              >
                <Pencil className="h-3.5 w-3.5" />
                {editingDriver ? '完成' : '编辑'}
              </button>
            </div>

            {editingDriver ? (
              <div className="space-y-2.5 text-sm">
                <input
                  value={driver.name}
                  onChange={(e) => onUpdateDriver({ ...driver, name: e.target.value })}
                  placeholder="司机姓名"
                  className="w-full min-h-[40px] rounded-lg border border-[#E3DFD7] px-3 py-1.5"
                />
                <input
                  value={driver.phone}
                  onChange={(e) => onUpdateDriver({ ...driver, phone: e.target.value })}
                  placeholder="司机手机号"
                  inputMode="tel"
                  className="w-full min-h-[40px] rounded-lg border border-[#E3DFD7] px-3 py-1.5 tabular-nums"
                />
                <input
                  value={driver.plate}
                  onChange={(e) => onUpdateDriver({ ...driver, plate: e.target.value })}
                  placeholder="车牌号"
                  className="w-full min-h-[40px] rounded-lg border border-[#E3DFD7] px-3 py-1.5"
                />
                <textarea
                  value={driver.note}
                  onChange={(e) => onUpdateDriver({ ...driver, note: e.target.value })}
                  rows={2}
                  placeholder="备注（如南澳大桥过桥费约定）"
                  className="w-full rounded-lg border border-[#E3DFD7] px-3 py-2 text-xs"
                />
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-[#1A2B3C]">
                  {driver.name} · <span className="tabular-nums text-[#235D4E]">{driver.plate}</span>
                </p>
                <p className="text-xs text-[#566370]">{driver.vehicle}</p>
                <p className="text-xs text-[#667380] leading-relaxed">{driver.note}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {driver.phone ? (
                    <a
                      href={`tel:${driver.phone}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#235D4E] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      拨打 {driver.phone}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingDriver(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-dashed border-[#CFC9BD] px-3.5 py-2 text-xs text-[#566370]"
                    >
                      点此补填司机手机号
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 3 Confirmed Hotels */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-[#1A2B3C]">已订酒店（共 6 晚 / 每站 5 间房）</h3>
            {hotels.map((hotel) => {
              const isEdit = editingHotelId === hotel.id;
              return (
                <article key={hotel.id} className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden">
                  <div className="h-28 w-full overflow-hidden bg-[#EFECE6]">
                    <SafeImage
                      src={hotel.image || IMAGES.hotelWarm}
                      alt={hotel.imageAlt || `${hotel.name}客房氛围参考`}
                      className="h-full w-full object-cover"
                      fallbackLabel={hotel.name}
                    />
                  </div>
                  <div className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[#235D4E] tabular-nums">
                        {hotel.city} · {hotel.dates}（{hotel.nights} · {hotel.rooms}）
                      </p>
                      <h4 className="text-sm font-bold text-[#1A2B3C] mt-0.5">{hotel.name}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingHotelId(isEdit ? null : hotel.id)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-xs text-[#235D4E] hover:bg-[#E9F2EF] shrink-0"
                    >
                      <Pencil className="h-3 w-3" />
                      {isEdit ? '完成' : '编辑'}
                    </button>
                  </div>

                  {isEdit ? (
                    <div className="space-y-2 text-xs">
                      <input
                        value={hotel.address}
                        onChange={(e) => onUpdateHotel(hotel.id, { ...hotel, address: e.target.value })}
                        placeholder="精准地址"
                        className="w-full min-h-[38px] rounded-lg border border-[#E3DFD7] px-3 py-1.5"
                      />
                      <input
                        value={hotel.phone}
                        onChange={(e) => onUpdateHotel(hotel.id, { ...hotel, phone: e.target.value })}
                        placeholder="前台电话"
                        inputMode="tel"
                        className="w-full min-h-[38px] rounded-lg border border-[#E3DFD7] px-3 py-1.5 tabular-nums"
                      />
                      <input
                        value={hotel.bookingNo}
                        onChange={(e) => onUpdateHotel(hotel.id, { ...hotel, bookingNo: e.target.value })}
                        placeholder="预订确认号 / 预订人"
                        className="w-full min-h-[38px] rounded-lg border border-[#E3DFD7] px-3 py-1.5"
                      />
                      <textarea
                        value={hotel.roomNotes}
                        onChange={(e) => onUpdateHotel(hotel.id, { ...hotel, roomNotes: e.target.value })}
                        rows={2}
                        placeholder="房型分配备注（哪家人住哪间）"
                        className="w-full rounded-lg border border-[#E3DFD7] px-3 py-2"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-xs text-[#4A5765] leading-relaxed">
                      <p>地址：{hotel.address}</p>
                      {hotel.bookingNo && (
                        <p className="font-medium text-[#1A2B3C]">确认号：{hotel.bookingNo}</p>
                      )}
                      <p>{hotel.roomNotes}</p>
                      <div className="flex flex-wrap gap-2 pt-1.5">
                        <a
                          href={buildAmapUrl(hotel.navQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#E9F2EF] px-3 py-1.5 text-xs font-medium text-[#1F5345] whitespace-nowrap"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          导航
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(hotel.id, `${hotel.name}\n${hotel.address}`)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E3DFD7] px-3 py-1.5 text-xs text-[#4A5765] whitespace-nowrap"
                        >
                          {copiedKey === hotel.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === hotel.id ? '已复制' : '复制地址'}
                        </button>
                        {hotel.phone && (
                          <a
                            href={`tel:${hotel.phone}`}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E3DFD7] px-3 py-1.5 text-xs text-[#1A2B3C] tabular-nums whitespace-nowrap"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            前台
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                  </div>
                </article>
              );
            })}
          </section>

          {/* Emergency Numbers */}
          <section className="rounded-2xl bg-white border border-[#E3DFD7] overflow-hidden">
            <h3 className="px-4 py-3 text-sm font-bold text-[#1A2B3C] border-b border-[#EFECE6] bg-[#FAF9F6]">
              应急电话（点击直接拨号）
            </h3>
            <div className="divide-y divide-[#EFECE6]">
              {emergencyNumbers.map((em) => (
                <a
                  key={em.phone}
                  href={`tel:${em.phone}`}
                  className="flex min-h-[50px] items-center justify-between px-4 py-2.5 hover:bg-[#FAF9F6]"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1A2B3C]">{em.label}</p>
                    <p className="text-xs text-[#667380]">{em.note}</p>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-[#235D4E]">{em.phone}</span>
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
