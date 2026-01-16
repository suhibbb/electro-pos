import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, restaurants, InsertRestaurant } from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================
// USER MANAGEMENT
// ============================================

export async function createUser(user: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(users).values(user);
  return result;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUsersByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).where(eq(users.restaurantId, restaurantId));
}

export async function updateUserStatus(userId: number, status: "pending" | "active" | "inactive") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ status }).where(eq(users.id, userId));
}

export async function updateUserLastSignIn(userId: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, userId));
}

// ============================================
// RESTAURANT MANAGEMENT
// ============================================

export async function createRestaurant(restaurant: InsertRestaurant) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(restaurants).values(restaurant);
  return { insertId: result.insertId };
}

export async function getRestaurantById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(restaurants).where(eq(restaurants.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllRestaurants() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(restaurants);
}

export async function getRestaurantsByStatus(status: "pending" | "active" | "rejected" | "inactive") {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(restaurants).where(eq(restaurants.status, status));
}

export async function updateRestaurantStatus(
  restaurantId: number, 
  status: "pending" | "active" | "rejected" | "inactive",
  rejectionReason?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  if (rejectionReason) {
    updateData.rejectionReason = rejectionReason;
  }

  await db.update(restaurants).set(updateData).where(eq(restaurants.id, restaurantId));
}

export async function updateRestaurantProfile(
  restaurantId: number,
  data: any
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(restaurants).set(data).where(eq(restaurants.id, restaurantId));
}

export async function updateRestaurantBranding(
  restaurantId: number,
  branding: {
    logo?: string;
    primaryColor?: string;
    language?: "en" | "ar";
    receiptFooter?: string;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(restaurants).set(branding).where(eq(restaurants.id, restaurantId));
}

// ============================================
// LEGACY MANUS AUTH STUBS (NOT USED)
// ============================================

export async function getUserByOpenId(openId: string) {
  // Stub for Manus OAuth - not used in Electro-POS
  return undefined;
}

export async function upsertUser(user: any): Promise<void> {
  // Stub for Manus OAuth - not used in Electro-POS
  // This function is required by the SDK but not used in our custom auth
  return Promise.resolve();
}

// ============================================
// MENU CATEGORIES
// ============================================

export async function getCategoriesByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { categories } = await import("../drizzle/schema");
  const result = await db.select().from(categories).where(eq(categories.restaurantId, restaurantId));
  return result;
}

export async function createCategory(category: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { categories } = await import("../drizzle/schema");
  const [result] = await db.insert(categories).values(category);
  return { id: result.insertId };
}

export async function updateCategory(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { categories } = await import("../drizzle/schema");
  await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { categories } = await import("../drizzle/schema");
  await db.delete(categories).where(eq(categories.id, id));
}

// ============================================
// MENU ITEMS
// ============================================

export async function getItemsByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { menuItems } = await import("../drizzle/schema");
  const result = await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId));
  return result;
}

export async function getItemsByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { menuItems } = await import("../drizzle/schema");
  const result = await db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
  return result;
}

export async function createMenuItem(item: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { menuItems } = await import("../drizzle/schema");
  const [result] = await db.insert(menuItems).values(item);
  return { id: result.insertId };
}

export async function updateMenuItem(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { menuItems } = await import("../drizzle/schema");
  await db.update(menuItems).set(data).where(eq(menuItems.id, id));
}

export async function deleteMenuItem(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { menuItems } = await import("../drizzle/schema");
  await db.delete(menuItems).where(eq(menuItems.id, id));
}

// ============================================
// BRANCHES
// ============================================

export async function getBranchesByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { branches } = await import("../drizzle/schema");
  const result = await db.select().from(branches).where(eq(branches.restaurantId, restaurantId));
  return result;
}

export async function createBranch(branch: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { branches } = await import("../drizzle/schema");
  const [result] = await db.insert(branches).values(branch);
  return { id: result.insertId };
}

export async function updateBranch(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { branches } = await import("../drizzle/schema");
  await db.update(branches).set(data).where(eq(branches.id, id));
}

// ============================================
// TABLES
// ============================================

export async function getTablesByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { tables, branches } = await import("../drizzle/schema");
  const result = await db
    .select()
    .from(tables)
    .innerJoin(branches, eq(tables.branchId, branches.id))
    .where(eq(branches.restaurantId, restaurantId));
  return result.map(r => r.tables);
}

export async function getTablesByBranch(branchId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { tables } = await import("../drizzle/schema");
  const result = await db.select().from(tables).where(eq(tables.branchId, branchId));
  return result;
}

export async function createTable(table: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { tables } = await import("../drizzle/schema");
  const [result] = await db.insert(tables).values(table);
  return { id: result.insertId };
}

export async function updateTable(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { tables } = await import("../drizzle/schema");
  await db.update(tables).set(data).where(eq(tables.id, id));
}

// ============================================
// USER MANAGEMENT (RESTAURANT EMPLOYEES)
// ============================================

export async function createRestaurantUser(user: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const bcrypt = await import("bcryptjs");
  const hashedPassword = await bcrypt.default.hash(user.password, 10);
  
  const userData = {
    ...user,
    passwordHash: hashedPassword,
  };
  delete userData.password;
  
  const [result] = await db.insert(users).values(userData);
  return { id: result.insertId };
}

export async function updateUser(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set(data).where(eq(users.id, id));
}

export async function resetUserPassword(userId: number, newPassword: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const bcrypt = await import("bcryptjs");
  const hashedPassword = await bcrypt.default.hash(newPassword, 10);
  
  await db.update(users).set({ passwordHash: hashedPassword }).where(eq(users.id, userId));
}
