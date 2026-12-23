import { flushPromises, shallowMount } from '@vue/test-utils'
import GuardarCrono from '@/views/session/GuardarCrono.vue'

const { push, getDocs, addDoc, addPending, createToast, presentToast } = vi.hoisted(() => ({
  push: vi.fn(),
  getDocs: vi.fn(),
  addDoc: vi.fn(),
  addPending: vi.fn(),
  createToast: vi.fn(),
  presentToast: vi.fn()
}))

vi.mock('@ionic/vue', async () => {
  const ionic = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  const { onMounted } = await import('vue')
  return {
    ...ionic,
    onIonViewWillEnter: onMounted,
    toastController: { create: createToast }
  }
})
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
  useRoute: () => ({ query: {} })
}))
vi.mock('@/services/firebase', () => ({ auth: { currentUser: { uid: 'user' } }, db: {} }))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn((_db, ...path: string[]) => path.join('/')),
  getDocs,
  addDoc
}))
vi.mock('@/services/offline.service', () => ({ default: { addPending } }))

const options = {
  global: {
    renderStubDefaultSlot: true,
    stubs: { AppLayout: { template: '<div><slot /></div>' } }
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key)
  })
  localStorage.setItem('localCangurs', JSON.stringify([{ id: 'one', name: 'Anna' }]))
  getDocs.mockImplementation(async (path: string) => path.endsWith('/cangurs')
    ? { docs: [{ id: 'one', data: () => ({ name: 'Anna' }) }] }
    : { empty: true, docs: [] })
  addDoc.mockResolvedValue({ id: 'session' })
  push.mockResolvedValue(undefined)
  createToast.mockResolvedValue({ present: presentToast })
  presentToast.mockResolvedValue(undefined)
})

afterEach(() => vi.restoreAllMocks())

async function prepareSession() {
  const wrapper = shallowMount(GuardarCrono, options)
  await flushPromises()
  await wrapper.findAll('ion-button-stub').find(button => button.text() === 'Anna')!.trigger('click')
  wrapper.getComponent({ name: 'IonTextarea' }).vm.$emit('update:modelValue', 'Finalitzada')
  await wrapper.vm.$nextTick()
  return wrapper
}

it('shows the saved confirmation after returning home', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  const wrapper = await prepareSession()
  let finishNavigation!: () => void
  push.mockReturnValueOnce(new Promise<void>(resolve => { finishNavigation = resolve }))

  await wrapper.findAll('ion-button-stub').find(button => button.text().includes('Registrar'))!.trigger('click')
  await flushPromises()
  expect(addDoc).toHaveBeenCalledOnce()
  expect(push).toHaveBeenCalledWith('/HomePage')
  expect(createToast).not.toHaveBeenCalled()

  finishNavigation()
  await flushPromises()
  expect(createToast).toHaveBeenCalledWith(expect.objectContaining({
    message: 'Pell amb pell registrat',
    duration: 3000,
    color: 'primary'
  }))
  expect(presentToast).toHaveBeenCalledOnce()
  wrapper.unmount()
})

it('confirms when the session is queued offline', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  const wrapper = await prepareSession()
  await wrapper.findAll('ion-button-stub').find(button => button.text().includes('Registrar'))!.trigger('click')
  await flushPromises()

  expect(addPending).toHaveBeenCalledOnce()
  expect(addDoc).not.toHaveBeenCalled()
  expect(createToast).toHaveBeenCalledWith(expect.objectContaining({
    message: 'Guardat localment — s’enviarà quan hi hagi connexió'
  }))
  expect(presentToast).toHaveBeenCalledOnce()
  wrapper.unmount()
})

it('does not show a success confirmation when saving fails', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  addDoc.mockRejectedValueOnce(new Error('Error de desat'))
  const wrapper = await prepareSession()
  await wrapper.findAll('ion-button-stub').find(button => button.text().includes('Registrar'))!.trigger('click')
  await flushPromises()

  expect(push).not.toHaveBeenCalled()
  expect(createToast).not.toHaveBeenCalled()
  expect(wrapper.get('ion-toast-stub').attributes('message')).toContain('Error de desat')
  wrapper.unmount()
})
