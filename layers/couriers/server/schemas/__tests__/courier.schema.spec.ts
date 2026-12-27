import { describe, expect, it } from 'vitest'
import { applyCourierSchema } from '../courier.schema'

const rider = {
  kind: 'INDIVIDUAL',
  name: 'Musa Bello',
  phone: '0803 000 0000',
  city: 'Jos',
  vehicle: 'BIKE',
  idType: 'NIN',
  idNumber: '12345678901',
  ridesFor: 'Plateau Express',
  licenceNo: 'ncrd/cl/123',
}

describe('courier applications', () => {
  it('a rider needs an ID and a licensed company', () => {
    expect(applyCourierSchema.safeParse(rider).success).toBe(true)
    for (const k of ['idType', 'idNumber', 'ridesFor', 'licenceNo']) {
      expect(applyCourierSchema.safeParse({ ...rider, [k]: undefined }).success).toBe(false)
    }
  })

  it('a company needs its own licence', () => {
    const co = { kind: 'COMPANY', name: 'Plateau Express', phone: '0803 000 0000', city: 'Jos' }
    expect(applyCourierSchema.safeParse(co).success).toBe(false)
    const ok = applyCourierSchema.parse({ ...co, licenceNo: ' ncrd/cl/123 ' })
    expect(ok.licenceNo).toBe('NCRD/CL/123')
  })

  it('refuses junk in the licence and ID', () => {
    expect(applyCourierSchema.safeParse({ ...rider, licenceNo: '<x>' }).success).toBe(false)
    expect(applyCourierSchema.safeParse({ ...rider, idNumber: '12' }).success).toBe(false)
  })
})
