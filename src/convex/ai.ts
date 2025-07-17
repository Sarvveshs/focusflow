"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import OpenAI from "openai";

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.");
  }
  return new OpenAI({ apiKey });
};

export const generateTaskSuggestion = action({
  args: {
    taskTitle: v.string(),
    description: v.optional(v.string()),
    priority: v.string(),
    estimatedTime: v.optional(v.number()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    try {
      // Try to use OpenAI if API key is available
      const openai = getOpenAIClient();
      
      const prompt = `
You are an AI productivity coach. Given this task information, provide a personalized productivity suggestion:

Task: ${args.taskTitle}
Description: ${args.description || "No description provided"}
Priority: ${args.priority}
Estimated Time: ${args.estimatedTime ? `${args.estimatedTime} minutes` : "Not specified"}
Category: ${args.category || "General"}

Please provide:
1. Recommended time blocking strategy (Pomodoro technique or other)
2. Focus tips specific to this task
3. Potential distractions to avoid
4. A motivational tip
5. Suggested reward after completion

Keep the response concise, actionable, and encouraging. Format it in a friendly, conversational tone.
`;

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful AI productivity coach that provides personalized task suggestions and motivation.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 300,
        temperature: 0.7,
      });

      const suggestion = completion.choices[0]?.message?.content;
      
      if (!suggestion) {
        throw new Error("Failed to generate AI suggestion");
      }

      return {
        suggestion,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("AI suggestion error:", error);
      
      // Provide intelligent fallback suggestions based on task properties
      const getFallbackSuggestion = () => {
        const baseStrategies = {
          urgent: "🚨 High Priority Task: Use the 2-minute rule - if it takes less than 2 minutes, do it now! Otherwise, time-block 45-60 minutes of uninterrupted focus. Turn off notifications and work in a distraction-free zone.",
          high: "⚡ Important Task: Try 2-3 Pomodoro sessions (25 min work + 5 min break). Start with the hardest part when your energy is highest. Reward yourself with something you enjoy after completion!",
          medium: "📋 Steady Progress: Break into 30-minute focused chunks. Use background music or white noise. Take a 10-minute walk between sessions. Celebrate small wins along the way!",
          low: "🌱 Easy Win: Perfect for when energy is lower. Use the 15-minute rule - commit to just 15 minutes. Often you'll find momentum to continue. Great filler task between bigger projects!"
        };

        const timeBasedTips = {
          short: "Quick task! Use the momentum method - knock this out first to build confidence for bigger tasks.",
          medium: "Perfect for a focused work session. Eliminate distractions and dive deep.",
          long: "Break this into smaller milestones. Work in 45-60 minute blocks with 15-minute breaks."
        };

        const priority = args.priority as keyof typeof baseStrategies;
        const timeCategory = !args.estimatedTime ? "medium" : 
                           args.estimatedTime <= 15 ? "short" : 
                           args.estimatedTime <= 60 ? "medium" : "long";

        const baseSuggestion = baseStrategies[priority] || baseStrategies.medium;
        const timeTip = timeBasedTips[timeCategory as keyof typeof timeBasedTips];

        return `${baseSuggestion}\n\n💡 Time Tip: ${timeTip}\n\n🎯 Focus Mantra: "Progress over perfection - every step forward counts!"`;
      };

      return {
        suggestion: getFallbackSuggestion(),
        timestamp: Date.now(),
      };
    }
  },
});

export const generateDailyTaskPicks = action({
  args: {
    userId: v.id("users"),
    existingTasks: v.array(v.object({
      title: v.string(),
      priority: v.string(),
      status: v.string(),
      tags: v.optional(v.array(v.string())),
    })),
  },
  handler: async (ctx, args) => {
    try {
      // Try to use OpenAI if API key is available
      const openai = getOpenAIClient();
      
      const taskSummary = args.existingTasks
        .filter(task => task.status !== "completed")
        .map(task => `${task.title} (${task.priority} priority)`)
        .join(", ");

      const prompt = `
Based on these existing tasks: ${taskSummary || "No existing tasks"}

Generate 3 AI-suggested productivity tasks for today that would complement the existing workload. Focus on:
- Personal development
- Health and wellness
- Skill building
- Organization
- Creative activities

Format each suggestion as:
Title: [Task Title]
Description: [Brief description]
Priority: [low/medium/high]
EstimatedTime: [time in minutes]
Category: [category]

Keep suggestions realistic and achievable.
`;

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an AI productivity assistant that suggests helpful daily tasks.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 400,
        temperature: 0.8,
      });

      const response = completion.choices[0]?.message?.content;
      
      if (!response) {
        throw new Error("Failed to generate task suggestions");
      }

      return {
        suggestions: response,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("AI task generation error:", error);
      
      // Intelligent fallback suggestions based on existing workload
      const getSmartFallbackTasks = () => {
        const hasHighPriorityTasks = args.existingTasks.some(task => 
          task.priority === "urgent" || task.priority === "high"
        );
        
        const hasWellnessTasks = args.existingTasks.some(task => 
          task.tags?.some(tag => tag.toLowerCase().includes("wellness") || tag.toLowerCase().includes("health"))
        );

        const baseTasks = [
          {
            title: "5-minute desk stretches",
            description: "Quick stretching routine to prevent stiffness and boost energy",
            priority: "low",
            estimatedTime: 5,
            category: "wellness"
          },
          {
            title: "Review and plan tomorrow",
            description: "Spend 10 minutes reviewing today's progress and planning tomorrow's priorities",
            priority: "medium",
            estimatedTime: 10,
            category: "planning"
          },
          {
            title: "Learn one new productivity tip",
            description: "Read an article or watch a short video about productivity techniques",
            priority: "low",
            estimatedTime: 15,
            category: "learning"
          },
          {
            title: "Declutter digital workspace",
            description: "Organize desktop files, clear downloads folder, or clean up browser bookmarks",
            priority: "low",
            estimatedTime: 20,
            category: "organization"
          },
          {
            title: "Practice deep breathing",
            description: "3-minute breathing exercise to reduce stress and improve focus",
            priority: "medium",
            estimatedTime: 3,
            category: "wellness"
          }
        ];

        // Adjust suggestions based on workload
        let selectedTasks = baseTasks;
        
        if (hasHighPriorityTasks) {
          // If user has high-priority tasks, suggest more wellness/break activities
          selectedTasks = baseTasks.filter(task => 
            task.category === "wellness" || task.estimatedTime <= 10
          );
        }

        if (!hasWellnessTasks) {
          // Prioritize wellness tasks if none exist
          selectedTasks = baseTasks.filter(task => 
            task.category === "wellness" || task.category === "organization"
          );
        }

        return selectedTasks.slice(0, 3);
      };

      const fallbackTasks = getSmartFallbackTasks();
      
      return {
        suggestions: fallbackTasks.map(task => 
          `Title: ${task.title}\nDescription: ${task.description}\nPriority: ${task.priority}\nEstimatedTime: ${task.estimatedTime}\nCategory: ${task.category}`
        ).join("\n\n"),
        timestamp: Date.now(),
      };
    }
  },
});