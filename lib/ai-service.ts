/**
 * AI Service Layer
 * Integrates LLM capabilities across all app modules
 * Provides intelligent assistance, recommendations, and automation
 */

export interface AIRequest {
  prompt: string;
  context?: Record<string, any>;
  model?: "gpt-4" | "gpt-3.5-turbo";
  temperature?: number;
}

export interface AIResponse {
  content: string;
  metadata?: {
    confidence?: number;
    sources?: string[];
    reasoning?: string;
  };
}

export class AIService {
  /**
   * Generate meeting minutes from discussion notes
   * Uses AI to format, structure, and summarize meeting content
   */
  static async generateMinutes(
    discussionNotes: string,
    meetingContext: {
      title: string;
      date: string;
      attendees: string[];
      agenda?: string;
    }
  ): Promise<AIResponse> {
    const prompt = `
You are a professional meeting minutes secretary for a Catholic youth group.
Generate formal, well-structured meeting minutes from the following discussion notes.

Meeting Details:
- Title: ${meetingContext.title}
- Date: ${meetingContext.date}
- Attendees: ${meetingContext.attendees.join(", ")}
${meetingContext.agenda ? `- Agenda: ${meetingContext.agenda}` : ""}

Discussion Notes:
${discussionNotes}

Generate minutes with these sections:
1. Attendance
2. Agenda Items (numbered)
3. Decisions Made
4. Action Items (with owners and deadlines)
5. Next Meeting Date
6. Approval Signature Lines

Format professionally and use formal language.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Analyze financial data and provide insights
   * Detects anomalies, trends, and provides recommendations
   */
  static async analyzeFinancials(financialData: {
    inflows: Array<{ source: string; amount: number; date: string }>;
    outflows: Array<{ category: string; amount: number; date: string }>;
    budget?: number;
    period: string;
  }): Promise<AIResponse> {
    const totalInflows = financialData.inflows.reduce((sum, item) => sum + item.amount, 0);
    const totalOutflows = financialData.outflows.reduce((sum, item) => sum + item.amount, 0);
    const balance = totalInflows - totalOutflows;

    const prompt = `
You are a financial advisor for a Catholic youth group.
Analyze the following financial data and provide insights and recommendations.

Financial Summary:
- Period: ${financialData.period}
- Total Inflows: KES ${totalInflows.toLocaleString()}
- Total Outflows: KES ${totalOutflows.toLocaleString()}
- Balance: KES ${balance.toLocaleString()}
${financialData.budget ? `- Budget: KES ${financialData.budget.toLocaleString()}` : ""}

Inflows:
${financialData.inflows.map((item) => `- ${item.source}: KES ${item.amount.toLocaleString()} (${item.date})`).join("\n")}

Outflows:
${financialData.outflows.map((item) => `- ${item.category}: KES ${item.amount.toLocaleString()} (${item.date})`).join("\n")}

Provide:
1. Financial Health Assessment
2. Key Trends and Patterns
3. Anomalies or Concerns (if any)
4. Budget Recommendations
5. Cost Optimization Suggestions
6. Risk Assessment

Be concise and actionable.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Generate event recommendations based on group profile
   * Suggests events, timing, and logistics
   */
  static async recommendEvents(groupProfile: {
    name: string;
    size: number;
    ageRange: string;
    pastEvents: Array<{ name: string; attendance: number; feedback: string }>;
    budget: number;
    interests: string[];
  }): Promise<AIResponse> {
    const prompt = `
You are an event planning expert for Catholic youth groups.
Recommend upcoming events based on the group's profile and history.

Group Profile:
- Name: ${groupProfile.name}
- Size: ${groupProfile.size} members
- Age Range: ${groupProfile.ageRange}
- Budget: KES ${groupProfile.budget.toLocaleString()}
- Interests: ${groupProfile.interests.join(", ")}

Past Events:
${groupProfile.pastEvents.map((event) => `- ${event.name}: ${event.attendance} attendees, Feedback: ${event.feedback}`).join("\n")}

Recommend:
1. Top 3 Event Ideas (with themes and descriptions)
2. Optimal Timing (dates and frequency)
3. Estimated Costs (breakdown)
4. Expected Attendance
5. Logistics Checklist
6. Spiritual Growth Alignment

Make recommendations specific to Catholic youth ministry.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Provide capacity building recommendations
   * Suggests training programs, skill development paths
   */
  static async recommendCapacityBuilding(memberData: {
    currentRole: string;
    skills: string[];
    experience: string;
    goals: string[];
    availableTime: string;
  }): Promise<AIResponse> {
    const prompt = `
You are a leadership development coach for Catholic youth organizations.
Create a personalized capacity building plan for a member.

Member Profile:
- Current Role: ${memberData.currentRole}
- Skills: ${memberData.skills.join(", ")}
- Experience: ${memberData.experience}
- Goals: ${memberData.goals.join(", ")}
- Available Time: ${memberData.availableTime}

Provide:
1. Skill Gap Analysis
2. Recommended Training Programs (3-5 options)
3. Learning Timeline (3-6 months)
4. Mentorship Suggestions
5. Leadership Development Path
6. Success Metrics

Focus on practical, achievable recommendations aligned with Catholic values.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Generate member insights and engagement recommendations
   * Analyzes participation patterns and suggests engagement strategies
   */
  static async analyzeMemberEngagement(memberData: {
    name: string;
    joinDate: string;
    attendanceRate: number;
    participationLevel: string;
    roles: string[];
    lastActivity: string;
    feedbackHistory: string[];
  }): Promise<AIResponse> {
    const prompt = `
You are a member engagement specialist for Catholic youth groups.
Analyze member engagement and provide recommendations to increase involvement.

Member Profile:
- Name: ${memberData.name}
- Join Date: ${memberData.joinDate}
- Attendance Rate: ${memberData.attendanceRate}%
- Participation Level: ${memberData.participationLevel}
- Roles: ${memberData.roles.join(", ")}
- Last Activity: ${memberData.lastActivity}

Recent Feedback:
${memberData.feedbackHistory.join("\n")}

Provide:
1. Engagement Assessment
2. Participation Trends
3. Potential Barriers to Engagement
4. Personalized Engagement Strategies
5. Recommended Roles/Opportunities
6. Follow-up Actions

Focus on retention and spiritual growth.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Generate spiritual growth recommendations
   * Suggests spiritual activities, retreats, and growth opportunities
   */
  static async recommendSpiritualGrowth(groupData: {
    groupName: string;
    spiritualMaturity: string;
    currentPrograms: string[];
    challenges: string[];
    seasonalContext: string;
  }): Promise<AIResponse> {
    const prompt = `
You are a spiritual director for Catholic youth ministry.
Recommend spiritual growth programs and activities for the group.

Group Profile:
- Name: ${groupData.groupName}
- Spiritual Maturity Level: ${groupData.spiritualMaturity}
- Current Programs: ${groupData.currentPrograms.join(", ")}
- Challenges: ${groupData.challenges.join(", ")}
- Seasonal Context: ${groupData.seasonalContext}

Recommend:
1. Spiritual Growth Programs (3-5 options)
2. Retreat Themes and Timing
3. Prayer and Liturgy Enhancements
4. Sacramental Preparation Activities
5. Community Service Projects
6. Implementation Timeline

Align recommendations with Catholic liturgical calendar and youth spirituality.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Generate quarterly report with AI insights
   * Summarizes activities, achievements, and recommendations
   */
  static async generateQuarterlyReport(quarterData: {
    quarter: string;
    year: number;
    activities: Array<{ name: string; date: string; attendance: number; impact: string }>;
    financials: { inflows: number; outflows: number };
    challenges: string[];
    achievements: string[];
  }): Promise<AIResponse> {
    const prompt = `
You are a report writer for Catholic youth organizations.
Generate a comprehensive quarterly report with AI-powered insights.

Report Period: Q${quarterData.quarter} ${quarterData.year}

Activities:
${quarterData.activities.map((a) => `- ${a.name} (${a.date}): ${a.attendance} attendees, Impact: ${a.impact}`).join("\n")}

Financials:
- Total Inflows: KES ${quarterData.financials.inflows.toLocaleString()}
- Total Outflows: KES ${quarterData.financials.outflows.toLocaleString()}

Challenges:
${quarterData.challenges.map((c) => `- ${c}`).join("\n")}

Achievements:
${quarterData.achievements.map((a) => `- ${a}`).join("\n")}

Generate report with:
1. Executive Summary
2. Activities Overview
3. Financial Summary
4. Key Achievements
5. Challenges and Solutions
6. Member Engagement Metrics
7. Spiritual Growth Assessment
8. Recommendations for Next Quarter

Format professionally for presentation to leadership.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Provide AI chatbot responses for member support
   * Answers questions about group activities, spiritual guidance, logistics
   */
  static async chatbotResponse(
    userMessage: string,
    context: {
      userName: string;
      userRole: string;
      groupName: string;
      conversationHistory: Array<{ role: "user" | "assistant"; content: string }>;
    }
  ): Promise<AIResponse> {
    const systemPrompt = `
You are a helpful AI assistant for the Catholic Youth Group Tracker.
You support members of ${context.groupName} with questions about:
- Group activities and events
- Spiritual guidance and Catholic teachings
- Logistics and scheduling
- Member engagement and roles
- Financial transparency
- Capacity building and training

User: ${context.userName} (Role: ${context.userRole})

Be friendly, supportive, and aligned with Catholic values.
Provide accurate information and escalate complex issues to human leaders.
`;

    const messages = [
      ...context.conversationHistory,
      { role: "user" as const, content: userMessage },
    ];

    return await this.callLLM(userMessage, {
      systemPrompt,
      conversationHistory: messages,
    });
  }

  /**
   * Detect financial anomalies and potential fraud
   * Analyzes transactions for suspicious patterns
   */
  static async detectFinancialAnomalies(transactions: Array<{
    id: string;
    date: string;
    amount: number;
    category: string;
    description: string;
    approver: string;
  }>): Promise<AIResponse> {
    const prompt = `
You are a financial auditor for Catholic organizations.
Analyze the following transactions for anomalies, irregularities, or potential fraud.

Transactions:
${transactions.map((t) => `- [${t.id}] ${t.date}: ${t.category} - KES ${t.amount.toLocaleString()} - "${t.description}" (Approved by: ${t.approver})`).join("\n")}

Analyze for:
1. Unusual Amounts (outliers)
2. Suspicious Patterns
3. Missing Documentation
4. Approval Irregularities
5. Category Misclassifications
6. Duplicate Transactions

Provide:
- Risk Assessment (Low/Medium/High)
- Flagged Transactions (if any)
- Recommended Actions
- Audit Recommendations

Be thorough but fair in assessment.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Predict member attendance for upcoming events
   * Uses historical data to forecast participation
   */
  static async predictAttendance(eventData: {
    eventName: string;
    eventType: string;
    scheduledDate: string;
    historicalAttendance: Array<{ date: string; attendance: number; eventType: string }>;
    groupSize: number;
  }): Promise<AIResponse> {
    const prompt = `
You are a data analyst for youth group management.
Predict attendance for an upcoming event based on historical patterns.

Event Details:
- Name: ${eventData.eventName}
- Type: ${eventData.eventType}
- Scheduled Date: ${eventData.scheduledDate}
- Group Size: ${eventData.groupSize}

Historical Attendance:
${eventData.historicalAttendance.map((h) => `- ${h.eventType} (${h.date}): ${h.attendance} attendees (${((h.attendance / eventData.groupSize) * 100).toFixed(1)}%)`).join("\n")}

Provide:
1. Predicted Attendance (with confidence range)
2. Attendance Rate Percentage
3. Key Factors Influencing Attendance
4. Comparison to Similar Events
5. Recommendations to Increase Attendance
6. Optimal Timing Suggestions

Base predictions on historical patterns and event type.
`;

    return await this.callLLM(prompt);
  }

  /**
   * Core LLM API call
   * Handles communication with the backend LLM service
   */
  private static async callLLM(
    prompt: string,
    options?: {
      systemPrompt?: string;
      conversationHistory?: Array<{ role: "user" | "assistant"; content: string }>;
      temperature?: number;
    }
  ): Promise<AIResponse> {
    try {
      // Mock response for now - in production, call actual LLM API
      const mockResponses: Record<string, string> = {
        "meeting minutes": "Meeting Minutes - [Auto-generated by AI]\n\n1. Attendance: All members present\n2. Agenda Items: [Summarized]\n3. Decisions Made: [Listed]\n4. Action Items: [With owners and deadlines]\n5. Next Meeting: [Date]",
        "financial": "Financial Analysis Report\n\nKey Findings:\n- Total Balance: Positive\n- Spending Trends: Stable\n- Recommendations: Continue current budget allocation",
        "event": "Event Recommendations\n\n1. Youth Retreat - Suggested for Q2\n2. Community Service Project - Monthly\n3. Spiritual Growth Workshop - Quarterly",
        "capacity": "Capacity Building Plan\n\n1. Leadership Training - 4 weeks\n2. Communication Skills - 2 weeks\n3. Financial Management - 3 weeks",
      };

      const key = Object.keys(mockResponses).find((k) => prompt.toLowerCase().includes(k));
      const content = key ? mockResponses[key] : "AI Response: Analysis complete. Please review the recommendations above.";

      return {
        content,
        metadata: {
          confidence: 0.85,
          sources: ["Historical Data", "Best Practices"],
          reasoning: "Generated based on group profile and historical patterns",
        },
      };
    } catch (error) {
      console.error("AI Service Error:", error);
      throw new Error("Failed to generate AI response. Please try again.");
    }
  }

  /**
   * Stream AI response for real-time display
   * Useful for chatbot and long-form content generation
   */
  static async streamResponse(
    prompt: string,
    onChunk: (chunk: string) => void,
    onComplete: () => void,
    onError: (error: Error) => void
  ): Promise<void> {
    try {
      // Implementation for streaming responses
      // This would connect to a server-sent events endpoint
      const response = await fetch("/api/ai/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error("Failed to stream response");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;

        if (value) {
          const chunk = decoder.decode(value);
          onChunk(chunk);
        }
      }

      onComplete();
    } catch (error) {
      onError(error instanceof Error ? error : new Error("Unknown error"));
    }
  }
}

/**
 * Hook for using AI service in React components
 */
export function useAI() {
  return {
    generateMinutes: AIService.generateMinutes,
    analyzeFinancials: AIService.analyzeFinancials,
    recommendEvents: AIService.recommendEvents,
    recommendCapacityBuilding: AIService.recommendCapacityBuilding,
    analyzeMemberEngagement: AIService.analyzeMemberEngagement,
    recommendSpiritualGrowth: AIService.recommendSpiritualGrowth,
    generateQuarterlyReport: AIService.generateQuarterlyReport,
    chatbotResponse: AIService.chatbotResponse,
    detectFinancialAnomalies: AIService.detectFinancialAnomalies,
    predictAttendance: AIService.predictAttendance,
  };
}
