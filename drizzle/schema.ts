import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, index } from "drizzle-orm/mysql-core";

/**
 * Electro-POS Multi-Tenant Database Schema
 * All tables use camelCase for consistency with TypeScript
 */

// ============================================
// RESTAURANTS & APPROVAL WORKFLOW
// ============================================

export const restaurants = mysqlTable("restaurants", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "active", "rejected", "inactive"]).default("pending").notNull(),
  rejectionReason: text("rejection_reason"),
  // Branding
  logo: text("logo"), // S3 URL
  primaryColor: varchar("primary_color", { length: 7 }).default("#3b82f6"),
  language: mysqlEnum("language", ["en", "ar"]).default("en").notNull(),
  // Contact
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  // Currency & Tax
  baseCurrency: mysqlEnum("base_currency", ["JOD", "SAR", "EUR"]).default("JOD").notNull(),
  taxPercentage: decimal("tax_percentage", { precision: 5, scale: 2 }).default("16.00").notNull(),
  // Receipt
  receiptFooter: text("receipt_footer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  statusIdx: index("status_idx").on(table.status),
}));

export type Restaurant = typeof restaurants.$inferSelect;
export type InsertRestaurant = typeof restaurants.$inferInsert;

// ============================================
// USERS & AUTHENTICATION
// ============================================

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id"), // NULL for Super Admin
  email: varchar("email", { length: 320 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["superadmin", "owner", "cashier", "kitchen", "hr"]).notNull(),
  status: mysqlEnum("status", ["pending", "active", "inactive"]).default("pending").notNull(),
  branchId: int("branch_id"), // Optional: assign user to specific branch
  // Permissions (for granular access control)
  canApplyDiscount: boolean("can_apply_discount").default(false),
  canRefund: boolean("can_refund").default(false),
  canCancelOrder: boolean("can_cancel_order").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("last_signed_in"),
}, (table) => ({
  emailIdx: index("email_idx").on(table.email),
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================
// BRANCHES
// ============================================

export const branches = mysqlTable("branches", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  workingHours: text("working_hours"), // JSON string
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
}));

export type Branch = typeof branches.$inferSelect;
export type InsertBranch = typeof branches.$inferInsert;

// ============================================
// TABLES & AREAS
// ============================================

export const areas = mysqlTable("areas", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  branchId: int("branch_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(), // Indoor, Outdoor, VIP
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  branchIdx: index("branch_idx").on(table.branchId),
}));

export type Area = typeof areas.$inferSelect;
export type InsertArea = typeof areas.$inferInsert;

export const tables = mysqlTable("tables", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  branchId: int("branch_id").notNull(),
  areaId: int("area_id").notNull(),
  tableNumber: varchar("table_number", { length: 50 }).notNull(),
  capacity: int("capacity").default(4).notNull(),
  qrCode: text("qr_code"), // Optional QR code URL
  isAvailable: boolean("is_available").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  branchIdx: index("branch_idx").on(table.branchId),
  areaIdx: index("area_idx").on(table.areaId),
}));

export type Table = typeof tables.$inferSelect;
export type InsertTable = typeof tables.$inferInsert;

// ============================================
// MENU MANAGEMENT
// ============================================

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  nameAr: varchar("name_ar", { length: 255 }), // Arabic name
  displayOrder: int("display_order").default(0),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
}));

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

export const menuItems = mysqlTable("menu_items", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  categoryId: int("category_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  nameAr: varchar("name_ar", { length: 255 }), // Arabic name
  description: text("description"),
  descriptionAr: text("description_ar"),
  image: text("image"), // S3 URL
  // Tax-inclusive price (final customer price)
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  // Calculated values (for internal accounting)
  netPrice: decimal("net_price", { precision: 10, scale: 2 }), // price / (1 + tax%)
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }), // price - netPrice
  isAvailable: boolean("is_available").default(true).notNull(),
  displayOrder: int("display_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  categoryIdx: index("category_idx").on(table.categoryId),
}));

export type MenuItem = typeof menuItems.$inferSelect;
export type InsertMenuItem = typeof menuItems.$inferInsert;

// Menu item variants (size, options)
export const menuItemVariants = mysqlTable("menu_item_variants", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  menuItemId: int("menu_item_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(), // Small, Medium, Large
  nameAr: varchar("name_ar", { length: 100 }),
  priceAdjustment: decimal("price_adjustment", { precision: 10, scale: 2 }).default("0.00").notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  menuItemIdx: index("menu_item_idx").on(table.menuItemId),
}));

export type MenuItemVariant = typeof menuItemVariants.$inferSelect;
export type InsertMenuItemVariant = typeof menuItemVariants.$inferInsert;

// Add-ons / Modifiers
export const modifiers = mysqlTable("modifiers", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  menuItemId: int("menu_item_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  nameAr: varchar("name_ar", { length: 255 }),
  price: decimal("price", { precision: 10, scale: 2 }).default("0.00").notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  menuItemIdx: index("menu_item_idx").on(table.menuItemId),
}));

export type Modifier = typeof modifiers.$inferSelect;
export type InsertModifier = typeof modifiers.$inferInsert;

