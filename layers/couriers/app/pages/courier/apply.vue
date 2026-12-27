<script setup lang="ts">
// Apply as a courier (a person). One question per screen. The first screen says what we check,
// so nobody fills in four screens and then finds out they needed a licensed company.
definePageMeta({ layout: false })
useHead({ title: 'Deliver with Posta' })

const delivery = useDelivery()
const courier = useCourier()
const { data } = await useApiData('home', () => delivery.loadHome())
const cities = computed(() => data.value?.cities ?? [])

const VEHICLES = [
  { key: 'BIKE', label: 'Bike', icon: 'bike' },
  { key: 'CAR', label: 'Car', icon: 'car' },
  { key: 'VAN', label: 'Van', icon: 'van' },
] as const
const IDS = [
  { key: 'NIN', label: 'NIN' },
  { key: 'DRIVERS_LICENCE', label: "Driver's licence" },
  { key: 'VOTERS_CARD', label: "Voter's card" },
  { key: 'PASSPORT', label: 'Passport' },
] as const

const f = reactive({
  city: '',
  vehicle: '' as '' | 'BIKE' | 'CAR' | 'VAN',
  idType: '' as '' | (typeof IDS)[number]['key'],
  idNumber: '',
  ridesFor: '',
  licenceNo: '',
  name: data.value?.me.name ?? '',
  phone: data.value?.me.phone ?? '',
})
const phoneOk = (p: string) => /^\+?\d[\d\s]{9,15}$/.test(p.trim())
const steps = [
  { q: 'What you need', ok: () => true, fields: [] as string[] },
  { q: 'Which city do you work in?', ok: () => !!f.city, fields: ['city'] },
  { q: 'What do you ride?', ok: () => !!f.vehicle, fields: ['vehicle'] },
  { q: 'Your ID', ok: () => !!f.idType && f.idNumber.trim().length >= 6, fields: ['idType', 'idNumber'] },
  { q: 'The company you ride for', ok: () => f.ridesFor.trim().length > 1 && f.licenceNo.trim().length >= 3, fields: ['ridesFor', 'licenceNo'] },
  { q: 'Your name and phone', ok: () => f.name.trim().length > 1 && phoneOk(f.phone), fields: ['name', 'phone'] },
]
const i = ref(0)
const done = ref(false)
const { busy, error, field, run } = useSubmit()

async function next() {
  if (i.value < steps.length - 1) return void i.value++
  const res = await run(() =>
    courier.apply({
      kind: 'INDIVIDUAL',
      city: f.city,
      vehicle: f.vehicle as 'BIKE',
      idType: f.idType as 'NIN',
      idNumber: f.idNumber,
      ridesFor: f.ridesFor,
      licenceNo: f.licenceNo,
      name: f.name,
      phone: f.phone,
    }),
  )
  if (res) done.value = true
  else {
    const at = steps.findIndex((s) => s.fields.includes(field.value))
    if (at >= 0) i.value = at
  }
}
const goBack = useBack()
const back = () => (i.value ? i.value-- : goBack('/join'))
</script>

<template>
  <AppliedScreen v-if="done" what="courier" />
  <Wizard
    v-else
    :step="i + 1"
    :total="steps.length"
    :question="steps[i]!.q"
    :can-next="steps[i]!.ok()"
    :busy="busy"
    :error="error"
    :next-label="i === 0 ? 'I have both' : i === steps.length - 1 ? 'Apply' : 'Next'"
    @back="back"
    @next="next"
  >
    <template v-if="i === 0">
      <ul class="list">
        <li class="item" style="grid-template-columns: 52px 1fr">
          <span class="item-icon"><AppIcon name="check" /></span>
          <span><b>A government ID</b><span class="sub">NIN, driver's licence, voter's card or passport</span></span>
        </li>
        <li class="item" style="grid-template-columns: 52px 1fr">
          <span class="item-icon"><AppIcon name="company" /></span>
          <span><b>A courier company you ride for</b><span class="sub">It must have a NIPOST courier licence. You will need its licence number.</span></span>
        </li>
      </ul>
      <p class="small soft" style="margin-top: 16px">We check both with NIPOST before you get any jobs. No company yet? Ask a licensed courier company to take you on, then come back.</p>
    </template>

    <div v-else-if="i === 1" class="chips">
      <button v-for="c in cities" :key="c" type="button" class="chip" :class="{ on: f.city === c }" @click="f.city = c">{{ c }}</button>
    </div>

    <div v-else-if="i === 2" class="chips" style="grid-template-columns: repeat(3, 1fr)">
      <button v-for="v in VEHICLES" :key="v.key" type="button" class="chip tall" :class="{ on: f.vehicle === v.key }" @click="f.vehicle = v.key">
        <AppIcon :name="v.icon" style="font-size: 36px" />{{ v.label }}
      </button>
    </div>

    <template v-else-if="i === 3">
      <div class="chips" style="grid-template-columns: 1fr 1fr">
        <button v-for="d in IDS" :key="d.key" type="button" class="chip" :class="{ on: f.idType === d.key }" @click="f.idType = d.key">{{ d.label }}</button>
      </div>
      <input v-model="f.idNumber" class="big-input" placeholder="ID number" autocapitalize="characters" autocomplete="off" />
      <p class="small soft">Only Posta staff see this, to check it is you.</p>
    </template>

    <template v-else-if="i === 4">
      <input v-model="f.ridesFor" class="big-input" placeholder="Company name" />
      <input v-model="f.licenceNo" class="big-input" placeholder="Its NIPOST licence number" autocapitalize="characters" autocomplete="off" />
      <p class="small soft">Ask your company for it. It is printed on their NIPOST courier licence.</p>
    </template>

    <template v-else>
      <input v-model="f.name" class="big-input" placeholder="Your name, as on your ID" autocomplete="name" />
      <input v-model="f.phone" class="big-input" placeholder="Phone (WhatsApp)" type="tel" inputmode="tel" />
    </template>
  </Wizard>
</template>
