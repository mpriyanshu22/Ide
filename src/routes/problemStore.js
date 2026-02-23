const express=require("express");
const adminMiddleware=require("../middleware/adminMiddleware");
const createProblem=require("../controller/userProblem");
const problemRouter=express.Router();


problemRouter.post('/problem',adminMiddleware,createProblem);
// problemRouter.patch('/update',updateProblem);
// problemRouter.post('/delete/:id',deleteProblem);
// problemRouter.get('fetch/:id',getProblemById);
// problemRouter.get('/fetchAll',getAllProblem);
// problemRouter.get('/solved',solvedProblem);

module.exports=problemRouter;




