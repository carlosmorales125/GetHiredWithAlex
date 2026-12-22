import { z } from 'zod';
import { applicationQuestionSchema } from './application';
import { applyQuestionSchema } from './apply';
import type { PendingInterrupt } from './interrupts';
import { screenNameSchema } from './screen-context';

const optionSchema = z.strictObject({
  id: z.string().max(100),
  label: z.string().max(200),
  needsValue: z.enum(['text', 'resume', 'style']).optional(),
  choices: z
    .array(z.strictObject({ id: z.string().max(100), name: z.string().max(200).nullable() }))
    .max(50)
    .optional(),
});

const pendingSchema = z.strictObject({
  applicationId: z.uuid(),
  graph: z.enum(['application', 'apply']),
  kind: z.string().max(100),
  key: z.string().max(100),
  options: z.array(optionSchema).max(20),
  sensitive: z.boolean().optional(),
  question: z.union([applicationQuestionSchema, applyQuestionSchema]),
});

/**
 * What a request may refer to, built in main from the screen context, the interrupt API and the
 * queue, and read by the command graph in the worker. Ids and names only.
 */
export const commandContextSchema = z.strictObject({
  screen: screenNameSchema,
  applicationId: z.uuid().nullable(),
  pending: pendingSchema.nullable(),
  document: z.enum(['resume', 'letter']).nullable(),
  section: z.string().max(60).nullable(),
  queuePaused: z.boolean(),
  /** The open application has a tailored resume and letter (written, under review or approved). */
  hasDocuments: z.boolean().default(false),
  /** The applications a request may open: ids and job names only. */
  applications: z
    .array(
      z.strictObject({ id: z.uuid(), company: z.string().max(200), title: z.string().max(200) }),
    )
    .max(25)
    .default([]),
});
export type CommandContext = Omit<z.output<typeof commandContextSchema>, 'pending'> & {
  pending: PendingInterrupt | null;
};
