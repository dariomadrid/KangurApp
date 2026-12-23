import { mount, shallowMount } from '@vue/test-utils'
import Login from '@/views/auth/UserLogin.vue'
import authService from '@/services/auth.service'

vi.mock('@/services/auth.service', () => ({
  default: { login: vi.fn() }
}))

describe('Login.vue', () => {
  it('shows a toast when credentials are incorrect', async () => {
    // @ts-ignore
    authService.login.mockRejectedValue(new Error('invalid'))

    const wrapper = mount(Login)

    // set fields and trigger login
    // @ts-ignore
    wrapper.vm.email = 'a@b.com'
    // @ts-ignore
    wrapper.vm.password = 'wrong'

    // Call the login method directly
    // @ts-ignore
    await wrapper.vm.Login()

    // Check that toast was shown
    // @ts-ignore
    expect(wrapper.vm.showToast).toBe(true)
    // @ts-ignore
    expect(wrapper.vm.toastMessage).toBe('Credencials incorrectes.')
  })

  it('reveals the password only while a pointer is held', async () => {
    const wrapper = shallowMount(Login, {
      global: {
        renderStubDefaultSlot: true,
        stubs: { AppLayout: { template: '<div><slot /></div>' } }
      }
    })
    const password = wrapper.findAll('ion-input-stub')[1]
    const reveal = wrapper.get('button.password-reveal')
    Object.defineProperty(reveal.element, 'setPointerCapture', { value: vi.fn() })

    expect(password.attributes('type')).toBe('password')
    await reveal.trigger('pointerdown', { button: 0, pointerId: 1 })
    expect(password.attributes('type')).toBe('text')
    await reveal.trigger('pointerup', { button: 0, pointerId: 1 })
    expect(password.attributes('type')).toBe('password')

    await reveal.trigger('pointerdown', { button: 0, pointerId: 1 })
    await reveal.trigger('pointercancel', { pointerId: 1 })
    expect(password.attributes('type')).toBe('password')

    await reveal.trigger('pointerdown', { button: 0, pointerId: 1 })
    await reveal.trigger('lostpointercapture', { pointerId: 1 })
    expect(password.attributes('type')).toBe('password')
    wrapper.unmount()
  })

  it('reveals the password with the keyboard and hides it on release or focus loss', async () => {
    const wrapper = shallowMount(Login, {
      global: {
        renderStubDefaultSlot: true,
        stubs: { AppLayout: { template: '<div><slot /></div>' } }
      }
    })
    const password = wrapper.findAll('ion-input-stub')[1]
    const reveal = wrapper.get('button.password-reveal')
    vi.mocked(authService.login).mockClear()

    await reveal.trigger('keydown', { key: 'Enter' })
    expect(password.attributes('type')).toBe('text')
    await reveal.trigger('keyup', { key: 'Enter' })
    expect(password.attributes('type')).toBe('password')
    expect(authService.login).not.toHaveBeenCalled()

    await reveal.trigger('keydown', { key: ' ' })
    expect(password.attributes('type')).toBe('text')
    await reveal.trigger('blur')
    expect(password.attributes('type')).toBe('password')

    await reveal.trigger('keydown', { key: ' ' })
    window.dispatchEvent(new Event('blur'))
    await wrapper.vm.$nextTick()
    expect(password.attributes('type')).toBe('password')
    wrapper.unmount()
  })
})
