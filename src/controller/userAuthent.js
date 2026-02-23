const User=require('../model/user');
const validate=require('../utils/validator');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const redisClient=require("../config/redis");

const register=async (req,res)=>{
    try{
        await validate(req);
        const mandatoryField=['firstName','emailId','password'];
        const isAllowed=mandatoryField.every((k)=>Object.keys(req.body).includes(k));
        if(!isAllowed){
            throw new Error("Field missing");
        }
        const hashpass=await bcrypt.hash(req.body.password,10);
        req.body.password=hashpass;
        req.body.role="user";
        const user=await User.create(req.body);
        const token=jwt.sign({_id:user._id,emailId:user.emailId,role:"user"},process.env.Secret_Key,{expiresIn:60*60});
        res.cookie('token',token,{maxAge:60*60*1000});
        res.status(200).send("user registered successfully");
        }
    catch(err){
        res.status(400).send(err.message);
    }
}

const adminRegister=async (req,res)=>{
    try{
        await validate(req);
        const mandatoryField=['firstName','emailId','password'];
        const isAllowed=mandatoryField.every((k)=>Object.keys(req.body).includes(k));
        if(!isAllowed){
            throw new Error("Field missing");
        }
        const hashpass=await bcrypt.hash(req.body.password,10);
        req.body.password=hashpass;
        // req.body.role="admin";
        const user=await User.create(req.body);
        const token=jwt.sign({_id:user._id,emailId:user.emailId,role:user.role},process.env.Secret_Key,{expiresIn:60*60});
        res.cookie('token',token,{maxAge:60*60*1000});
        res.status(200).send("admin/user registered successfully");
        }
    catch(err){
        res.status(400).send(err.message);
    }
}

const login=async (req,res)=>{
    try{
       await validate(req);
        const user=await User.findOne({emailId:req.body.emailId});
        if(!user){
            return res.status(404).send("user/admin not found");
        }
        const isAllowed=await bcrypt.compare(req.body.password,user.password);
        if(!isAllowed){
            throw new Error("invalid credentials");
        }
        const token=jwt.sign({_id:user._id,emailId:user.emailId,role:user.role},process.env.Secret_Key,{expiresIn:60*60});
        res.cookie('token',token,{maxAge:60*60*1000});
        res.status(200).send("looged in succesfully");
    }
    catch(err){
        res.status(400).send(err.message);
    }
}

const logout=async (req,res)=>{
   try{
    const {token}=req.cookies;
    if (!token) {
  return res.status(401).send("Not authenticated");
}
    // const payLoad=jwt.decode(token);
    const payLoad = jwt.verify(token, process.env.Secret_Key);
    await redisClient.set(`token:${token}`,"Blocked");
    await redisClient.expireAt(`token:${token}`,payLoad.exp);
    res.cookie("token",null,{expires:new Date(Date.now())});
    res.send("logged out");
   }
   catch(err){
    res.status(503).send(err.message);
   }
}

const getProfile=async (req,res)=>{
    try{
//         const {token}=req.cookies;
//         if (!token) {
//   return res.status(401).send("Not authenticated");
// }
//             const blocked = await redisClient.get(`token:${token}`);
//     if (blocked) return res.status(401).send("Session expired");
//         const payLoad = jwt.verify(token, process.env.Secret_Key);
//         const user=await User.findOne({emailId:payLoad.emailId});
//         if(!user){
//             res.send("no one is logged in");
//         }
        res.send(req.user);
    }
    catch(err){
        res.send(err.message);
    }
}

module.exports = { register, login,logout,getProfile,adminRegister};