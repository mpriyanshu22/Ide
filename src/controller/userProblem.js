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

module.exports=createProblem;

