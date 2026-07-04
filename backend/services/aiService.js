const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const getModel = () => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Using gemini-1.5-flash for fast, text-based generation
    return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};

const generateAcceptanceCriteria = async (taskTitle, taskDescription) => {
    const model = getModel();
    const prompt = `Act as an expert Technical Product Manager. Generate comprehensive acceptance criteria for the following task.
  Task Title: ${taskTitle}
  Task Description: ${taskDescription}
  
  Return ONLY a raw JSON array of strings, where each string is a specific testable criterion. Do not include markdown formatting like \`\`\`json.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    try {
        const cleanText = response.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error("AI JSON Parse Error:", error);
        // Fallback if AI disobeys JSON rules
        return response.split('\n').filter(line => line.trim() !== '');
    }
};

const generateSubtasks = async (taskTitle, taskDescription) => {
    const model = getModel();
    const prompt = `Act as a Senior Lead Developer. Break down the following task into logical, actionable subtasks.
  Task Title: ${taskTitle}
  Task Description: ${taskDescription}
  
  Return ONLY a raw JSON array of strings, where each string is a subtask. Do not include markdown formatting.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    try {
        const cleanText = response.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        return response.split('\n').filter(line => line.trim() !== '');
    }
};

const generateProjectSummary = async (projectName, projectDescription, tasksStatus) => {
    const model = getModel();
    const prompt = `Act as a Project Manager summarizing project health. 
  Project: ${projectName}
  Description: ${projectDescription}
  Task Status Breakdown: ${JSON.stringify(tasksStatus)}
  
  Provide a concise, 2-paragraph professional summary of the project's progress, highlighting risks or achievements based on the task status.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
};

module.exports = {
    generateAcceptanceCriteria,
    generateSubtasks,
    generateProjectSummary,
};