// POST /api/centres/receive { code } — a seller handed in their parcel; Posta books the carrier.
import { receiveSchema } from '~~/layers/shipping/server/schemas/shipment.schema'
import { shipmentService } from '~~/layers/shipping/server/services/shipment.service'

export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  rateLimit(`user:${user.id}:receive`, 60, 60_000)
  const { code } = receiveSchema.parse(await readBody(event))
  return shipmentService.receive(user, code)
})
