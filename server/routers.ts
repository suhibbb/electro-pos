import { z } from "zod";
import bcrypt from "bcryptjs";
import { TRPCError } from "@trpc/server";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { generateToken, setAuthCookie, clearAuthCookie, verifyToken } from "./auth";
import { superadminRouter } from "./superadmin-routers";
import { ownerRouter } from "./owner-routers";
import { cashierRouter } from "./cashier-routers";
import { kitchenRouter } from "./kitchen-routers";
import { hrRouter } from "./hr-routers";

// Super Admin hard-coded credentials
const SUPER_ADMIN_EMAIL = "suhib.omar12001@gmail.com";
const SUPER_ADMIN_PASSWORD = "suhibZetawy.1";

export const appRouter = router({
  system: systemRouter,
  superadmin: superadminRouter,
  owner: ownerRouter,
  cashier: cashierRouter,
  kitchen: kitchenRouter,
  hr: hrRouter,
  
  // ============================================
  // AUTHENTICATION FLOW
  // ============================================
  auth: router({
    // Step 1: Check if email exists and return available roles
    checkEmail: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        const { email } = input;
        
        // Check if Super Admin
        if (email === SUPER_ADMIN_EMAIL) {
          return {
            exists: true,
            roles: ["superadmin"],
          };
        }
        
        // Check regular users
        const user = await db.getUserByEmail(email);
        
        if (!user) {
          return {
            exists: false,
            roles: [],
          };
        }
        
        // Return user's role
        return {
          exists: true,
          roles: [user.role],
        };
      }),
    
    // Step 2: Login with email, role, and password
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        role: z.enum(["superadmin", "owner", "cashier", "kitchen", "hr"]),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { email, role, password } = input;
        
        // Super Admin login
        if (email === SUPER_ADMIN_EMAIL && role === "superadmin") {
          if (password !== SUPER_ADMIN_PASSWORD) {
            throw new TRPCError({
              code: "UNAUTHORIZED",
              message: "Invalid password",
            });
          }
          
          // Create or get Super Admin user
          let superAdmin = await db.getUserByEmail(SUPER_ADMIN_EMAIL);
          if (!superAdmin) {
            const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 10);
            await db.createUser({
              email: SUPER_ADMIN_EMAIL,
              passwordHash: hashedPassword,
              name: "Super Admin",
              role: "superadmin",
              status: "active",
              restaurantId: null,
            });
            superAdmin = await db.getUserByEmail(SUPER_ADMIN_EMAIL);
          }
          
          if (!superAdmin) {
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to create Super Admin",
            });
          }
          
          // Update last sign in
          await db.updateUserLastSignIn(superAdmin.id);
          
          // Set auth cookie
          const token = generateToken(superAdmin);
          setAuthCookie(ctx.res, token);
          
          return {
            success: true,
            user: superAdmin,
          };
        }
        
        // Regular user login
        const user = await db.getUserByEmail(email);
        
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid credentials",
          });
        }
        
        // Check role matches
        if (user.role !== role) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid role for this account",
          });
        }
        
        // Check password
        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid password",
          });
        }
        
        // Check if account is pending
        if (user.status === "pending") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Your restaurant account is pending approval.",
          });
        }
        
        // Check if account is inactive
        if (user.status === "inactive") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Your account has been deactivated.",
          });
        }
        
        // Check if restaurant is active (for non-superadmin)
        if (user.restaurantId) {
          const restaurant = await db.getRestaurantById(user.restaurantId);
          if (!restaurant || restaurant.status !== "active") {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "Your restaurant is not active.",
            });
          }
        }
        
        // Update last sign in
        await db.updateUserLastSignIn(user.id);
        
        // Set auth cookie
        const token = generateToken(user);
        setAuthCookie(ctx.res, token);
        
        return {
          success: true,
          user,
        };
      }),
    
    // Get current user
    me: publicProcedure.query(async ({ ctx }) => {
      // Get token from cookie
      const token = ctx.req.cookies?.["electro_pos_session"];
      if (!token) return null;
      
      try {
        const payload = verifyToken(token);
        if (!payload) return null;
        
        const user = await db.getUserById(payload.userId);
        return user || null;
      } catch {
        return null;
      }
    }),
    
    // Logout
    logout: publicProcedure.mutation(({ ctx }) => {
      clearAuthCookie(ctx.res);
      return { success: true };
    }),
  }),
  
  // ============================================
  // RESTAURANT SIGNUP
  // ============================================
  restaurant: router({
    signup: publicProcedure
      .input(z.object({
        restaurantName: z.string().min(1),
        ownerName: z.string().min(1),
        ownerEmail: z.string().email(),
        password: z.string().min(6),
        phone: z.string().optional(),
        country: z.string().optional(),
        city: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Check if email already exists
        const existingUser = await db.getUserByEmail(input.ownerEmail);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Email already registered",
          });
        }
        
        // Create restaurant with pending status
        const restaurantResult = await db.createRestaurant({
          name: input.restaurantName,
          status: "pending",
          phone: input.phone,
          country: input.country,
          city: input.city,
        });
        
        const restaurantId = Number(restaurantResult.insertId);
        
        // Hash password
        const hashedPassword = await bcrypt.hash(input.password, 10);
        
        // Create owner user with pending status
        await db.createUser({
          restaurantId,
          email: input.ownerEmail,
          passwordHash: hashedPassword,
          name: input.ownerName,
          role: "owner",
          status: "pending",
        });
        
        return {
          success: true,
          message: "Restaurant registration submitted. Awaiting approval.",
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
