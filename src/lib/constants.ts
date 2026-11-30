export const GOVERNORATES = [
  "بغداد",
  "البصرة",
  "نينوى",
  "أربيل",
  "السليمانية",
  "دهوك",
  "كركوك",
  "الأنبار",
  "ديالى",
  "صلاح الدين",
  "بابل",
  "كربلاء",
  "النجف",
  "القادسية",
  "واسط",
  "ميسان",
  "ذي قار",
  "المثنى",
] as const;

export type Governorate = (typeof GOVERNORATES)[number];

export const CATEGORIES = [
  { id: "dry", name: "طعام جاف" },
  { id: "wet", name: "طعام رطب" },
  { id: "treats", name: "مكافآت و حلويات" },
  { id: "supplies", name: "مستلزمات القطط" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const categoryName = (id: string): string =>
  CATEGORIES.find((c) => c.id === id)?.name ?? id;

export const ORDER_STATUSES = [
  { id: "pending", label: "بانتظار المعالجة" },
  { id: "confirmed", label: "مؤكّد" },
  { id: "shipped", label: "قيد الشحن" },
  { id: "delivered", label: "تم التوصيل" },
  { id: "cancelled", label: "ملغى" },
] as const;

export const orderStatusLabel = (id: string): string =>
  ORDER_STATUSES.find((s) => s.id === id)?.label ?? id;

export const STORE_EMAIL = "hello.pawslfy@gmail.com";
export const STORE_INSTAGRAM = "pawslfy";
export const STORE_INSTAGRAM_URL = "https://instagram.com/pawslfy";
export const STORE_TAGLINE = "Pawsify متجر متخصص بالقطط: طعام ومستلزمات مختارة بعناية لتناسب قطتك، مع توصيل إلى جميع محافظات العراق.";

// رقم هاتف المتجر (للعرض وللاتصال المباشر وواتساب)
export const STORE_PHONE = "07711442667";
export const STORE_PHONE_TEL = "+9647711442667";
export const STORE_PHONE_WA = "9647711442667";
