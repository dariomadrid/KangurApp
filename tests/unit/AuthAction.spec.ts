import { config, flushPromises, shallowMount } from '@vue/test-utils'
import AuthAction from '@/views/auth/AuthAction.vue'

config.global.renderStubDefaultSlot = true

const { replace, query, applyActionCode, verifyPasswordResetCode, confirmPasswordReset, reload, getIdToken, auth, getVerifiedDestination } = vi.hoisted(() => ({
  replace: vi.fn(),
  query: { value: {} as Record<string, string> },
  applyActionCode: vi.fn(),
  verifyPasswordResetCode: vi.fn(),
  confirmPasswordReset: vi.fn(),
  reload: vi.fn(),
  getIdToken: vi.fn(),
  auth: { currentUser: null as { emailVerified: boolean } | null },
  getVerifiedDestination: vi.fn()
}))

vi.mock('@ionic/vue', async () => {
  const ionic = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  const { onMounted } = await import('vue')
  return { ...ionic, onIonViewWillEnter: onMounted }
})
vi.mock('vue-router', () => ({
  useRoute: () => ({ get query() { return query.value } }),
  useRouter: () => ({ replace })
}))
vi.mock('firebase/auth', () => ({ applyActionCode, verifyPasswordResetCode, confirmPasswordReset, reload, getIdToken }))
vi.mock('@/services/firebase', () => ({ auth }))
vi.mock('@/services/auth.service', () => ({ default: { getVerifiedDestination } }))

const options = { global: { stubs: { AppLayout: { template: '<div><slot /></div>' } } } }

beforeEach(() => {
  vi.resetAllMocks()
  auth.currentUser = null
  applyActionCode.mockResolvedValue(undefined)
})

describe('auth action page', () => {
  it('rejects links without a valid mode or code', async () => {
    query.value = { mode: 'unknown' }
    const wrapper = shallowMount(AuthAction, options)
    await flushPromises()
    expect(wrapper.text()).toContain('Aquest enllaç no és vàlid')
    expect(applyActionCode).not.toHaveBeenCalled()
  })

  it('verifies the email and refreshes a signed-in user', async () => {
    query.value = { mode: 'verifyEmail', oobCode: 'code' }
    auth.currentUser = { emailVerified: true }
    getVerifiedDestination.mockResolvedValue('/nado')
    const wrapper = shallowMount(AuthAction, options)
    await flushPromises()
    expect(applyActionCode).toHaveBeenCalledWith(auth, 'code')
    expect(reload).toHaveBeenCalledWith(auth.currentUser)
    expect(getIdToken).toHaveBeenCalledWith(auth.currentUser, true)
    expect(wrapper.text()).toContain('Correu verificat correctament')
    await (wrapper.vm as any).goNext()
    expect(replace).toHaveBeenCalledWith('/nado')
  })

  it('explains expired links in Catalan', async () => {
    query.value = { mode: 'verifyEmail', oobCode: 'old' }
    applyActionCode.mockRejectedValueOnce({ code: 'auth/expired-action-code' })
    const wrapper = shallowMount(AuthAction, options)
    await flushPromises()
    expect(wrapper.text()).toContain('Aquest enllaç ha caducat')
  })

  it('resets the password only when both fields match', async () => {
    query.value = { mode: 'resetPassword', oobCode: 'code' }
    verifyPasswordResetCode.mockResolvedValue('user@example.test')
    confirmPasswordReset.mockResolvedValue(undefined)
    const wrapper = shallowMount(AuthAction, options)
    await flushPromises()
    const vm = wrapper.vm as any
    vm.password = 'secret1'
    vm.passwordConfirm = 'different'
    await vm.submitReset()
    expect(confirmPasswordReset).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('no coincideixen')
    vm.passwordConfirm = 'secret1'
    await vm.submitReset()
    expect(confirmPasswordReset).toHaveBeenCalledWith(auth, 'code', 'secret1')
    await flushPromises()
    expect(wrapper.text()).toContain('Contrasenya canviada correctament')
  })
})
