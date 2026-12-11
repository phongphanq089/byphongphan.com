import { z } from "zod"

export const profileTechGroupSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1, "Group label is required"),
  items: z.string().trim(),
})

export const profileSocialsSchema = z.object({
  github: z.string().trim(),
  linkedin: z.string().trim(),
  twitter: z.string().trim(),
  website: z.string().trim(),
})

export const adminProfileSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  displayName: z.string().trim().min(1, "Display name is required"),
  headline: z.string().trim().min(1, "Headline is required"),
  bio: z.string().trim().min(1, "Bio is required"),
  extendedBio: z.string().trim(),
  location: z.string().trim(),
  timezone: z.string().trim(),
  email: z.email({ message: "Valid email is required" }),
  phone: z.string().trim(),
  avatarUrl: z.string().trim(),
  githubUsername: z.string().trim(),
  status: z.enum(["available", "building", "busy", "offline"]),
  statusLabel: z.string().trim(),
  showLiveClock: z.boolean(),
  publicProfileVisible: z.boolean(),
  twoFactorEnabled: z.boolean(),
  emailNotifications: z.boolean(),
  socials: profileSocialsSchema,
  techGroups: z.array(profileTechGroupSchema),
})

export type AdminProfileInput = z.infer<typeof adminProfileSchema>
