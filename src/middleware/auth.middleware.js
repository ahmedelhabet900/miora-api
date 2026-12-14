
import jwt from "jsonwebtoken";
import User from "../DB/models/user.model.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const { authorization } = req.headers;
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Token not found" });
    }

    const token = authorization.split(" ")[1];
    const { id } = jwt.verify(token, process.env.ACCESS_JWT_SECRET);

    const user = await User.findById(id).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found" });
    }

    if (user.isSuspended) {
      return res
        .status(403)
        .json({ success: false, message: "Account is suspended" });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
};