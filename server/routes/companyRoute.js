const express = require("express");
const { companyApprove, companyAdd, getAllCompany, companyReject, companyActive, addCompanyEmployee, getSingleCompany } = require("../controllers/companyController");
const authenticateUser = require("../middlewares/auth.js");
const authorizeRoles = require("../middlewares/authorizeRoles.js");
const router = express.Router();

const ADMIN = 1;
const OWNER = 2;

router.route('/addCompany').post(companyAdd).get(authenticateUser, authorizeRoles(ADMIN), getAllCompany)
router.route('/verifyCompany/:Id').patch(authenticateUser, authorizeRoles(ADMIN), companyApprove)
router.route('/rejectCompany/:Id').patch(authenticateUser, authorizeRoles(ADMIN), companyReject)
router.route('/activateCompany/:Id').patch(authenticateUser, authorizeRoles(ADMIN), companyActive)
router.route('/addCompanyUser/:Id').post(authenticateUser, authorizeRoles(ADMIN, OWNER), addCompanyEmployee)
router.route('/getsingleCompany/:Id').get(authenticateUser, getSingleCompany)

module.exports = router
