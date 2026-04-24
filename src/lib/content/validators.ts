import { z } from "zod";

export const dailyBriefSchema = z.object({
  briefDate: z.iso.date(),
  whatBuilding: z.string().min(8),
  keyLesson: z.string().min(8),
  strongOpinion: z.string().min(8),
  targetAudience: z.string().min(3),
  preferredCta: z.string().min(5),
});

export const outcomeSchema = z.object({
  draftOptionId: z.string().uuid(),
  impressions: z.number().int().min(0),
  comments: z.number().int().min(0),
  saves: z.number().int().min(0),
  notes: z.string().optional(),
});
