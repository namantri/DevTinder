const express = require("express");
const requestRouter = express.Router();

const { userAuth } = require("../middlewares/auth");
const ConnetionRequest = require("../models/connectionRequest");
const User = require("../models/user");

requestRouter.post(
  "/request/send/:status/:toUserId",
  userAuth,
  async (req, res) => {
    try {
      const fromUserId = req.user._id;
      const toUserId = req.params.toUserId;
      const status = req.params.status;

      const allowedStatus = ["ignored", "interested"];

      //   if(fromUserId===toUserId) throw new Error("From and to userId cannot be same"); //This is a one method

      if (!allowedStatus.includes(status))
        throw new Error("Invalid status type");

      const toUser = await User.findById(toUserId);
      if (!toUser) throw new Error("User not found");

      // Check if there is an existing connectionRequest
      const existingConnectedRequest = await ConnetionRequest.findOne({
        $or: [
          { fromUserId, toUserId },
          { fromUserId: toUserId, toUserId: fromUserId },
        ],
      });
      if (existingConnectedRequest)
        throw new Error("Connection request already exist");

      const connetionRequest = new ConnetionRequest({
        fromUserId,
        toUserId,
        status,
      });

      const data = await connetionRequest.save();

      res.json({
        message: `${req.user.firstName} is ${status} to ${toUser.firstName}`,
        data,
      });
    } catch (error) {
      res.status(400).send({
        message: "Error " + error.message,
      });
    }
  }
);

requestRouter.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      //Validate Status

      // Only toUserID = loggedInUserID can accept the request
      // status = interested
      // requestID should be valid
      const { status, requestId } = req.params;
      const loggedInUser = req.user;

      const allowedStatus = ["accepted", "rejected"];

      if (!allowedStatus.includes(status)) {
        throw new Error("Status is not allowed");
      }

      const connectionRequest = await ConnetionRequest.findOne({
        fromUserId: requestId,
        // _id: requestId,
        toUserId: loggedInUser._id,
        status: "interested",
      });
      if (!connectionRequest) {
        throw new Error("Connection request is not valid");
      }
      connectionRequest.status = status;

      const data = await connectionRequest.save();

      res.json({ message: "Connection Request" + status + data });
    } catch (error) {
      res.status(400).send({
        message: "Error " + error.message,
      });
    }
  }
);

module.exports = requestRouter;
