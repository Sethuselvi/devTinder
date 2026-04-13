const express = require("express");
const authRouter = express.Router();
const { ValidateSignupData ,ValidateNewPassword} = require("../utils/validation");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
authRouter.use(express.json());
const { userAuth } = require("../middlewares/auth");

authRouter.post("/signup", async (req, res) => {
  // console.log(req.body)
  try {
    //Data validation at API level before saving to database
    ValidateSignupData(req);
    //Password hashing
    const { firstName, lastName, emailId, password, skills } = req.body;
    //Encrypt password
    const passwordHash = await bcrypt.hash(password, 10);
    console.log(passwordHash);
    //Creating new instance of user model
    const user = new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
      skills,
    });
    const savedUser = await user.save();
    const token = await savedUser.getJWT();
      res.cookie("token", token, {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
    res.json({message:"User Added successfully",data:savedUser});
  } catch (err) {
    res.status(400).send("Error:" + err.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    const user = await User.findOne({ emailId: emailId });
    if (!user) {
      throw new Error("Invalid credentials");
    }
    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      const token = await user.getJWT();
      res.cookie("token", token, {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      res.send(user);
    } else {
      throw new Error("Invalid credential");
    }
  } catch (err) {
    res.status(400).send("Error:" + err.message);
  }
});

//Homework - Forgot password API 
authRouter.patch("/profile/forgotPassword", userAuth, async (req, res) => {
  try {
    const user = req.user;
    const newpassword  = req.body.password;
    ValidateNewPassword(req);
      const newpasswordHash = await bcrypt.hash(newpassword, 10);
      console.log(newpasswordHash);
      user.password = newpasswordHash;
      await user.save();
      res.send("Password updated successfully");
  } catch (err) {
    res.status(400).send("Error:" + err.message);
  }
});

authRouter.post("/logout", (req, res) => {
  res.cookie("token", null, { expires: new Date(Date.now()) });
  res.send("Logout successful!!!");
});

module.exports = authRouter;
