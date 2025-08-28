import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
const register = async (req, res) => {
  try {
    const { email, password, username } = req.body;
    //check for empty fields
    if (!email && !password) {
      throw new ApiError(400, "all fields required");
    }
    //check for empty fields after trim
    if (email.trim() == "" || password.trim() == "") {
      throw new ApiError(400, "fields required");
    }
    // check does the user already exist in DB
    const isUserExists = await User.findOne({ email });

    if (isUserExists) {
      throw new ApiError(400, "User Already Exists");
    }
    //user creation in DB
    const user = await User.create({
      email: email,
      password: password,
      username: username,
    });

    if (!user) {
      throw new ApiError(400, "Something went wrong");
    }
    //creating the instance of ApiResponse
    const response = new ApiResponse(200, user, "user created successfully");
    //returning the response
    return res.status(response.statusCode).json(response);
  } catch (error) {
    throw new ApiError(401, "problem hogaya", [], error.stack);
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password || email.trim() === "" || password.trim() === "") {
      return res.status(400).json(new ApiError(400, "All fields are required"));
    }

    const isUserExists = await User.findOne({ email });
    if (!isUserExists) {
      return res.status(400).json(new ApiError(400, "Please register first"));
    }

    const isMatched = await bcrypt.compare(password, isUserExists.password);
    if (!isMatched) {
      return res
        .status(401)
        .json(new ApiError(401, "Check email and password"));
    }

    const accesstoken = jwt.sign(
      { id: isUserExists._id },
      process.env.Accesstoken_SECRET,
      { expiresIn: "5m" }
    );

    const refreshtoken = jwt.sign(
      { id: isUserExists._id },
      process.env.Refreshtoken_SECRET,
      { expiresIn: "24h" }
    );

    res.cookie("accesstoken", accesstoken, {
      httpOnly: true,
      maxAge: 5 * 60 * 1000, // 5 minutes
    });
    res.cookie("refreshtoken", refreshtoken, { httpOnly: true });
    isUserExists.RefreshToken = refreshtoken;
    await isUserExists.save();

    return res
      .status(200)
      .json(
        new ApiResponse(200, "Login successful", { accesstoken, refreshtoken })
      );
  } catch (error) {
    console.error(error);
    return res.status(500).json(new ApiError(500, "Internal server error"));
  }
};

const profile = async (req, res) => {
  console.log("samrat:-", req.samrat);

  return res
    .status(200)
    .json(new ApiResponse(200, "Reached at profile Controller"));
};
export { login, register, profile };
