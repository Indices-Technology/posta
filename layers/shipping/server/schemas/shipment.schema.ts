import { z } from 'zod'
import { address, kobo } from './quote.schema'

/** Who to deliver to and from: a name and phone are required, the rider calls them. */
const party = address.extend({
  name: z.string().trim().min(1, 'name is required').max(120),
  street1: z.string().trim().min(1, 'street1 is required').max(200),
  phone: z.string().trim().min(7, 'phone is required').max(30),
})

export const bookSchema = z.object({
  /** The client's own id (MarketX: order id). Booking twice with it returns the same shipment. */
  clientRef: z.string().trim().min(1).max(64),
  /** Only carriers Posta can book today. */
  carrierId: z.enum(['gig']),
  /**
   * pickup: the carrier collects. dropoff: the sender takes it to a GIG centre (GIG returns a counter code).
   * centre: the sender takes it to a Posta centre (GET /v1/centres); the centre hands it to the carrier.
   */
  mode: z.enum(['pickup', 'dropoff', 'centre']).default('pickup'),
  /** dropoff only: the GIG centre the sender chose; omit for the nearest one. */
  dropoffCentreId: z.number().int().positive().optional(),
  /** centre only: the Posta centre the sender chose. */
  centreId: z.string().uuid().optional(),
  origin: party,
  destination: party,
  parcel: z.object({ weightKg: z.number().positive().max(200) }),
  declaredValueMinor: kobo,
  /** ESCROW_POD: paid online. CARRIER_COD: the carrier collects cash on delivery. */
  settlementMode: z.enum(['ESCROW_POD', 'CARRIER_COD']),
}).refine((b) => b.mode !== 'centre' || !!b.centreId, { message: 'Choose the Posta centre', path: ['centreId'] })
export type BookInput = z.infer<typeof bookSchema>

export const waybillSchema = z.object({ waybill: z.string().trim().min(3).max(40) })

export const TRACKING_STATUSES = ['PRE_TRANSIT', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RETURNED', 'FAILURE'] as const
export const simulateSchema = z.object({ status: z.enum(TRACKING_STATUSES) })

/** A centre typing the code the seller shows at the counter. With or without the PST- prefix. */
export const receiveSchema = z.object({
  code: z
    .string({ required_error: 'Enter the code the seller shows you' })
    .trim()
    .toUpperCase()
    .transform((c) => {
      const bare = c.replace(/[\s-]/g, '')
      return `PST-${bare.length === 9 && bare.startsWith('PST') ? bare.slice(3) : bare}`
    })
    .refine((c) => /^PST-[2-9A-Z]{6}$/.test(c), 'Enter the 6-character code, like PST-7K3Q9X'),
})
