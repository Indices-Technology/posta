import { describe, expect, it } from 'vitest'
import { bookSchema, receiveSchema } from '../shipment.schema'

const party = { name: 'Ada', street1: '1 Rayfield Rd', city: 'Jos', state: 'Plateau', phone: '08030000000' }
const book = { clientRef: '255', carrierId: 'gig', origin: party, destination: party, parcel: { weightKg: 1 }, declaredValueMinor: 0, settlementMode: 'ESCROW_POD' }

describe('Posta centre drop-off', () => {
  it('a centre booking names the centre', () => {
    expect(bookSchema.safeParse({ ...book, mode: 'centre' }).success).toBe(false)
    expect(bookSchema.safeParse({ ...book, mode: 'centre', centreId: '2f1c6c1e-6a52-4d77-9a43-0b5c3f6d8e11' }).success).toBe(true)
    expect(bookSchema.safeParse(book).success).toBe(true) // pickup still needs no centre
  })

  it('the counter code is accepted however it is typed', () => {
    for (const typed of ['PST-7K3Q9X', 'pst-7k3q9x', '7k3q9x', 'PST7K3Q9X', ' 7K3 Q9X ']) {
      expect(receiveSchema.parse({ code: typed }).code).toBe('PST-7K3Q9X')
    }
    expect(receiveSchema.safeParse({ code: 'PST-12' }).success).toBe(false)
  })
})
