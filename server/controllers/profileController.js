const Post = require("../models/Post.js");
const User = require("../models/User.js");

const { BAD_REQUESTError } = require("../errors/index.js");
const { StatusCodes } = require("http-status-codes");

const { saveImage } = require("../utils/saveImage");

const userProfile = async (req, res) => {
  const { id: userId } = req.params;

  const user = await User.findOne({ _id: userId });
  const post = await Post.find({ userid: userId })
    .populate("userid likesid", "profilePicture username location")
    .sort("-createdAt");

  res.status(StatusCodes.OK).json({ user, post});
};

const searchProfile = async (req, res) => {
  const users = await User.find({ 
    $and:[
      {
        companyId: { $eq: req.params.companyId},
      },
      {
        username: { $regex: req.query.username },
      }
  ]})
    .limit(10)
    .select("name username profilePicture");

  if (!users) {
    throw BAD_REQUESTError("no user found");
  }

  res.status(StatusCodes.OK).json({ users });
};

// Users may only update their own profile.
const updateProfile = async (req, res) => {
  const { name, username, location } = req.body;
  const { id: userId } = req.params;

  if (userId !== req.user.userId.toString()) {
    return res.status(StatusCodes.FORBIDDEN).json({ msg: "You can only update your own profile" });
  }

  const update = { name, username, location };
  if (req.files?.coverPage) {
    update.coverpage = await saveImage(req.files.coverPage, "uploads");
  }
  if (req.files?.profilePicture) {
    update.profilePicture = await saveImage(req.files.profilePicture, "uploads");
  }

  const users = await User.findOneAndUpdate({ _id: userId }, update, {
    new: true,
    runValidators: true,
  });
  res.status(StatusCodes.OK).json({ users });
};

module.exports = {
  userProfile,
  searchProfile,
  updateProfile,
};
