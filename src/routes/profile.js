const express = require("express");
const profileRouter = express.Router();
const validator = require('validator');
const bcrypt = require('bcrypt');

const { userAuth } = require("../middlewares/auth.js");
const { validateProfileEditData } = require("../utils/validation.js");

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    res.send(req.user);
  } catch (error) {
    res.status(400).send("Error in getting user profile");
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateProfileEditData(req))
      throw new Error("Trying to edit invalid field");

    const loggedInUser = req.user;
    Object.keys(req.body).forEach((key) => (loggedInUser[key] = req.body[key]));

    await loggedInUser.save();

    res.json({
      message: `${loggedInUser.firstName} profile updated successfully`,
      data: loggedInUser,
    });
  } catch (error) {
    res.status(400).send("Error " + error.message);
  }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
  try {
    const { newPassword, prevPassord } = req.body;

    if(newPassword===prevPassord) throw new Error("Current and Prev password cannot be same");

    if (!validator.isStrongPassword(newPassword)) {
      throw new Error("Password is not strong enough");
    }

    const loggedInUser = req.user;
    const isPasswordValid = await loggedInUser.validatePassword(
        prevPassord
    );

    if (isPasswordValid) {
      const passwordHash = await bcrypt.hash(newPassword, 10);

      loggedInUser.password = passwordHash;
    } else throw new Error("Prev Password is not valid");

    await loggedInUser.save();

    res.json({
      message: `${loggedInUser.firstName} password updated successfully`,
      data: loggedInUser,
    });
  } catch (error) {
    res.status(400).send("Error " + error.message);
  }
});

module.exports = profileRouter;
