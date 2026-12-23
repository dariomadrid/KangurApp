import { config, flushPromises, shallowMount } from '@vue/test-utils'
import Cangurs from '@/views/onboarding/Cangurs.vue'
import PregFinals from '@/views/onboarding/PregFinals.vue'
import HomePage from '@/views/session/HomePage.vue'
import Cronometre from '@/views/session/Cronometre.vue'

const { push, replace, getDocs, addDoc, updateDoc } = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  getDocs: vi.fn(),
  addDoc: vi.fn(),
  updateDoc: vi.fn()
}))

config.global.renderStubDefaultSlot = true

vi.mock('@ionic/vue', async () => {
  const ionic = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  const { onMounted } = await import('vue')
  return { ...ionic, onIonViewWillEnter: onMounted }
})
vi.mock('vue-router', () => ({ useRouter: () => ({ push, replace }) }))
vi.mock('@/services/firebase', () => ({ auth: { currentUser: { uid: 'user', emailVerified: true } }, db: {} }))
vi.mock('firebase/auth', () => ({ getIdToken: vi.fn().mockResolvedValue('token') }))
vi.mock('@/services/offline.service', () => ({ default: { processQueue: vi.fn().mockResolvedValue(undefined), addPending: vi.fn() } }))
vi.mock('@/services/auth.service', () => ({ default: { logout: vi.fn().mockResolvedValue(undefined) } }))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  doc: vi.fn((_db, ...path: string[]) => path.join('/')),
  getDocs,
  addDoc,
  updateDoc,
  serverTimestamp: vi.fn(() => 'server-time')
}))

const options = {
  global: {
    stubs: {
      AppLayout: { template: '<div><slot /><slot name="footer" /></div>' }
    }
  }
}

beforeEach(() => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key)
  })
  vi.clearAllMocks()
  getDocs.mockResolvedValue({ docs: [] })
  addDoc.mockResolvedValue({ id: 'one' })
  updateDoc.mockResolvedValue(undefined)
})

describe('registration cangurs', () => {
  it('prevents continuing until a cangur is added', async () => {
    const wrapper = shallowMount(Cangurs, options)
    await flushPromises()
    const vm = wrapper.vm as any
    const continueButton = wrapper.findAll('ion-button-stub').find(button => button.text().includes('Continuar'))!

    expect(continueButton.attributes('disabled')).toBe('true')
    expect(wrapper.text()).toContain('Afegeix almenys un cangur')
    await vm.guardarCangurs()
    expect(push).not.toHaveBeenCalled()

    vm.nouCangur = 'Anna'
    vm.nouParentesc = 'mare'
    await vm.afegirCangur()
    await wrapper.vm.$nextTick()
    expect(continueButton.attributes('disabled')).toBe('false')
    await vm.eliminarCangur(0)
    await wrapper.vm.$nextTick()
    expect(continueButton.attributes('disabled')).toBe('true')
    expect(JSON.parse(localStorage.getItem('localCangurs')!)).toEqual([])
    vm.nouCangur = 'Anna'
    vm.nouParentesc = 'mare'
    await vm.afegirCangur()
    await vm.guardarCangurs()
    expect(push).toHaveBeenCalledWith('/preguntes-finals')
  })

  it('does not finish without an active cangur and permits a valid registration', async () => {
    localStorage.setItem('localCangurs', JSON.stringify([{ id: 'one', nom: 'Anna', eliminado: true }]))
    const wrapper = shallowMount(PregFinals, options)
    await flushPromises()
    const vm = wrapper.vm as any
    vm.fetImmediat = 'no'
    await wrapper.vm.$nextTick()

    const finishButton = wrapper.findAll('ion-button-stub').find(button => button.text().includes('Finalitzar registre'))!
    expect(finishButton.attributes('disabled')).toBe('true')
    vm.finishRegister()
    await vm.confirmFinish()
    expect(vm.showSummaryModal).toBe(false)
    expect(updateDoc).not.toHaveBeenCalled()
    expect(replace).not.toHaveBeenCalled()

    vm.userSummary.cangurs = [{ id: 'one', nom: 'Anna', parentesc: 'mare' }]
    await wrapper.vm.$nextTick()
    expect(finishButton.attributes('disabled')).toBe('false')
    vm.finishRegister()
    expect(vm.showSummaryModal).toBe(true)
    await vm.confirmFinish()
    expect(updateDoc).toHaveBeenCalledWith('users/user', {
      pellAmbPellImmediat: 'no',
      tempsPellAmbPellImmediat: 0,
      setupCompletat: true,
      dataRegistreFinalitzat: 'server-time'
    })
    expect(replace).toHaveBeenCalledWith('/login')
  })

  it('keeps the summary open when Firestore rejects registration', async () => {
    localStorage.setItem('localCangurs', JSON.stringify([{ id: 'one', nom: 'Anna', parentesc: 'mare' }]))
    updateDoc.mockRejectedValueOnce(new Error('Missing or insufficient permissions.'))
    const wrapper = shallowMount(PregFinals, options)
    await flushPromises()
    const vm = wrapper.vm as any
    vm.fetImmediat = 'no'
    vm.finishRegister()
    await vm.confirmFinish()
    expect(vm.showSummaryModal).toBe(true)
    expect(replace).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Missing or insufficient permissions')
    wrapper.unmount()
  })
})

