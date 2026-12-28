import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const deleteAvatarPayloadSchema = z.object({
  storageKey: z.string().min(1),
});

export class DeleteAvatarPayload extends createZodDto(
  deleteAvatarPayloadSchema,
) {}
