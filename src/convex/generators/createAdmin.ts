import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

export const createAdmin = internalMutation({
  args: {},
  returns: v.object({
    success: v.boolean(),
    message: v.string(),
    adminId: v.optional(v.id("users")),
  }),
  handler: async (ctx) => {
    // Check if admin already exists
    const existingAdmin = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("role"), "admin"))
      .first();

    if (existingAdmin) {
      return {
        success: true,
        message: "Admin user already exists",
        adminId: existingAdmin._id,
      };
    }

    // Get the first user and make them admin
    const firstUser = await ctx.db.query("users").first();
    
    if (!firstUser) {
      return {
        success: false,
        message: "No users found to promote to admin",
      };
    }

    // Update user to admin role
    await ctx.db.patch(firstUser._id, {
      role: "admin",
    });

    return {
      success: true,
      message: `User ${firstUser.name || firstUser.email} promoted to admin`,
      adminId: firstUser._id,
    };
  },
});