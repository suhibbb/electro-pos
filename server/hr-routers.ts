import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { employees, attendance, leaveRequests, branches } from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, between } from "drizzle-orm";

const hrProcedure = publicProcedure.use(async ({ ctx, next }) => {
  return next({ ctx });
});

export const hrRouter = router({
  // ============================================
  // EMPLOYEE MANAGEMENT
  // ============================================
  
  getEmployees: hrProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    
    const restaurantId = 1; // TODO: Get from auth
    
    const emps = await db.select({
      id: employees.id,
      name: employees.name,
      email: employees.email,
      phone: employees.phone,
      position: employees.position,
      branchId: employees.branchId,
      hireDate: employees.hireDate,
      salary: employees.salary,
      hourlyRate: employees.hourlyRate,
      dailyHours: employees.dailyHours,
      isActive: employees.isActive,
      createdAt: employees.createdAt,
      branchName: branches.name,
    })
    .from(employees)
    .leftJoin(branches, eq(employees.branchId, branches.id))
    .where(eq(employees.restaurantId, restaurantId))
    .orderBy(employees.name);
    
    return emps;
  }),
  
  createEmployee: hrProcedure
    .input(z.object({
      name: z.string(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      position: z.string().optional(),
      branchId: z.number().optional(),
      hireDate: z.string().optional(),
      salary: z.number().optional(),
      hourlyRate: z.number().optional(),
      dailyHours: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const restaurantId = 1; // TODO: Get from auth
      
      const result = await db.insert(employees).values({
        restaurantId,
        name: input.name,
        email: input.email || null,
        phone: input.phone || null,
        position: input.position || null,
        branchId: input.branchId || null,
        hireDate: input.hireDate ? new Date(input.hireDate) : null,
        salary: input.salary?.toFixed(2) || null,
        hourlyRate: input.hourlyRate?.toFixed(2) || null,
        dailyHours: input.dailyHours?.toFixed(2) || "8.00",
      });
      
      return { id: Number(result[0].insertId), success: true };
    }),
  
  updateEmployee: hrProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      position: z.string().optional(),
      branchId: z.number().optional(),
      salary: z.number().optional(),
      hourlyRate: z.number().optional(),
      dailyHours: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { id, ...data } = input;
      const updateData: any = {};
      
      if (data.name !== undefined) updateData.name = data.name;
      if (data.email !== undefined) updateData.email = data.email;
      if (data.phone !== undefined) updateData.phone = data.phone;
      if (data.position !== undefined) updateData.position = data.position;
      if (data.branchId !== undefined) updateData.branchId = data.branchId;
      if (data.salary !== undefined) updateData.salary = data.salary.toFixed(2);
      if (data.hourlyRate !== undefined) updateData.hourlyRate = data.hourlyRate.toFixed(2);
      if (data.dailyHours !== undefined) updateData.dailyHours = data.dailyHours.toFixed(2);
      if (data.isActive !== undefined) updateData.isActive = data.isActive;
      
      await db.update(employees)
        .set(updateData)
        .where(eq(employees.id, id));
      
      return { success: true };
    }),
  
  // ============================================
  // ATTENDANCE MANAGEMENT
  // ============================================
  
  getAttendance: hrProcedure
    .input(z.object({
      employeeId: z.number().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const restaurantId = 1; // TODO: Get from auth
      
      let query = db.select({
        id: attendance.id,
        employeeId: attendance.employeeId,
        date: attendance.date,
        checkIn: attendance.checkIn,
        checkOut: attendance.checkOut,
        status: attendance.status,
        notes: attendance.notes,
        employeeName: employees.name,
      })
      .from(attendance)
      .leftJoin(employees, eq(attendance.employeeId, employees.id))
      .where(eq(attendance.restaurantId, restaurantId))
      .orderBy(desc(attendance.date));
      
      return await query;
    }),
  
  recordAttendance: hrProcedure
    .input(z.object({
      employeeId: z.number(),
      date: z.string(),
      checkIn: z.string().optional(),
      checkOut: z.string().optional(),
      status: z.enum(["present", "absent", "late", "leave"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const restaurantId = 1; // TODO: Get from auth
      
      const result = await db.insert(attendance).values({
        restaurantId,
        employeeId: input.employeeId,
        date: new Date(input.date),
        checkIn: input.checkIn ? new Date(input.checkIn) : null,
        checkOut: input.checkOut ? new Date(input.checkOut) : null,
        status: input.status,
        notes: input.notes || null,
      });
      
      return { id: Number(result[0].insertId), success: true };
    }),
  
  // ============================================
  // LEAVE REQUESTS
  // ============================================
  
  getLeaveRequests: hrProcedure
    .input(z.object({ status: z.enum(["pending", "approved", "rejected"]).optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const restaurantId = 1; // TODO: Get from auth
      
      const requests = await db.select({
        id: leaveRequests.id,
        employeeId: leaveRequests.employeeId,
        startDate: leaveRequests.startDate,
        endDate: leaveRequests.endDate,
        reason: leaveRequests.reason,
        status: leaveRequests.status,
        createdAt: leaveRequests.createdAt,
        employeeName: employees.name,
      })
      .from(leaveRequests)
      .leftJoin(employees, eq(leaveRequests.employeeId, employees.id))
      .where(eq(leaveRequests.restaurantId, restaurantId))
      .orderBy(desc(leaveRequests.createdAt));
      
      if (input.status) {
        return requests.filter(r => r.status === input.status);
      }
      
      return requests;
    }),
  
  createLeaveRequest: hrProcedure
    .input(z.object({
      employeeId: z.number(),
      startDate: z.string(),
      endDate: z.string(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const restaurantId = 1; // TODO: Get from auth
      
      const result = await db.insert(leaveRequests).values({
        restaurantId,
        employeeId: input.employeeId,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        reason: input.reason || null,
        status: "pending",
      });
      
      return { id: Number(result[0].insertId), success: true };
    }),
  
  updateLeaveRequest: hrProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["approved", "rejected"]),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const reviewerId = ctx.user?.id || 1;
      
      await db.update(leaveRequests)
        .set({
          status: input.status,
          reviewedBy: reviewerId,
          reviewedAt: new Date(),
        })
        .where(eq(leaveRequests.id, input.id));
      
      return { success: true };
    }),
  
  // ============================================
  // PAYROLL CALCULATIONS
  // ============================================
  
  calculatePayroll: hrProcedure
    .input(z.object({
      month: z.number().min(1).max(12),
      year: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const restaurantId = 1; // TODO: Get from auth
      
      // Get all active employees
      const emps = await db.select()
        .from(employees)
        .where(and(
          eq(employees.restaurantId, restaurantId),
          eq(employees.isActive, true)
        ));
      
      // Calculate start and end of month
      const startDate = new Date(input.year, input.month - 1, 1);
      const endDate = new Date(input.year, input.month, 0);
      
      // Get attendance for the month
      const monthAttendance = await db.select()
        .from(attendance)
        .where(and(
          eq(attendance.restaurantId, restaurantId),
          gte(attendance.date, startDate),
          lte(attendance.date, endDate)
        ));
      
      // Calculate payroll for each employee
      const payroll = emps.map(emp => {
        const empAttendance = monthAttendance.filter(a => a.employeeId === emp.id);
        const presentDays = empAttendance.filter(a => a.status === "present" || a.status === "late").length;
        const absentDays = empAttendance.filter(a => a.status === "absent").length;
        const leaveDays = empAttendance.filter(a => a.status === "leave").length;
        
        // Calculate total hours worked
        let totalHours = 0;
        empAttendance.forEach(a => {
          if (a.checkIn && a.checkOut) {
            const hours = (new Date(a.checkOut).getTime() - new Date(a.checkIn).getTime()) / (1000 * 60 * 60);
            totalHours += hours;
          } else if (a.status === "present" || a.status === "late") {
            totalHours += parseFloat(emp.dailyHours || "8");
          }
        });
        
        // Calculate salary
        let calculatedSalary = 0;
        if (emp.hourlyRate) {
          calculatedSalary = totalHours * parseFloat(emp.hourlyRate);
        } else if (emp.salary) {
          // Monthly salary - deduct for absent days
          const workingDays = endDate.getDate(); // Approximate
          const dailyRate = parseFloat(emp.salary) / workingDays;
          calculatedSalary = parseFloat(emp.salary) - (absentDays * dailyRate);
        }
        
        return {
          employeeId: emp.id,
          employeeName: emp.name,
          position: emp.position,
          baseSalary: emp.salary ? parseFloat(emp.salary) : null,
          hourlyRate: emp.hourlyRate ? parseFloat(emp.hourlyRate) : null,
          dailyHours: emp.dailyHours ? parseFloat(emp.dailyHours) : 8,
          presentDays,
          absentDays,
          leaveDays,
          totalHours: Math.round(totalHours * 100) / 100,
          calculatedSalary: Math.round(calculatedSalary * 100) / 100,
        };
      });
      
      return payroll;
    }),
  
  // ============================================
  // DASHBOARD STATS
  // ============================================
  
  getDashboardStats: hrProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { totalEmployees: 0, activeToday: 0, pendingLeaves: 0, totalPayroll: 0 };
    
    const restaurantId = 1; // TODO: Get from auth
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const emps = await db.select()
      .from(employees)
      .where(and(
        eq(employees.restaurantId, restaurantId),
        eq(employees.isActive, true)
      ));
    
    const todayAttendance = await db.select()
      .from(attendance)
      .where(and(
        eq(attendance.restaurantId, restaurantId),
        gte(attendance.date, today)
      ));
    
    const pendingLeaves = await db.select()
      .from(leaveRequests)
      .where(and(
        eq(leaveRequests.restaurantId, restaurantId),
        eq(leaveRequests.status, "pending")
      ));
    
    const totalPayroll = emps.reduce((sum, emp) => sum + parseFloat(emp.salary || "0"), 0);
    
    return {
      totalEmployees: emps.length,
      activeToday: todayAttendance.filter(a => a.status === "present").length,
      pendingLeaves: pendingLeaves.length,
      totalPayroll,
    };
  }),
  
  getBranches: hrProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    
    const restaurantId = 1; // TODO: Get from auth
    
    return await db.select()
      .from(branches)
      .where(eq(branches.restaurantId, restaurantId));
  }),
});
