const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
  {
    fromUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // reference to the User Model
      required: true,
    },
    toUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      // enum defines the type of value which is accepted in mongo
      enum: {
        values: ["ignored", "interested", "accepted", "rejected"],
        message: `{VALUE} is incorrect status type`, // if we add something else in this enum then it will give this message
      },
      required: true,
    },
  },
  { timestamps: true }
);

// This is called compound indexing
// Hence whenever we are doing connectionRequest.find({ fromUserId: 90483qq5983406q409q94871, toUserId: 0q4987590847hrip4q3h0r81}) 
// It will be very fast and mongo will optimise it

// HEnce compound index means whenever we make a query with both the parameter combined then it will be very fast
connectionRequestSchema.index({ fromUserId: 1, toUserId: 1}); // means asc order and -1 means desc

connectionRequestSchema.pre("save", function(next){
    const connectionRequest = this;
    // CHECK if th fromUserID is same as toUserID
    if(connectionRequest.fromUserId.equals(connectionRequest.toUserId)){ // We are using .equals() because we can not directly compare to userIDs
        throw new Error("From and To user ID can not be same")
    }
    next(); // Since it is a middleware we have to call next
})

const ConnetionRequestModel = new mongoose.model("ConnectionRequest", connectionRequestSchema);

module.exports = ConnetionRequestModel;
