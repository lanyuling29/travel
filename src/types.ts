export type TabId = 'itinerary' | 'food' | 'route' | 'budget' | 'checklist';

export type DetailTone = 'normal' | 'tea' | 'gold' | 'warn';

export interface DetailBlock {
  label: string;
  text: string;
  tone?: DetailTone;
}

export type ItineraryCategory = 'drive' | 'meal' | 'sight' | 'hotel';

export interface ItineraryItem {
  id: string;
  time: string;
  cat: ItineraryCategory;
  catLabel: string;
  title: string;
  brief: string;
  navQuery?: string;
  image?: string;
  imageAlt?: string;
  details: DetailBlock[];
}

export interface AbPlanOption {
  key: 'A' | 'B';
  badge: string;
  name: string;
  priceText: string;
  short: string;
  benefits: string;
  whyChoose: string;
  tips: string;
  savingsAmount?: number;
}

export interface AbDecisionCard {
  title: string;
  time: string;
  note: string;
  planA: AbPlanOption;
  planB: AbPlanOption;
}

export interface DayVariant {
  id: 'shantou_only' | 'include_nanao';
  label: string;
  distance: string;
  summary: string;
  items: ItineraryItem[];
}

export interface DayPlan {
  day: string;
  isoDate: string; // e.g., 2026-12-24
  dateLabel: string;
  weekday: string;
  title: string;
  distance: string;
  tempRange: string;
  hotel: string;
  highlight: string;
  heroImage?: string;
  heroAlt?: string;
  items: ItineraryItem[];
  variants?: DayVariant[];
  abCard?: AbDecisionCard;
}

export type FoodCity = '全部' | '建瓯' | '武夷山' | '泰宁' | '长汀' | '南靖土楼' | '潮州' | '汕头';

export interface RestaurantRec {
  id: string;
  name: string;
  area: string;
  tag: string; // e.g., '老字号' | '非遗传承' | '本地排队王' | '家庭大圆桌'
  avgPrice: string;
  mustOrder: string[];
  highlight: string;
  tip?: string;
  navQuery: string;
  bestForMeal: string;
  image?: string;
  imageAlt?: string;
}

export interface CityFoodGuide {
  city: Exclude<FoodCity, '全部'>;
  dayTag: string;
  subtitle: string;
  coverImage?: string;
  coverAlt?: string;
  signatureDishes: string[];
  restaurants: RestaurantRec[];
  avoidPitfalls: string;
  familyTip: string;
}

export interface RouteStop {
  id: string;
  order: number;
  name: string;
  dayTag: string;
  kmFromPrev: string;
  driveTime: string;
  temp: string;
  stay?: string;
  note: string;
  navQuery: string;
  image?: string;
  imageAlt?: string;
  optional?: boolean;
  x: number; // SVG coords (viewBox 0 0 640 480)
  y: number;
  labelOffset?: { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' };
}

export interface BudgetLineItem {
  id: string;
  name: string;
  desc: string;
  category: '交通' | '住宿' | '司机补贴' | '餐饮' | '门票演出';
  baseAmount: number;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: '交通' | '住宿' | '司机补贴' | '餐饮' | '门票演出' | '特产杂费';
  title: string;
  amount: number;
  payer: string;
  note?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  sub: string;
  done?: boolean;
  custom?: boolean;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface HotelContact {
  id: string;
  name: string;
  city: string;
  dates: string;
  nights: string;
  rooms: string;
  address: string;
  phone: string;
  bookingNo: string;
  roomNotes: string;
  navQuery: string;
  image?: string;
  imageAlt?: string;
}

export interface DriverContact {
  company: string;
  name: string;
  phone: string;
  plate: string;
  vehicle: string;
  note: string;
}
