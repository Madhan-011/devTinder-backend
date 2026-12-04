const express = require("express");
const bcrypt = require("bcrypt");

const { validateSignUpData } = require("../utils/validation");
const User = require("../models/user");

const authRouter = express.Router();

const COOKIE_MAX_AGE = 8 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: COOKIE_MAX_AGE,
};

const clearCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

const getSafeUser = (user) => {
  const userData = user.toObject();
  delete userData.password;
  return userData;
};

// SIGNUP
authRouter.post("/signup", async (req, res) => {
  try {
    validateSignUpData(req);

    const { firstName, lastName, email, password } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      email,
      password: passwordHash,
    });

    const savedUser = await user.save();

    const token = await savedUser.getJWT();

    res.cookie("token", token, cookieOptions);

    res.status(201).json({
      message: "Created user successfully!",
      data: getSafeUser(savedUser),
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// LOGIN
authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await user.validatePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = await user.getJWT();

    res.cookie("token", token, cookieOptions);

    res.json(getSafeUser(user));
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// LOGOUT
authRouter.post("/logout", (req, res) => {
  res.clearCookie("token", clearCookieOptions);

  res.json({
    message: "Logout successful",
  });
});

module.exports = authRouter;
