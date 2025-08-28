import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";

const isLoggedin = async (req, res, next) => {
  try {
    const accesstoken = req.cookies.accesstoken;
    const refreshtoken = req.cookie.refreshtoken;
    console.log(accesstoken);
    console.log(refreshtoken);

    if (!accesstoken) {
      //check for refreshtoken
      if (!refreshtoken) {
        return res.status(401).json(new ApiError(401, "Unauthorized Access"));
      } else {
        const decodedRefreshtoken = jwt.verify(
          refreshtoken,
          process.env.Refreshtoken_SECRET
        );

        const user = await User.findOne({ _id: decodedRefreshtoken.id });
        if (!user) {
          return res.status(403).json(new ApiError(403, "Unautorized Access"));
        }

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

        res.cookie("accesstoken", Newaccesstoken, {
          httpOnly: true,
          maxAge: 5 * 60 * 1000, // 5 minutes
        });
        res.cookie("refreshtoken", Newrefreshtoken, { httpOnly: true });
        user.RefreshToken = Newrefreshtoken;
        await user.save();
        res.samrat = true;
        next();
      }
    } else {
      const decodeduser = jwt.verify(
        accesstoken,
        process.env.Accesstoken_SECRET
      );
      if (!decodeduser) {
        return res.status(401).json(new ApiError(401, "Unauthorized Access"));
      }
      res.samrat = true;
      next();
    }
  } catch (error) {
    return res.status(405).json(new ApiError(405, "Internal server Error"));
  }
};

export default isLoggedin;
