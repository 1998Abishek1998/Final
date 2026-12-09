const Post = require("../models/Post.js");
const User = require("../models/User");

const { BAD_REQUESTError, NotFoundError } = require("../errors/index.js");
const { StatusCodes } = require("http-status-codes");
const checkPermissions = require("../utils/checkPermissions.js");
var natural = require('natural');

var tokenizer = new natural.WordTokenizer();
const { saveImage, asArray } = require("../utils/saveImage");
const CompanyRegistered = require("../models/CompanyRegistered.js");

const negativeWords = [
  'muji',
  'machikni',
  'randi',
  'shit',
  'bullshit',
  'fuck',
  'fucking',
  'fucker',
  'fuckers',
  'geda',
  'lado',
  'puti',
  'khatey',
  'jathi',
  'jatho',
  'sale',
  'rando'
]

const containsFoulLanguage = (text) => {
  const words = tokenizer.tokenize((text || "").toLowerCase());
  return negativeWords.some((word) => words.includes(word));
};

const postUpload = async (req, res, next) => {
  const { location, description, companyId } = req.body;
  const userId = req.user.userId;

  if (!description) {
    return res.status(400).json({
      status: '400',
      data: null,
      message: 'Description must not be empty'
    });
  }
  if (containsFoulLanguage(description) || containsFoulLanguage(location)) {
    return res.status(400).json({
      status: 'failed',
      message: 'use of foul language. be careful '
    });
  }

  // Users may only post into a company they belong to.
  const user = await User.findById(userId).select("companyId");
  if (!companyId || !user || !user.companyId.some((id) => id.toString() === companyId)) {
    return res.status(400).json({
      status: 'failed',
      message: 'company not found'
    });
  }

  const imagelst = [];
  for (const image of asArray(req.files?.images)) {
    imagelst.push(await saveImage(image, "posts"));
  }

  const post = await Post.create({
    images: imagelst,
    location: location,
    description,
    userid: userId,
    companyId: companyId
  });
  res.status(StatusCodes.CREATED).json({ post });
};

const getPosts = async (req, res) => {
  
  try {
    const following = await User.findOne({ _id: req.user.userId });
    const posts = await Post.find({
      companyId: following.companyId
    })
      .populate("userid likesid", "profilePicture username location")
      .sort("-createdAt");

    res.status(StatusCodes.OK).json({ posts });
  } catch (error) {
    console.log(error);
  }
};

const likePosts = async (req, res) => {
  const post = await Post.find({
    _id: req.params.id,
    likesid: req.user.userId,
  });

  if (post.length === 0) {
    const like = await Post.findOneAndUpdate(
      { _id: req.params.id },
      {
        $push: { likesid: req.user.userId },
      },
      { new: true }
    );
    res.status(StatusCodes.OK).json({ like });
  }
  res.status(StatusCodes.OK).json({ post });
};

const unlikePost = async (req, res) => {
  const like = await Post.findOneAndUpdate(
    { _id: req.params.id },
    {
      $pull: { likesid: req.user.userId },
    },
    { new: true }
  );

  res.status(StatusCodes.OK).json({ like });

  if (!like) {
    throw new BAD_REQUESTError('this post does"not exist');
  }
};

const UpdatePost = async (req, res) => {
  const { id: postId } = req.params;
  const { description, location, networkpath } = req.body;

  const post = await Post.findOne({ _id: postId });
  if (!post) {
    throw new NotFoundError(`No post with id ${postId}`);
  }

  checkPermissions(req.user, post.userid);

  if (containsFoulLanguage(description) || containsFoulLanguage(location)) {
    throw new BAD_REQUESTError("use of foul language. be careful ");
  }

  // networkpath = images the user kept. Only accept paths already on this post,
  // so a client cannot point the post at arbitrary URLs.
  const kept = asArray(networkpath).filter((p) => post.images.includes(p));
  const uploaded = [];
  for (const file of asArray(req.files?.filePath)) {
    uploaded.push(await saveImage(file, "posts"));
  }

  post.location = location;
  post.description = description;
  post.images = [...uploaded, ...kept];

  await post.save();

  res.status(StatusCodes.OK).json({ post });
};

const postDetail = async (req, res) => {
  const { id: postId } = req.params;
  const post = await Post.findById({ _id: postId })
    .populate("userid likesid", "profilePicture username location")
    .sort("-createdAt");

  if (!post) {
    throw new BAD_REQUESTError("no such post");
  }

  res.status(StatusCodes.OK).json({ post });
};

const deletePost = async (req, res) => {
  const { id: postId } = req.params;

  const post = await Post.findOne({ _id: postId });

  if (!post) {
    throw new NotFoundError(`No post with id : ${postId}`);
  }
  checkPermissions(req.user, post.userid);

  await post.remove();
  res.status(StatusCodes.OK).json({ msg: "Success! Job removed" });
};

module.exports = {
  postUpload,
  getPosts,
  likePosts,
  unlikePost,
  UpdatePost,
  postDetail,
  deletePost,
};
