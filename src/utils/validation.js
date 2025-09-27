const validator = require("validator");

const validateSignUpData = (req) => {
  const { firstName, lastName, emailId, password } = req.body;
  if (!firstName || !lastName) {
    throw new Error("Name is not valid!");
  } else if (!validator.isEmail(emailId)) {
    throw new Error("EmailId is not valid!");
  } else if (!validator.isStrongPassword(password)) {
    throw new Error("Password is not strong enough");
  }
};

const validateLoginData = (req) => {
  const { emailId, password } = req.body;
  if (!emailId || !password) {
    throw new Error("Email or password is not present");
  } else if (!validator.isEmail(emailId)) {
    throw new Error("EmailId is not valid!");
  }
};

const validateProfileEditData = (req) => {
  const allowedEditFields = [
    "firstName",
    "lastName",
    "age",
    "about",
    "skills",
    "gender",
    "photoUrl",
  ];

  const isEditAllows = Object.keys(req.body).every(field => allowedEditFields.includes(field));

  return isEditAllows;
};

module.exports = { validateSignUpData, validateLoginData, validateProfileEditData };
