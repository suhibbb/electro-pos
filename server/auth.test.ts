import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";
import bcrypt from "bcryptjs";

// Mock context
function createMockContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
      cookies: {},
    } as any,
    res: {
      cookie: () => {},
      clearCookie: () => {},
    } as any,
  };
}

describe("Authentication Flow", () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = "testpass123";
  let restaurantId: number;

  it("should allow restaurant signup", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.restaurant.signup({
      restaurantName: "Test Restaurant",
      ownerName: "Test Owner",
      ownerEmail: testEmail,
      password: testPassword,
      phone: "+1234567890",
      country: "Jordan",
      city: "Amman",
    });

    expect(result.success).toBe(true);
    expect(result.message).toContain("Awaiting approval");

    // Verify restaurant was created
    const user = await db.getUserByEmail(testEmail);
    expect(user).toBeDefined();
    expect(user?.status).toBe("pending");
    expect(user?.role).toBe("owner");
    
    if (user?.restaurantId) {
      restaurantId = user.restaurantId;
    }
  });

  it("should not allow duplicate email registration", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.restaurant.signup({
        restaurantName: "Another Restaurant",
        ownerName: "Another Owner",
        ownerEmail: testEmail,
        password: "password123",
      })
    ).rejects.toThrow("Email already registered");
  });

  it("should check if email exists", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.checkEmail({ email: testEmail });
    
    expect(result.exists).toBe(true);
    expect(result.roles).toContain("owner");
  });

  it("should not allow login with pending status", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({
        email: testEmail,
        role: "owner",
        password: testPassword,
      })
    ).rejects.toThrow("pending approval");
  });

  it("should allow Super Admin login with correct credentials", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.login({
      email: "suhib.omar12001@gmail.com",
      role: "superadmin",
      password: "suhibZetawy.1",
    });

    expect(result.success).toBe(true);
    expect(result.user.role).toBe("superadmin");
  });

  it("should not allow Super Admin login with wrong password", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({
        email: "suhib.omar12001@gmail.com",
        role: "superadmin",
        password: "wrongpassword",
      })
    ).rejects.toThrow("Invalid password");
  });
});

describe("Super Admin Restaurant Management", () => {
  it("should get restaurant statistics", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.superadmin.getStats();
    
    expect(stats).toHaveProperty("totalRestaurants");
    expect(stats).toHaveProperty("pendingCount");
    expect(stats).toHaveProperty("activeCount");
    expect(stats).toHaveProperty("rejectedCount");
    expect(typeof stats.totalRestaurants).toBe("number");
  });

  it("should get pending restaurants", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const pending = await caller.superadmin.getPendingRestaurants();
    
    expect(Array.isArray(pending)).toBe(true);
    expect(pending.length).toBeGreaterThan(0);
  });

  it("should approve restaurant and activate owner", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    // Get a pending restaurant
    const pending = await caller.superadmin.getPendingRestaurants();
    const testRestaurant = pending[0];
    
    if (testRestaurant) {
      const result = await caller.superadmin.approveRestaurant({
        restaurantId: testRestaurant.id,
      });

      expect(result.success).toBe(true);

      // Verify restaurant is now active
      const restaurant = await db.getRestaurantById(testRestaurant.id);
      expect(restaurant?.status).toBe("active");

      // Verify owner is now active
      const users = await db.getUsersByRestaurant(testRestaurant.id);
      const owner = users.find(u => u.role === "owner");
      expect(owner?.status).toBe("active");
    }
  });
});
