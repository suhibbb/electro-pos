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
