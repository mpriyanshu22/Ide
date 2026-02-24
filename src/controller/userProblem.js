const Problem=require("../model/problem");
const {getLanguageId,submitBatch,submitoken,statusresult}=require("../utils/problemUtility");
const createProblem=async (req,res)=>{
    const {title,description,difficulty,tags,role,visibleTestCases,invisibleTestCases,startcode,refrencesolution,problemCreator}=req.body;
    try{
        for(const {language,solution} of refrencesolution){
        const workerLanguage=getLanguageId(language);
        
        if (!workerLanguage) {
            return res.status(400).json({
                success: false,
                message: `Unsupported language: ${language}`
            });
        }

        console.log("1start");
        const submission=visibleTestCases.map((testcases)=>({
            source_code:solution,
            language: workerLanguage, // Use language string instead of language_id
            stdin:testcases.input,
            expected_output:testcases.output,
        }))
        console.log("1 end");
        
        const submitResult = await submitBatch(submission);

        if (!submitResult || submitResult.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Failed to submit code for validation"
            });
        }

        const resultoken = submitResult.map(value => value.token);
        console.log("2 end")
        
        const testResult = await submitoken(resultoken);
        
        if (!testResult || testResult.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve validation results"
            });
        }
         console.log(testResult);
        for (const test of testResult) {
            if (test.status_id !== 3) {
                return res.status(400).json({
                    success: false,
                    message: statusresult(test.status_id),
                    status_id: test.status_id,
                    stdout: test.stdout || '',
                    stderr: test.stderr || ''
                });
            }
        }
    }
    const userProblem=await Problem.create({
        ...req.body,
        problemCreator:req.user._id
    });
    return res.status(201).send("problem created successfully");
    }
    catch(err){
        console.error("Error in createProblem:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });
    }
}
const updateProblem=async (req,res)=>{
    const {id}=req.params;
    const {title,description,difficulty,tags,role,visibleTestCases,invisibleTestCases,startcode,refrencesolution,problemCreator}=req.body;
    try{
        if(!id){
            return res.send("invalid id");
        }
        const oldversionprob=await Problem.findById(id);
        if(!oldversionprob){
            return res.send("no such problem exists");
        } 
       
           for(const {language,solution} of refrencesolution){
        const workerLanguage=getLanguageId(language);
        
        if (!workerLanguage) {
            return res.status(400).json({
                success: false,
                message: `Unsupported language: ${language}`
            });
        }

        console.log("1start");
        const submission=visibleTestCases.map((testcases)=>({
            source_code:solution,
            language: workerLanguage, // Use language string instead of language_id
            stdin:testcases.input,
            expected_output:testcases.output,
        }))
        console.log("1 end");
        
        const submitResult = await submitBatch(submission);

        if (!submitResult || submitResult.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Failed to submit code for validation"
            });
        }

        const resultoken = submitResult.map(value => value.token);
        console.log("2 end")
        
        const testResult = await submitoken(resultoken);
        
        if (!testResult || testResult.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve validation results"
            });
        }

        for (const test of testResult) {
            if (test.status_id !== 3) {
                return res.status(400).json({
                    success: false,
                    message: statusresult(test.status_id),
                    status_id: test.status_id,
                    stdout: test.stdout || '',
                    stderr: test.stderr || ''
                });
            }
        }
    }
        

        const newprob=await Problem.findByIdAndUpdate(id,{...req.body},{runValidators:true,new:true});
       return res.status(200).send("succcesfully updated");
    }
    catch(err){
        res.send(err.message);
    }
}
const deleteProblem=async (req,res)=>{
    const {id}=req.params;
    try{
         if(!id){
            return res.send("invalid id");
        }
        const deletedprob=await Problem.findByIdAndDelete(id);
        if(!deletedprob){
            return res.send("no such problem exists");
        } 
        res.status(200).send(deletedprob);
    }
   catch(err){
    res.send(err.message);
   }
}
const getProblemById=async (req,res)=>{
    const {id}=req.params;
    try{
        if(!id){
            return res.send("empty id");
        }
        const problem=await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startcode refrencesolution');
        if(!problem){
            return res.status(400).send("bad request");
        }
        return res.status(201).send(problem);
    }
    catch(err){
        return res.status(404).send(err.message);
    }
}
const getAllProblem=async (req,res)=>{
    const {page,limit}=req.params;
   try{
    if(!page&&!limit){
      const store=await Problem.find({});
      return res.status(200).send(store).select('_id title difficulty tags');
    }
    const skip=(page-1)*limit; 
    const store=await Problem.find().skip(skip).limit(limit).select('_id title difficulty tags');
      return res.status(200).send(store);
   }
   catch(err){
    return res.send(err.message);
   }
}

module.exports={createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem};

