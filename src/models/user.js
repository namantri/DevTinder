const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      max: 20,
    },
    lastName: {
      type: String,
      max: 20,
    },
    emailId: {
      type: String,
      lowercase: true,
      trim: true,
      required: true,
      unique: true, //Whenever we are giving unique mongo automatically create the index for that unique = true and index = true both will work
      validate(value) {
        if (!validator.isEmail(value)) throw new Error("Email id is not valid");
      },
    },
    password: {
      type: String,
      required: true,
    },
    age: {
      type: String,
      min: 18,
    },
    gender: {
      type: String,
      validate(value) {
        // By default it work on post only hence we have to enable it on while patch
        if (!["male", "female", "others"].includes(value)) {
          throw new Error("Gender is not valid");
        }
      },
    },
    photoUrl: {
      type: String,
      default:
        "https://images.search.yahoo.com/search/images;_ylt=AwrjYkuBrslocnQEdJhXNyoA;_ylu=Y29sbwNncTEEcG9zAzEEdnRpZAMEc2VjA3Nj?type=E211US885G0&p=default+photo&fr=mcafee&th=474&tw=474&imgurl=https%3A%2F%2Fwallpapers.com%2Fimages%2Fhd%2Fblank-default-pfp-wue0zko1dfxs9z2c.jpg&rurl=https%3A%2F%2Far.inspiredpencil.com%2Fpictures-2023%2Fdefault-profile-photo&size=25KB&name=Default+Profile+Photo&oid=1&h=1280&w=1280&turl=https%3A%2F%2Ftse1.mm.bing.net%2Fth%2Fid%2FOIP.t8GsH1Q3v-NLfvTKIHIc3QHaHa%3Fpid%3DApi&tt=Default+Profile+Photo&sigr=fAP500b5Mbda&sigit=JFBeDbiFF4qA&sigi=fKiZkxDfHZ.L&sign=yHIlFT28iCfZ&sigt=yHIlFT28iCfZ",
      validate(value) {
        if (!validator.isURL(value)) throw new Error("Photo URL is not valid");
      },
    },
    about: {
      type: String,
      default: "This is my default about",
    },
    skills: {
      type: [String], // Array of strings
    },
  },
  {
    timestamps: true,
  }
);

 // never user Arrow funtion as this key word dont work there
userSchema.methods.getJWT = async function () {
  const user = this;
  const token = await jwt.sign({ _id: user._id }, "Naman@123", {
    expiresIn: "1h",
  });

  return token;
}

userSchema.methods.validatePassword = async function(password){
  const user = this;
  const isPasswordValid = await bcrypt.compare(password, user.password)
  return isPasswordValid;
}

const User = mongoose.model("User", userSchema);

module.exports = User;
