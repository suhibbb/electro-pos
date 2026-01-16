import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createOwnerContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "owner-user",
      email: "owner@restaurant.com",
      name: "Restaurant Owner",
      loginMethod: "email",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Owner Router", () => {
  const ctx = createOwnerContext();
  const caller = appRouter.createCaller(ctx);

  describe("Restaurant Profile", () => {
    it("should get restaurant profile", async () => {
      const profile = await caller.owner.getRestaurantProfile();
      // Profile may be null if no restaurant exists
      expect(profile === null || typeof profile === "object").toBe(true);
    });

    it("should get dashboard stats", async () => {
      const stats = await caller.owner.getDashboardStats();
      expect(stats).toHaveProperty("totalSales");
      expect(stats).toHaveProperty("activeOrders");
      expect(stats).toHaveProperty("staffMembers");
      expect(stats).toHaveProperty("menuItems");
      expect(typeof stats.totalSales).toBe("number");
      expect(typeof stats.menuItems).toBe("number");
    });
  });

  describe("Menu Categories", () => {
    it("should get categories list", async () => {
      const categories = await caller.owner.getCategories();
      expect(Array.isArray(categories)).toBe(true);
    });

    it("should create a new category", async () => {
      const result = await caller.owner.createCategory({
        name: "Test Category",
        nameAr: "فئة تجريبية",
        description: "Test description",
        displayOrder: 1,
      });
      expect(result).toHaveProperty("id");
      expect(typeof result.id).toBe("number");
    });
  });

  describe("Menu Items", () => {
    it("should get menu items list", async () => {
      const items = await caller.owner.getMenuItems({});
      expect(Array.isArray(items)).toBe(true);
    });

    it("should get menu items by category", async () => {
      const items = await caller.owner.getMenuItems({ categoryId: 1 });
      expect(Array.isArray(items)).toBe(true);
    });
  });

  describe("Branches", () => {
    it("should get branches list", async () => {
      const branches = await caller.owner.getBranches();
      expect(Array.isArray(branches)).toBe(true);
    });

    it("should create a new branch", async () => {
      const result = await caller.owner.createBranch({
        name: "Test Branch",
        address: "123 Test Street",
        phone: "+962 7 1234 5678",
        workingHours: "9:00 AM - 10:00 PM",
      });
      expect(result).toHaveProperty("id");
      expect(typeof result.id).toBe("number");
    });
  });

  describe("Tables", () => {
    it("should get tables list", async () => {
      const tables = await caller.owner.getTables({});
      expect(Array.isArray(tables)).toBe(true);
    });
  });

  describe("Staff Management", () => {
    it("should get restaurant users", async () => {
      const users = await caller.owner.getRestaurantUsers();
      expect(Array.isArray(users)).toBe(true);
    });
  });
});
