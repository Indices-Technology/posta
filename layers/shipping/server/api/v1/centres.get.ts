// GET /api/v1/centres?lat=&lng= (or ?city=): Posta centres a seller can take a parcel to, nearest
// first. Book one with mode "centre" and its id. Contract in docs/INTEGRATIONS.md §8.
import { z } from 'zod'
import { requireClient } from '../../utils/apiKey'
import { centresNear } from '~~/layers/delivery/server/services/booking.service'
import { hubRepository } from '~~/layers/hubs/server/repositories/hub.repository'

/** Further than this is not a drop-off, it is a trip. Same limit Posta's own parcels use. */
const MAX_KM = 60

const query = z.object({
  lat: z.coerce.number().min(4).max(14).optional(),
  lng: z.coerce.number().min(2.5).max(15).optional(),
  city: z.string().trim().min(2).max(40).optional(),
})

export default defineApiHandler(async (event) => {
  const client = requireClient(event)
  rateLimit(`client:${client}:centres`, 300, 60_000)
  const { lat, lng, city } = query.parse(getQuery(event))
  const hubs =
    lat != null && lng != null
      ? // By distance, not city name: a seller in 'Jos North' still finds the centre in 'Jos'.
        (await centresNear(lat, lng, { limit: 5 })).filter((h) => h.distanceKm <= MAX_KM)
      : (await hubRepository.listApproved()).filter((h) => !city || h.city.toLowerCase() === city.toLowerCase()).slice(0, 20)
  return {
    data: hubs.map((h) => ({
      id: h.id,
      name: h.name,
      city: h.city,
      postcode: h.postcode,
      address: h.address,
      hours: h.openingHours,
      phone: h.contactPhone,
      distanceKm: 'distanceKm' in h ? Math.round((h.distanceKm as number) * 10) / 10 : null,
    })),
  }
})
