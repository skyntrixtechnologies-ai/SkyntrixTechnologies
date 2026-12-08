import ApiError from "../utils/ApiError.js";

const FLAG_BY_METHOD = { POST: "create", PUT: "update", PATCH: "update", DELETE: "delete" };

const can = (admin, flag) => admin?.role === "super-admin" || !!admin?.permissions?.[flag];

// Every write needs the matching permission flag. Mount after `protect`.
export const enforcePermissions = (req, res, next) => {
  const flag = FLAG_BY_METHOD[req.method];
  if (!flag || can(req.admin, flag)) return next();
  return next(ApiError.forbidden(`Missing '${flag}' permission.`));
};

// Without the publish permission, new content is saved as a draft and the status
// of existing content cannot be changed to published. Mount after the body parser.
export const limitPublishing = (req, res, next) => {
  // An unselected status means "keep the current or default one", never an enum error.
  if (req.body && req.body.status === "") delete req.body.status;
  if (can(req.admin, "publish") || !req.body) return next();
  if (req.method === "POST") req.body.status = "draft";
  else if (req.body.status === "published") delete req.body.status;
  return next();
};
