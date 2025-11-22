export const checkAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/auth/login");
};

export const checkNotAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return res.redirect("/dashboard");
  next();
};
