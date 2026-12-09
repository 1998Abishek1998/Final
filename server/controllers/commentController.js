const Post = require( "../models/Post.js");
const Comments = require( "../models/Comment.js");
const { StatusCodes } = require( "http-status-codes");

const createComment = async (req, res) => {
  const { postId, content } = req.body;

  const post = await Post.findById(postId);
  if (!post) return res.status(400).json({ msg: "This post does not exist." });

  const newComment = new Comments({
    commentedBy: req.user.userId,
    content,
    postId,
  });

  await Post.findOneAndUpdate(
    { _id: postId },
    {
      $push: { commentsid: newComment._id },
    },
    { new: true }
  );

  await newComment.save();

  res.status(StatusCodes.OK).json({ newComment });
};

// Comment author or the owner of the post may delete a comment.
const deleteComment = async (req, res) => {
  const cmt = await Comments.findOne({ _id: req.params.id });
  if (!cmt) {
    return res.status(StatusCodes.NOT_FOUND).json({ msg: "comment not found" });
  }

  const post = await Post.findById(cmt.postId).select("userid");
  const userId = req.user.userId.toString();
  const isAuthor = cmt.commentedBy.toString() === userId;
  const isPostOwner = post && post.userid.toString() === userId;
  if (!isAuthor && !isPostOwner) {
    return res.status(StatusCodes.FORBIDDEN).json({ msg: "Not authorized to delete this comment" });
  }

  await Post.findOneAndUpdate({ _id: cmt.postId }, { $pull: { commentsid: cmt._id } });
  await Comments.findOneAndDelete({ _id: cmt._id });
  res.status(StatusCodes.OK).json({ msg: "Deleted Comment!" });
};

const getComments = async (req, res) => {
  const comment = await Comments.find({ postId: req.params.id })
    .populate("commentedBy", "profilePicture username")
    .sort("-createdAt");

  res.status(StatusCodes.OK).json({ comment });
};
module.exports = { createComment, deleteComment, getComments };