describe('home start button', () => {
  it('explains why starting is disabled only when there are no cangurs', async () => {
    const empty = shallowMount(HomePage, options)
    await flushPromises()
    expect(empty.text()).toContain("Has d'afegir almenys un cangur")
    expect(empty.find('ion-button-stub.big-button').attributes('disabled')).toBe('true')
    empty.unmount()

    getDocs.mockResolvedValue({ docs: [{ id: 'one', data: () => ({ name: 'Anna' }) }] })
    const populated = shallowMount(HomePage, options)
    await flushPromises()
    expect(populated.text()).not.toContain("Has d'afegir almenys un cangur")
    expect(populated.find('ion-button-stub.big-button').attributes('disabled')).toBe('false')
  })

  it('explains the disabled timer button when there are no cangurs', async () => {
    const wrapper = shallowMount(Cronometre, options)
    await flushPromises()
    expect(wrapper.text()).toContain("Has d'afegir almenys un cangur")
    const startButton = wrapper.findAll('ion-button-stub').find(button => button.text() === 'Iniciar')!
    expect(startButton.attributes('disabled')).toBe('true')
    wrapper.unmount()
  })

  it('keeps the same footer when starting the timer', async () => {
    getDocs
      .mockResolvedValueOnce({ docs: [{ id: 'one', data: () => ({ name: 'Anna' }) }] })
      .mockResolvedValueOnce({ docs: [{ data: () => ({ missatge: 'Missatge de prova' }) }] })
    const wrapper = shallowMount(Cronometre, options)
    await flushPromises()

    const footer = wrapper.find('ion-footer-stub')
    const startButton = wrapper.findAll('ion-button-stub').find(button => button.text() === 'Iniciar')!
    await startButton.trigger('click')

    expect(wrapper.find('ion-footer-stub').element).toBe(footer.element)
    expect(footer.find('ion-grid-stub').classes()).toContain('guide-hidden')
    expect(footer.text()).toContain('Missatge de prova')
    wrapper.unmount()
  })

  it('counts elapsed time while suspended and saves the time when stopped', async () => {
    getDocs
      .mockResolvedValueOnce({ docs: [{ id: 'one', data: () => ({ name: 'Anna' }) }] })
      .mockResolvedValueOnce({ docs: [{ data: () => ({ missatge: 'Missatge de prova' }) }] })
    const wrapper = shallowMount(Cronometre, options)
    await flushPromises()
    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start + 1)
    const visible = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)

    await wrapper.findAll('ion-button-stub').find(button => button.text() === 'Iniciar')!.trigger('click')
    clock.mockReturnValue(start + 125801)
    document.dispatchEvent(new Event('visibilitychange'))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.crono-time').text()).toBe('00:02:05')

    clock.mockReturnValue(start + 137401)
    await wrapper.findAll('ion-button-stub').find(button => button.text() === 'Aturar')!.trigger('click')
    expect(localStorage.getItem('lastCronoTemps')).toBe('137')
    expect(push).toHaveBeenCalledWith({ path: '/guardarCrono', query: { temps: '137' } })

    wrapper.unmount()
    clock.mockRestore()
    visible.mockRestore()
  })

  it('refreshes elapsed time on focus and starts a new session from zero', async () => {
    getDocs
      .mockResolvedValueOnce({ docs: [{ id: 'one', data: () => ({ name: 'Anna' }) }] })
      .mockResolvedValueOnce({ docs: [{ data: () => ({ missatge: 'Missatge de prova' }) }] })
    const wrapper = shallowMount(Cronometre, options)
    await flushPromises()
    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start + 1)

    await wrapper.findAll('ion-button-stub').find(button => button.text() === 'Iniciar')!.trigger('click')
    clock.mockReturnValue(start + 10001)
    window.dispatchEvent(new Event('focus'))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.crono-time').text()).toBe('00:00:10')
    await wrapper.findAll('ion-button-stub').find(button => button.text() === 'Aturar')!.trigger('click')

    await wrapper.findAll('ion-button-stub').find(button => button.text() === 'Iniciar')!.trigger('click')
    clock.mockReturnValue(start + 12501)
    window.dispatchEvent(new Event('focus'))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.crono-time').text()).toBe('00:00:02')

    wrapper.unmount()
    clock.mockRestore()
  })
})
