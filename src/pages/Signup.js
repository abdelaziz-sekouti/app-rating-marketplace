
import { signUp } from '../lib/auth.js'

export function renderSignup() {
    return `
    <div class="min-h-[calc(100vh-4rem)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gray-50">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Create your account
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Already have an account?
          <a href="#/login" class="font-medium text-primary hover:text-primary-hover">
            Sign in
          </a>
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form class="space-y-6" id="signup-form">
            <div>
              <label for="full-name" class="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <div class="mt-1">
                <input id="full-name" name="full-name" type="text" autocomplete="name" required class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
              </div>
            </div>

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
                <input id="password" name="password" type="password" autocomplete="new-password" required class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Account Type</label>
              <div class="mt-2 flex items-center space-x-6">
                <div class="flex items-center">
                  <input id="role-buyer" name="role" type="radio" value="buyer" checked class="focus:ring-primary h-4 w-4 text-primary border-gray-300">
                  <label for="role-buyer" class="ml-2 block text-sm text-gray-700">
                    Buyer
                  </label>
                </div>
                <div class="flex items-center">
                  <input id="role-seller" name="role" type="radio" value="seller" class="focus:ring-primary h-4 w-4 text-primary border-gray-300">
                  <label for="role-seller" class="ml-2 block text-sm text-gray-700">
                    Seller
                  </label>
                </div>
              </div>
            </div>

            </div>
            
            <div class="mt-4">
               <div class="cf-turnstile" data-sitekey="0x4AAAAAAABcdefg12345"></div>
            </div>

            <div>
              <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                Sign up
              </button>
            </div>
          </form>
          <div id="error-message" class="mt-4 text-center text-red-600 text-sm hidden"></div>
          <div id="success-message" class="mt-4 text-center text-green-600 text-sm hidden">
            Account created! Please check your email to confirm.
          </div>
        </div>
      </div>
    </div>
  `
}

export function setupSignupListeners() {
    const form = document.getElementById('signup-form')
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault()
            const fullName = document.getElementById('full-name').value
            const email = form.email.value
            const password = form.password.value
            const role = document.querySelector('input[name="role"]:checked').value

            const errorMessage = document.getElementById('error-message')
            const successMessage = document.getElementById('success-message')

            errorMessage.classList.add('hidden')
            successMessage.classList.add('hidden')

            const { data, error } = await signUp(email, password, fullName, role)

            if (error) {
                errorMessage.textContent = error.message
                errorMessage.classList.remove('hidden')
            } else {
                successMessage.classList.remove('hidden')
                form.reset()
            }
        })
    }
}
