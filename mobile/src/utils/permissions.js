// Mirrors server/middleware/enforcePermissions.middleware.js's `can()` — a flag
// check against the signed-in admin, with super-admin always passing. Nothing in
// the mobile app gated UI by role/permission before this; new screens that expose
// destructive or publish-only actions should use this instead of re-deriving it.
export const can = (admin, flag) => admin?.role === "super-admin" || !!admin?.permissions?.[flag];

export const isSuperAdmin = (admin) => admin?.role === "super-admin";
