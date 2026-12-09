const { StatusCodes } = require("http-status-codes");
const User = require("../models/User");
const { saveImage } = require("../utils/saveImage");
const { BAD_REQUESTError, UnAuthenticatedError } = require("../errors/index.js");
const CompanyRegistered = require("../models/CompanyRegistered");

const OWNER = 2;

// Registers the owner of an approved company (link from the approval email).
// The role is always set here: anything the client sends is ignored (and stripped by Joi).
const register = async (req, res) => {
  const { name, location, email, password, username, companyId } = req.body;

  const userAlreadyExists = await User.findOne({ email });
  if (userAlreadyExists) {
    throw new BAD_REQUESTError("Email already in use");
  }

  const company = await CompanyRegistered.findById(companyId);
  if (!company || !company.IsActive) {
    return res.status(404).json({
      status: "Failed",
      message: "The company is not registerd or verified yet",
    });
  }

  // One owner per company: stops a leaked or guessed approval link from creating a second owner.
  const ownerExists = await User.exists({ companyId, role: OWNER });
  if (ownerExists) {
    return res.status(409).json({
      status: "Failed",
      message: "This company already has an owner",
    });
  }

  const profilePicture = req.files?.profilePicture
    ? await saveImage(req.files.profilePicture, "uploads")
    : undefined; // undefined lets the schema default apply

  const user = await User.create({
    name,
    username,
    location,
    profilePicture,
    email,
    password,
    role: OWNER,
    companyId,
  });

  await CompanyRegistered.findByIdAndUpdate(companyId, { $set: { Status: "active" } });

  const token = user.createJWT();
  res.status(StatusCodes.CREATED).json({
    user: {
      email: user.email,
      location: user.location,
      profilePicture: user.profilePicture,
      name: user.name,
      username: user.username,
      companyId: user.companyId,
      role: user.role,
      Id: user._id,
    },
    token,
    location: user.location,
    userDetails: { _id: user._id, email: user.email, token, username: user.username },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new BAD_REQUESTError("Please provide all values");
  }
  const useremail = await User.findOne({ email }).select("+password");
  const username = await User.findOne({ username:email }).select("+password");

  const user = useremail?useremail:username;
  
  if (!user ) {
    return res.status(StatusCodes.NOT_FOUND).json({
      status:'failed',
      data: [],
      message: 'Invalid Credentials'
     });
  }
  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      status:'failed',
      data: [],
      message: 'Please provide valid email or password'
     });  
  }

  const token = user.createJWT();
  user.password = undefined;
  res.status(StatusCodes.OK).json({
    user,
    token,
    location: user.location,
    // shape used by the chat side (Redux auth state, socket connection)
    userDetails: { _id: user._id, email: user.email, token, username: user.username },
  });

  
};

module.exports = { register ,login};
