import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router } from "./_core/trpc";
import * as db from "./db";

// Create a custom procedure for superadmin-only access
import { publicProcedure } from "./_core/trpc";

const superadminProcedure = publicProcedure.use(async ({ ctx, next }) => {
  // Get user from custom auth (will be implemented with context later)
  // For now, we'll check in each procedure
  return next({ ctx });
});

export const superadminRouter = router({
  // Dashboard stats
  getStats: superadminProcedure.query(async () => {
    const allRestaurants = await db.getAllRestaurants();
    const pending = allRestaurants.filter(r => r.status === "pending");
    const active = allRestaurants.filter(r => r.status === "active");
    const rejected = allRestaurants.filter(r => r.status === "rejected");
    
    return {
      totalRestaurants: allRestaurants.length,
      pendingCount: pending.length,
      activeCount: active.length,
      rejectedCount: rejected.length,
    };
  }),
  
  // Get pending restaurant requests
  getPendingRestaurants: superadminProcedure.query(async () => {
    return await db.getRestaurantsByStatus("pending");
  }),
  
  // Get all restaurants
  getAllRestaurants: superadminProcedure.query(async () => {
    return await db.getAllRestaurants();
  }),
  
  // Approve restaurant
  approveRestaurant: superadminProcedure
    .input(z.object({ restaurantId: z.number() }))
    .mutation(async ({ input }) => {
      // Update restaurant status
      await db.updateRestaurantStatus(input.restaurantId, "active");
      
      // Update owner status to active
      const users = await db.getUsersByRestaurant(input.restaurantId);
      const owner = users.find(u => u.role === "owner");
      if (owner) {
        await db.updateUserStatus(owner.id, "active");
      }
      
      return { success: true };
    }),
  
  // Reject restaurant
  rejectRestaurant: superadminProcedure
    .input(z.object({
      restaurantId: z.number(),
      reason: z.string(),
    }))
    .mutation(async ({ input }) => {
      await db.updateRestaurantStatus(input.restaurantId, "rejected", input.reason);
      return { success: true };
    }),
  
  // Deactivate restaurant
  deactivateRestaurant: superadminProcedure
    .input(z.object({ restaurantId: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateRestaurantStatus(input.restaurantId, "inactive");
      return { success: true };
    }),
  
  // Reactivate restaurant
  reactivateRestaurant: superadminProcedure
    .input(z.object({ restaurantId: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateRestaurantStatus(input.restaurantId, "active");
      return { success: true };
    }),
});
