import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,

  // ============================================================================
  // AUTHENTICATION
  // ============================================================================
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============================================================================
  // ORGANIZATION MANAGEMENT (Parish & Outstation)
  // ============================================================================
  organization: router({
    // Get all parishes
    getParishes: publicProcedure.query(async () => {
      return db.getParishes();
    }),

    // Get parish by ID
    getParish: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getParishById(input.id);
      }),

    // Create new parish (admin only)
    createParish: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          archdiocese: z.string().default("Archdiocese of Nairobi"),
          location: z.string().optional(),
          priest: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return db.createParish({
          ...input,
          location: input.location ?? null,
          priest: input.priest ?? null,
          email: input.email ?? null,
          phone: input.phone ?? null,
        });
      }),

    // Get outstations by parish
    getOutstationsByParish: publicProcedure
      .input(z.object({ parishId: z.number() }))
      .query(async ({ input }) => {
        return db.getOutstationsByParish(input.parishId);
      }),

    // Get outstation by ID
    getOutstation: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getOutstationById(input.id);
      }),

    // Create new outstation
    createOutstation: protectedProcedure
      .input(
        z.object({
          parishId: z.number(),
          name: z.string().min(1),
          location: z.string().optional(),
          contact: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return db.createOutstation({
          ...input,
          location: input.location ?? null,
          contact: input.contact ?? null,
          email: input.email ?? null,
          phone: input.phone ?? null,
        });
      }),
  }),

  // ============================================================================
  // MEMBER MANAGEMENT
  // ============================================================================
  members: router({
    // Get members by outstation
    getByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getMembersByOutstation(input.outstationId);
      }),

    // Get member by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getMemberById(input.id);
      }),

    // Create new member
    create: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          userId: z.number().optional(),
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          dateOfBirth: z.string().optional(),
          address: z.string().optional(),
          photoUrl: z.string().optional(),
          emergencyContact: z.string().optional(),
          emergencyPhone: z.string().optional(),
          joinDate: z.string(),
          photoConsent: z.boolean().default(false),
          dataConsent: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        return db.createMember({
          ...input,
          joinDate: new Date(input.joinDate),
          dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
          userId: input.userId ?? null,
          email: input.email ?? null,
          phone: input.phone ?? null,
          address: input.address ?? null,
          photoUrl: input.photoUrl ?? null,
          emergencyContact: input.emergencyContact ?? null,
          emergencyPhone: input.emergencyPhone ?? null,
          status: "active",
        });
      }),

    // Update member
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          address: z.string().optional(),
          photoUrl: z.string().optional(),
          emergencyContact: z.string().optional(),
          emergencyPhone: z.string().optional(),
          photoConsent: z.boolean().optional(),
          dataConsent: z.boolean().optional(),
          status: z.enum(["active", "inactive", "suspended"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateMember(id, data);
      }),
  }),

  // ============================================================================
  // ROLE MANAGEMENT
  // ============================================================================
  roles: router({
    // Get user roles in outstation
    getUserRoles: protectedProcedure
      .input(z.object({ userId: z.number(), outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getUserRolesInOutstation(input.userId, input.outstationId);
      }),

    // Get all roles in outstation
    getOutstationRoles: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getOutstationRoles(input.outstationId);
      }),

    // Assign role to user
    assign: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          userId: z.number(),
          role: z.enum([
            "patron_priest",
            "patron",
            "matron",
            "moderator",
            "vice_moderator",
            "secretary",
            "vice_secretary",
            "treasurer",
            "organising_secretary",
            "liturgist",
            "member",
          ]),
          assignedBy: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.assignRole({
          ...input,
          approvalStatus: "pending",
          approvedBy: null,
          assignedDate: new Date(),
          approvalDate: null,
        });
      }),

    // Approve/reject role assignment
    updateApproval: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["approved", "rejected"]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.updateRoleApproval(input.id, ctx.user.id, input.status);
      }),
  }),

  // ============================================================================
  // COMMITTEE MANAGEMENT
  // ============================================================================
  committees: router({
    // Get committees by outstation
    getByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getCommitteesByOutstation(input.outstationId);
      }),

    // Get committee by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getCommitteeById(input.id);
      }),

    // Create committee
    create: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          name: z.string().min(1),
          description: z.string().optional(),
          headId: z.number(),
          type: z.enum([
            "leadership",
            "capacity_building",
            "risk_audit",
            "events_planning",
            "spiritual_growth",
          ]),
        })
      )
      .mutation(async ({ input }) => {
        return db.createCommittee({
          ...input,
          description: input.description ?? null,
        });
      }),

    // Get committee members
    getMembers: protectedProcedure
      .input(z.object({ committeeId: z.number() }))
      .query(async ({ input }) => {
        return db.getCommitteeMembersById(input.committeeId);
      }),
  }),

  // ============================================================================
  // MINUTES MANAGEMENT
  // ============================================================================
  minutes: router({
    // Get minutes by outstation
    getByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getMinutesByOutstation(input.outstationId);
      }),

    // Get minutes by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getMinutesById(input.id);
      }),

    // Create minutes
    create: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          committeeId: z.number().optional(),
          title: z.string().min(1),
          meetingDate: z.string(),
          attendees: z.array(z.string()),
          agenda: z.string().min(1),
          decisions: z.string().optional(),
          actionItems: z
            .array(
              z.object({
                item: z.string(),
                owner: z.string(),
                dueDate: z.string(),
              })
            )
            .optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createMinutes({
          ...input,
          createdBy: ctx.user.id,
          meetingDate: new Date(input.meetingDate),
          approvalStatus: "draft",
          committeeId: input.committeeId ?? null,
          decisions: input.decisions ?? null,
          actionItems: input.actionItems ?? null,
          approvedBy: null,
          publishedAt: null,
        });
      }),

    // Update minutes
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          agenda: z.string().optional(),
          decisions: z.string().optional(),
          actionItems: z.array(z.object({ item: z.string(), owner: z.string(), dueDate: z.string() })).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateMinutes(id, data);
      }),

    // Publish minutes
    publish: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.updateMinutes(input.id, {
          approvalStatus: "pending",
          publishedAt: new Date(),
        });
      }),
  }),

  // ============================================================================
  // EVENTS MANAGEMENT
  // ============================================================================
  events: router({
    // Get events by outstation
    getByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getEventsByOutstation(input.outstationId);
      }),

    // Get event by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getEventById(input.id);
      }),

    // Create event
    create: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          committeeId: z.number().optional(),
          title: z.string().min(1),
          description: z.string().optional(),
          eventDate: z.string(),
          startTime: z.string().optional(),
          endTime: z.string().optional(),
          location: z.string().optional(),
          eventType: z.enum([
            "meeting",
            "retreat",
            "training",
            "spiritual_growth",
            "social",
            "fundraiser",
          ]),
          researchNotes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createEvent({
          ...input,
          createdBy: ctx.user.id,
          eventDate: new Date(input.eventDate),
          approvalStatus: "planning",
          description: input.description ?? null,
          startTime: input.startTime ?? null,
          endTime: input.endTime ?? null,
          location: input.location ?? null,
          researchNotes: input.researchNotes ?? null,
          committeeId: input.committeeId ?? null,
          approvedBy: null,
        });
      }),

    // Update event
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          location: z.string().optional(),
          researchNotes: z.string().optional(),
          approvalStatus: z.enum(["planning", "approved", "confirmed", "completed", "cancelled"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateEvent(id, data);
      }),
  }),

  // ============================================================================
  // CAPACITY BUILDING MANAGEMENT
  // ============================================================================
  capacityBuilding: router({
    // Get sessions by outstation
    getSessionsByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getCapacityBuildingSessionsByOutstation(input.outstationId);
      }),

    // Get session by ID
    getSessionById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getCapacityBuildingSessionById(input.id);
      }),

    // Create session
    createSession: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          committeeId: z.number(),
          title: z.string().min(1),
          description: z.string().optional(),
          topic: z.string().min(1),
          facilitator: z.string().optional(),
          sessionDate: z.string(),
          startTime: z.string().optional(),
          endTime: z.string().optional(),
          location: z.string().optional(),
          criteria: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createCapacityBuildingSession({
          ...input,
          createdBy: ctx.user.id,
          sessionDate: new Date(input.sessionDate),
          description: input.description ?? null,
          facilitator: input.facilitator ?? null,
          startTime: input.startTime ?? null,
          endTime: input.endTime ?? null,
          location: input.location ?? null,
          criteria: input.criteria ?? null,
        });
      }),
  }),

  // ============================================================================
  // SPIRITUAL GROWTH MANAGEMENT
  // ============================================================================
  spiritualGrowth: router({
    // Get activities by outstation
    getActivitiesByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getSpiritualGrowthActivitiesByOutstation(input.outstationId);
      }),

    // Create activity
    createActivity: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          committeeId: z.number(),
          title: z.string().min(1),
          description: z.string().optional(),
          activityType: z.enum(["retreat", "prayer_session", "bible_study", "mass", "pilgrimage"]),
          theme: z.string().optional(),
          activityDate: z.string(),
          startTime: z.string().optional(),
          endTime: z.string().optional(),
          location: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createSpiritualGrowthActivity({
          ...input,
          plannedBy: ctx.user.id,
          activityDate: new Date(input.activityDate),
          description: input.description ?? null,
          theme: input.theme ?? null,
          startTime: input.startTime ?? null,
          endTime: input.endTime ?? null,
          location: input.location ?? null,
        });
      }),
  }),

  // ============================================================================
  // NOTEPAD MANAGEMENT
  // ============================================================================
  notepad: router({
    // Get notes by user
    getNotesByUser: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input, ctx }) => {
        return db.getNotepadsByUser(ctx.user.id, input.outstationId);
      }),

    // Get note by ID
    getNoteById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getNotepadById(input.id);
      }),

    // Create note
    create: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          title: z.string().min(1),
          content: z.string().min(1),
          category: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createNotepad({
          ...input,
          userId: ctx.user.id,
          archived: false,
          category: input.category ?? null,
        });
      }),

    // Update note
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          content: z.string().optional(),
          category: z.string().optional(),
          archived: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateNotepad(id, data);
      }),
  }),

  // ============================================================================
  // FINANCIAL MANAGEMENT
  // ============================================================================
  financial: router({
    // Get transactions by outstation
    getTransactionsByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getFinancialTransactionsByOutstation(input.outstationId);
      }),

    // Create transaction
    createTransaction: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          transactionType: z.enum(["income", "expense"]),
          amount: z.string(),
          description: z.string().min(1),
          category: z.string().optional(),
          transactionDate: z.string(),
          receipt: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createFinancialTransaction({
          ...input,
          createdBy: ctx.user.id,
          transactionDate: new Date(input.transactionDate),
          approvalStatus: "pending",
          approvedBy: null,
          category: input.category ?? null,
          receipt: input.receipt ?? null,
        });
      }),
  }),

  // ============================================================================
  // QUARTERLY REPORTS
  // ============================================================================
  reports: router({
    // Get reports by outstation
    getReportsByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getQuarterlyReportsByOutstation(input.outstationId);
      }),

    // Create report
    createReport: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          quarter: z.string(),
          year: z.number(),
          content: z.string().min(1),
          metrics: z.record(z.string(), z.number()).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createQuarterlyReport({
          ...input,
          createdBy: ctx.user.id,
          status: "draft",
          submittedAt: null,
          approvedAt: null,
          metrics: input.metrics ?? null,
        });
      }),
  }),

  // ============================================================================
  // APPROVAL WORKFLOWS
  // ============================================================================
  approvals: router({
    // Get pending approvals
    getPendingApprovals: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getPendingApprovalsForOutstation(input.outstationId);
      }),

    // Create approval request
    createApprovalRequest: protectedProcedure
      .input(
        z.object({
          outstationId: z.number(),
          entityType: z.enum([
            "role_assignment",
            "minutes",
            "event",
            "financial_transaction",
            "quarterly_report",
          ]),
          entityId: z.number(),
          approverRole: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createApprovalWorkflow({
          ...input,
          requestedBy: ctx.user.id,
          status: "pending",
          approvedBy: null,
          comments: null,
          respondedAt: null,
          requestedAt: new Date(),
        });
      }),

    // Respond to approval request
    respondToApproval: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["approved", "rejected"]),
          comments: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.updateApprovalWorkflow(input.id, {
          status: input.status,
          approvedBy: ctx.user.id,
          comments: input.comments ?? null,
          respondedAt: new Date(),
        });
      }),
  }),

  // ============================================================================
  // AUDIT LOGGING
  // ============================================================================
  audit: router({
    // Get audit logs by outstation
    getLogsByOutstation: protectedProcedure
      .input(z.object({ outstationId: z.number() }))
      .query(async ({ input }) => {
        return db.getAuditLogsByOutstation(input.outstationId);
      }),
  }),


  // ============================================================================
  // AI SERVICES
  // ============================================================================
  ai: router({
    // Generate AI response for various tasks
    generateResponse: protectedProcedure
      .input(
        z.object({
          prompt: z.string(),
          systemPrompt: z.string().optional(),
          conversationHistory: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() })).optional(),
          temperature: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Mock AI response - in production, call actual LLM API
        const mockResponses: Record<string, string> = {
          "meeting minutes": "Meeting Minutes - [Auto-generated by AI]\n\n1. Attendance: All members present\n2. Agenda Items: [Summarized]\n3. Decisions Made: [Listed]\n4. Action Items: [With owners and deadlines]\n5. Next Meeting: [Date]",
          "financial": "Financial Analysis Report\n\nKey Findings:\n- Total Balance: Positive\n- Spending Trends: Stable\n- Recommendations: Continue current budget allocation",
          "event": "Event Recommendations\n\n1. Youth Retreat - Suggested for Q2\n2. Community Service Project - Monthly\n3. Spiritual Growth Workshop - Quarterly",
          "capacity": "Capacity Building Plan\n\n1. Leadership Training - 4 weeks\n2. Communication Skills - 2 weeks\n3. Financial Management - 3 weeks",
        };

        const key = Object.keys(mockResponses).find((k) => input.prompt.toLowerCase().includes(k));
        const content = key ? mockResponses[key] : "AI Response: Analysis complete. Please review the recommendations above.";

        return {
          content,
          metadata: {
            confidence: 0.85,
            sources: ["Historical Data", "Best Practices"],
            reasoning: "Generated based on group profile and historical patterns",
          },
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
