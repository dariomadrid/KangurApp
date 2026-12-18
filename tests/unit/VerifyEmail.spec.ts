import { flushPromises, shallowMount } from '@vue/test-utils'
import VerifyEmail from '@/views/auth/VerifyEmail.vue'

const { sendVerificationEmail, refreshEmailVerification, replace } = vi.hoisted(() => ({
  sendVerificationEmail: vi.fn(),
  refreshEmailVerification: vi.fn(),
  replace: vi.fn()
}))
vi.mock('@ionic/vue', async () => {
  const ionic = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  const { onMounted } = await import('vue')
  return { ...ionic, onIonViewWillEnter: onMounted, onIonViewDidLeave: vi.fn() }
})
vi.mock('vue-router', () => ({ useRouter: () => ({ replace }) }))
vi.mock('@/services/firebase', () => ({ auth: { currentUser: { uid: 'user', email: 'user@example.test', emailVerified: false } } }))
vi.mock('@/services/auth.service', () => ({
  default: { sendVerificationEmail, refreshEmailVerification, getVerifiedDestination: vi.fn().mockResolvedValue('/nado'), logout: vi.fn() }
}))
vi.mock('@/services/offline.service', () => ({ default: { processQueue: vi.fn() } }))

const options = { global: { renderStubDefaultSlot: true, stubs: { AppLayout: { template: '<div><slot /></div>' } } } }
beforeEach(() => {
  vi.clearAllMocks()
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value)
  })
  sendVerificationEmail.mockResolvedValue(undefined)
  refreshEmailVerification.mockResolvedValue(false)
})

it('sends the initial email and prevents immediate repeated sends', async () => {
  const wrapper = shallowMount(VerifyEmail, options)
  await flushPromises()
  expect(wrapper.text()).toContain('Correu de verificació enviat')
  const resend = wrapper.findAll('ion-button-stub')[1]
  expect(resend.attributes('disabled')).toBe('true')
  await resend.trigger('click')
  expect(sendVerificationEmail).toHaveBeenCalledTimes(1)
  wrapper.unmount()
})

it('does not navigate until verification is confirmed', async () => {
  const wrapper = shallowMount(VerifyEmail, options)
  await flushPromises()
  await wrapper.findAll('ion-button-stub')[0].trigger('click')
  await flushPromises()
  expect(wrapper.text()).toContain('encara no està verificat')
  expect(replace).not.toHaveBeenCalled()
  refreshEmailVerification.mockResolvedValueOnce(true)
  await wrapper.findAll('ion-button-stub')[0].trigger('click')
  await flushPromises()
  expect(replace).toHaveBeenCalledWith('/nado')
  wrapper.unmount()
})

it('shows send failures without a success message or cooldown', async () => {
  sendVerificationEmail.mockRejectedValueOnce(Object.assign(new Error('too many requests'), { code: 'auth/too-many-requests' }))
  const wrapper = shallowMount(VerifyEmail, options)
  await flushPromises()
  expect(wrapper.text()).toContain('Massa intents')
  expect(wrapper.text()).not.toContain('Correu de verificació enviat')
  expect(wrapper.findAll('ion-button-stub')[1].attributes('disabled')).toBe('false')
  wrapper.unmount()
})
