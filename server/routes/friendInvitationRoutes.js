const express = require("express");
const router = express.Router();
const { inviteFriend, acceptInvitation, rejectInvitation, deleteSingleFriend } = require("../controllers/friendInvitation.controller");
const Joi = require("joi");
const validator = require("express-joi-validation").createValidator({});

const objectId = Joi.string().hex().length(24).required();

const invitationSchema = Joi.object({
    email: Joi.string().email().required(),
});

const invitationDecisionSchema = Joi.object({
    invitationId: objectId,
});

const removeFriendSchema = Joi.object({
    friendId: objectId,
});

// invite a friend
router.post("/invite", validator.body(invitationSchema), inviteFriend);

// accept a friend invitation
router.post("/accept", validator.body(invitationDecisionSchema), acceptInvitation);

// reject a friend invitation
router.post("/reject", validator.body(invitationDecisionSchema), rejectInvitation);

// remove a friend of user
router.post("/removeFriend", validator.body(removeFriendSchema), deleteSingleFriend);

module.exports = router;