// ============================================
// ORDERS & PAYMENTS
// ============================================

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  branchId: int("branch_id").notNull(),
  orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
  orderType: mysqlEnum("order_type", ["dine-in", "takeaway", "delivery"]).notNull(),
  tableId: int("table_id"), // NULL for takeaway/delivery
  cashierId: int("cashier_id").notNull(), // User who created the order
  customerName: varchar("customer_name", { length: 255 }),
  customerPhone: varchar("customer_phone", { length: 50 }),
  driverName: varchar("driver_name", { length: 255 }), // For delivery/takeaway
  shiftId: int("shift_id"), // Link to cashier shift
  // Order status
  status: mysqlEnum("status", ["new", "preparing", "ready", "served", "completed", "cancelled"]).default("new").notNull(),
  // Pricing (tax-inclusive)
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(), // Sum of items (net)
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).notNull(),
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default("0.00").notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(), // subtotal + tax - discount
  // Currency
  currency: mysqlEnum("currency", ["JOD", "SAR", "EUR"]).notNull(),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }).default("1.0000").notNull(),
  // Notes
  notes: text("notes"),
  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  preparingAt: timestamp("preparing_at"),
  readyAt: timestamp("ready_at"),
  servedAt: timestamp("served_at"),
  completedAt: timestamp("completed_at"),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  branchIdx: index("branch_idx").on(table.branchId),
  statusIdx: index("status_idx").on(table.status),
  orderNumberIdx: index("order_number_idx").on(table.orderNumber),
}));

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  orderId: int("order_id").notNull(),
  menuItemId: int("menu_item_id").notNull(),
  variantId: int("variant_id"), // NULL if no variant
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(), // Tax-inclusive
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(), // unitPrice * quantity
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  orderIdx: index("order_idx").on(table.orderId),
}));

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

export const orderItemModifiers = mysqlTable("order_item_modifiers", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  orderItemId: int("order_item_id").notNull(),
  modifierId: int("modifier_id").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  orderItemIdx: index("order_item_idx").on(table.orderItemId),
}));

export type OrderItemModifier = typeof orderItemModifiers.$inferSelect;
export type InsertOrderItemModifier = typeof orderItemModifiers.$inferInsert;

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  orderId: int("order_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: mysqlEnum("currency", ["JOD", "SAR", "EUR"]).notNull(),
  paymentMethod: mysqlEnum("payment_method", ["cash", "card", "wallet"]).notNull(),
  paidAt: timestamp("paid_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  orderIdx: index("order_idx").on(table.orderId),
}));

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// ============================================
// SHIFTS & CASHIER MANAGEMENT
// ============================================

export const shifts = mysqlTable("shifts", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  branchId: int("branch_id").notNull(),
  cashierId: int("cashier_id").notNull(),
  openingCash: decimal("opening_cash", { precision: 10, scale: 2 }).notNull(),
  closingCash: decimal("closing_cash", { precision: 10, scale: 2 }),
  expectedCash: decimal("expected_cash", { precision: 10, scale: 2 }),
  cashDifference: decimal("cash_difference", { precision: 10, scale: 2 }),
  totalSales: decimal("total_sales", { precision: 10, scale: 2 }),
  openedAt: timestamp("opened_at").defaultNow().notNull(),
  closedAt: timestamp("closed_at"),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  branchIdx: index("branch_idx").on(table.branchId),
  cashierIdx: index("cashier_idx").on(table.cashierId),
}));

export type Shift = typeof shifts.$inferSelect;
export type InsertShift = typeof shifts.$inferInsert;

// ============================================
// HR MANAGEMENT
// ============================================

export const employees = mysqlTable("employees", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  userId: int("user_id"), // Link to users table if they have system access
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  position: varchar("position", { length: 100 }),
  branchId: int("branch_id"),
  hireDate: timestamp("hire_date"),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  dailyHours: decimal("daily_hours", { precision: 4, scale: 2 }).default("8.00"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
}));

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = typeof employees.$inferInsert;

export const attendance = mysqlTable("attendance", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  employeeId: int("employee_id").notNull(),
  date: timestamp("date").notNull(),
  checkIn: timestamp("check_in"),
  checkOut: timestamp("check_out"),
  status: mysqlEnum("status", ["present", "absent", "late", "leave"]).notNull(),
  notes: text("notes"),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  employeeIdx: index("employee_idx").on(table.employeeId),
}));

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = typeof attendance.$inferInsert;

export const leaveRequests = mysqlTable("leave_requests", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  employeeId: int("employee_id").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  reviewedBy: int("reviewed_by"), // HR user ID
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  employeeIdx: index("employee_idx").on(table.employeeId),
}));

export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type InsertLeaveRequest = typeof leaveRequests.$inferInsert;

// ============================================
// SYSTEM SETTINGS & AUDIT LOGS
// ============================================

export const currencySettings = mysqlTable("currency_settings", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id").notNull(),
  currency: mysqlEnum("currency", ["JOD", "SAR", "EUR"]).notNull(),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }).notNull(),
  isEnabled: boolean("is_enabled").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
}));

export type CurrencySetting = typeof currencySettings.$inferSelect;
export type InsertCurrencySetting = typeof currencySettings.$inferInsert;

export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurant_id"), // NULL for Super Admin actions
  userId: int("user_id").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entity_type", { length: 100 }), // restaurant, order, user, etc.
  entityId: int("entity_id"),
  details: text("details"), // JSON string
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  restaurantIdx: index("restaurant_idx").on(table.restaurantId),
  userIdx: index("user_idx").on(table.userId),
  createdAtIdx: index("created_at_idx").on(table.createdAt),
}));

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;
