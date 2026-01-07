
import { signIn } from '../lib/auth.js'

export function renderLogin() {
  return `
    <div class="min-h-[calc(100vh-4rem)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gray-50">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Or
          <a href="#/signup" class="font-medium text-primary hover:text-primary-hover">
            create a new account
          </a>
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form class="space-y-6" id="login-form">
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <div class="mt-1">
                <input id="email" name="email" type="email" autocomplete="email" required class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
              </div>
            </div>

            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div class="mt-1">
                <input id="password" name="password" type="password" autocomplete="current-password" required class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="cf-turnstile" data-sitekey="0x4AAAAAAABcdefg12345"></div>
            </div>

            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <input id="remember-me" name="remember-me" type="checkbox" class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
                <label for="remember-me" class="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div class="text-sm">
                <a href="#" class="font-medium text-primary hover:text-primary-hover">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                Sign in
              </button>
            </div>
          </form>
          <div id="error-message" class="mt-4 text-center text-red-600 text-sm hidden"></div>
        </div>
      </div>
    </div>
  `
}

export function setupLoginListeners() {
  const form = document.getElementById('login-form')
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const email = form.email.value
      const password = form.password.value
      const errorMessage = document.getElementById('error-message')

      errorMessage.classList.add('hidden')
      errorMessage.textContent = ''

      const { data, error } = await signIn(email, password)

      if (error) {
        errorMessage.textContent = error.message
        errorMessage.classList.remove('hidden')
      } else {
        // Redirect to dashboard
        window.location.hash = '#/dashboard'
        window.location.reload()
      }
    })
  }
}
