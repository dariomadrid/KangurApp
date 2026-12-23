import { flushPromises, shallowMount } from '@vue/test-utils'
import AboutPage from '@/views/profile/AboutPage.vue'
import { version as webVersion } from '../../package.json'

const { isNativePlatform, getInfo } = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  getInfo: vi.fn()
}))

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform } }))
vi.mock('@capacitor/app', () => ({ App: { getInfo } }))

const options = {
  global: {
    stubs: { AppLayout: { template: '<div><slot /></div>' } }
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

it('shows the web version and build date in a browser', async () => {
  isNativePlatform.mockReturnValue(false)
  const wrapper = shallowMount(AboutPage, options)
  await flushPromises()

  expect(wrapper.text()).toContain(`Versió web${webVersion}`)
  const date = wrapper.get('time')
  expect(Number.isNaN(Date.parse(date.attributes('datetime')))).toBe(false)
  expect(date.text()).not.toBe('')
  expect(getInfo).not.toHaveBeenCalled()
  wrapper.unmount()
})

it('shows the installed native app version', async () => {
  isNativePlatform.mockReturnValue(true)
  getInfo.mockResolvedValue({ version: '2.3.4' })
  const wrapper = shallowMount(AboutPage, options)
  await flushPromises()

  expect(wrapper.text()).toContain('Versió2.3.4')
  wrapper.unmount()
})

it('reports when the native version cannot be read', async () => {
  isNativePlatform.mockReturnValue(true)
  getInfo.mockRejectedValue(new Error('Unavailable'))
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const wrapper = shallowMount(AboutPage, options)
  await flushPromises()

  expect(wrapper.text()).toContain('No disponible')
  expect(error).toHaveBeenCalled()
  wrapper.unmount()
  error.mockRestore()
})
