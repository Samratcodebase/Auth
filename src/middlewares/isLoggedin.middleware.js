import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";

const isLoggedin = async (req, res, next) => {
  try {
    const accesstoken = req.cookies.accesstoken;
    const refreshtoken = req.cookies.refreshtoken;

    if (!accesstoken) {
      // No access token → check for refresh token
      if (!refreshtoken) {
        return res.status(401).json(new ApiError(401, "Unauthorized Access"));
      }

      // Verify refresh token
      const decodedRefreshtoken = jwt.verify(
        refreshtoken,
        process.env.Refreshtoken_SECRET
      );

      const user = await User.findById(decodedRefreshtoken.id);
      if (!user) {
        return res.status(401).json(new ApiError(401, "Unauthorized Access"));
      }

      // Issue new tokens
      const Newaccesstoken = jwt.sign(
        { id: user._id },
        process.env.Accesstoken_SECRET,
        { expiresIn: "5m" }
      );

      const Newrefreshtoken = jwt.sign(
        { id: user._id },
        process.env.Refreshtoken_SECRET,
        { expiresIn: "24h" }
      );

      // Set cookies
      res.cookie("accesstoken", Newaccesstoken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 5 * 60 * 1000,
      });
      res.cookie("refreshtoken", Newrefreshtoken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 24 * 60 * 60 * 1000,
      });

      // Save new refresh token in DB
      user.RefreshToken = Newrefreshtoken;
      await user.save();

      req.user = user; // attach user to request
      return next();
    }

    // Verify access token if it exists
    const decodeduser = jwt.verify(
      accesstoken,
      process.env.Accesstoken_SECRET
    );
    if (!decodeduser) {
      return res.status(401).json(new ApiError(401, "Unauthorized Access"));
    }

    req.user = await User.findById(decodeduser.id); // attach user
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json(new ApiError(500, "Internal server error"));
  }
};

export default isLoggedin;
