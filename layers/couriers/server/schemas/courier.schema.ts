import { z } from 'zod'
import { cityField, nameField, phoneField } from '~~/layers/core/server/schemas/common.schema'
import { isPublicHttpsUrl } from '../utils/publicUrl'

export const VEHICLES = ['BIKE', 'CAR', 'VAN'] as const
export const ID_TYPES = ['NIN', 'DRIVERS_LICENCE', 'VOTERS_CARD', 'PASSPORT'] as const

/** NIPOST courier licence number. Formats vary, so only the shape is checked; staff check the rest. */
const licenceField = (whose: string) =>
  z
    .string({ required_error: `Enter ${whose} NIPOST licence number` })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9/\-. ]{2,39}$/, `Enter ${whose} NIPOST licence number, as printed on the licence`)

export const applyCourierSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('INDIVIDUAL'),
    name: nameField('your name'),
    phone: phoneField('your'),
    city: cityField('working'),
    vehicle: z.enum(VEHICLES, { errorMap: () => ({ message: 'Choose your vehicle' }) }),
    idType: z.enum(ID_TYPES, { errorMap: () => ({ message: 'Choose your ID' }) }),
    idNumber: z
      .string({ required_error: 'Enter your ID number' })
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9][A-Z0-9\- ]{5,24}$/, 'Enter your ID number, as printed on the ID'),
    ridesFor: nameField('name of the company you ride for'),
    licenceNo: licenceField("your company's"),
  }),
  z.object({
    kind: z.literal('COMPANY'),
    name: nameField("company's name"),
    phone: phoneField("the company's"),
    city: cityField('working'),
    licenceNo: licenceField("the company's"),
    // Optional: without it, the company's riders get jobs on WhatsApp like anyone else.
    webhookUrl: z
      .string()
      .trim()
      .optional()
      .transform((v) => v || undefined)
      .refine((v) => v === undefined || isPublicHttpsUrl(v), { message: 'Enter a public https:// address' }),
  }),
])
export type ApplyCourierInput = z.infer<typeof applyCourierSchema>
