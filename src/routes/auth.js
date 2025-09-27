const express = require("express");
const authRouter = express.Router();

const bcrypt = require("bcrypt");
const User = require("../models/user.js");
const {
  validateSignUpData,
  validateLoginData,
} = require("../utils/validation.js");

authRouter.post("/signup", async (req, res) => {
  const { firstName, lastName, emailId, password } = req.body;

  try {
    validateSignUpData(req);

    //Encrypting the password
    const passwordHash = await bcrypt.hash(password, 10);

    //Creating a new instance of a user model
    const user = new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
    });
    await user.save();
    res.send("User added successfully");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

authRouter.post("/login", async (req, res) => {
  const { emailId, password } = req.body;

  try {
    validateLoginData(req);

    const user = await User.findOne({ emailId });
    if (!user) throw new Error("Email or password is incorrect");
    //Encrypting the password
    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      // Create a JWT token
      const token = await user.getJWT();

      res.cookie("token", token, {
        expires: new Date(Date.now() + 8 * 3600000),
      });
      res.send("Login Successfully");
    } else throw new Error("Email or password is incorrect");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

authRouter.post("/logout", (req, res) => {
    // In company we might have to cleanup data like localStorage, session etc
  res
    .cookie("token", null, { expires: new Date(Date.now()) })
    .send("Logged out successfully");
});

module.exports = authRouter;
