import {
  pgTable,
  text,
  integer,
  jsonb,
  boolean,
  timestamp,
  serial,
} from "drizzle-orm/pg-core";

export type OrderItem = {
  slug: string;
  name: string;
  size: string | null;
  unitPrice: number | null;
  qty: number;
};

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(), // dry | wet | treats | supplies
  description: text("description"),
  shortDescription: text("short_description"),
  ingredients: text("ingredients"),
  feedingGuide: text("feeding_guide"),
  price: integer("price"), // in Iraqi Dinar, null = not set
  imageUrl: text("image_url"),
  images: jsonb("images").$type<string[]>(),
  sizes: jsonb("sizes").$type<string[]>(),
  featured: boolean("featured").default(false).notNull(),
  available: boolean("available").default(true).notNull(),
  stock: integer("stock").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const shippingZones = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  governorate: text("governorate").notNull().unique(),
  cost: integer("cost"),
  duration: text("duration"),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  governorate: text("governorate").notNull(),
  area: text("area"),
  landmark: text("landmark"),
  paymentMethod: text("payment_method"),
  notes: text("notes"),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  subtotal: integer("subtotal"),
  shippingCost: integer("shipping_cost"),
  total: integer("total"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const wholesaleInquiries = pgTable("wholesale_inquiries", {
  id: serial("id").primaryKey(),
  storeName: text("store_name").notNull(),
  contactPerson: text("contact_person"),
  phone: text("phone").notNull(),
  email: text("email"),
  quantity: text("quantity").notNull(),
  details: text("details"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const whatsappSubscribers = pgTable("whatsapp_subscribers", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().unique(), // صيغة دولية بلا +، مثل 9647711442667
  welcomeStatus: text("welcome_status").notNull().default("pending"), // pending | sent | failed | skipped
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type ShippingZone = typeof shippingZones.$inferSelect;
export type WholesaleInquiry = typeof wholesaleInquiries.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type WhatsappSubscriber = typeof whatsappSubscribers.$inferSelect;
