const jwt = require("jsonwebtoken");
const User = require("../models/user");

const userAuth = async (req, res, next) => {
  const { token } = req.cookies;

  try {
    if (!token) throw new Error("Invalid token");
    const decodedMessage = jwt.verify(token, "Naman@123");
    const { _id } = decodedMessage;
    const user = await User.findById(_id);
    if (!user) throw new Error("Invalid token");
    req.user = user;
    next();
  } catch (error) {
    res.status(400).send("Invalid token");
  }
};

module.exports = {
  userAuth,
};
