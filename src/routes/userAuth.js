const express=require("express");
const authRouter=express.Router();
const userMiddleware=require('../middleware/userMiddleware');
const adminMiddleware=require('../middleware/adminMiddleware');
const {
  register,
  login,
  logout,
  getProfile,
  adminRegister
} = require('../controller/userAuthent');
authRouter.post('/register',register);
authRouter.post('/Admin/register',adminMiddleware,adminRegister);
authRouter.post('/login',login);
authRouter.post('/logout',logout);
authRouter.get('/getProfile',userMiddleware,getProfile);

module.exports=authRouter;




