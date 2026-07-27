const authorize = (roles) => {
  return (req, res, next) => {
    const userRole = req.user?.role?.toString().trim();

    if (!userRole || !roles.map(r => r.toString().trim()).includes(userRole)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    next();
  };
};

export default authorize;