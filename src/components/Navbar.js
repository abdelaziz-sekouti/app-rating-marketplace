
import { getUser, signOut } from '../lib/auth.js'

export async function renderNavbar() {
  const user = await getUser()

  return `
    <nav class="bg-white shadow-sm border-b border-gray-100 relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex">
            <div class="flex-shrink-0 flex items-center cursor-pointer" onclick="window.location.hash = ''">
              <span class="text-2xl font-bold text-primary">RateMarket</span>
            </div>
            <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
              <a href="#/dashboard" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                Dashboard
              </a>
              <a href="#/requests" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                Requests
              </a>
            </div>
          </div>
          <div class="flex items-center">
             <!-- Mobile menu button -->
            <button id="mobile-menu-btn" type="button" class="sm:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary" aria-expanded="false">
              <span class="sr-only">Open main menu</span>
              <svg class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            ${user ? `
              <div class="hidden sm:flex items-center space-x-4">
                <span class="text-sm text-gray-700">${user.email}</span>
                <button id="logout-btn" class="text-sm text-gray-500 hover:text-gray-900 border border-gray-200 px-3 py-1 rounded">Sign out</button>
              </div>
            ` : `
              <div class="hidden sm:flex items-center space-x-4">
                <a href="#/login" class="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">Log in</a>
                <a href="#/signup" class="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition-colors">Sign up</a>
              </div>
            `}
          </div>
        </div>
      </div>

      <!-- Mobile menu, show/hide based on menu state. -->
      <div id="mobile-menu" class="hidden sm:hidden absolute top-16 left-0 right-0 bg-white shadow-lg border-t border-gray-100 z-50">
        <div class="pt-2 pb-3 space-y-1">
          <a href="#/dashboard" class="bg-primary-50 border-primary-500 text-primary-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Dashboard</a>
          <a href="#/requests" class="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Requests</a>
        </div>
        ${user ? `
        <div class="pt-4 pb-3 border-t border-gray-200">
          <div class="flex items-center px-4">
            <div class="flex-shrink-0">
               <div class="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">${user.email[0].toUpperCase()}</div>
            </div>
            <div class="ml-3">
              <div class="text-base font-medium text-gray-800">User</div>
              <div class="text-sm font-medium text-gray-500">${user.email}</div>
            </div>
          </div>
          <div class="mt-3 space-y-1">
            <button id="mobile-logout-btn" class="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100">Sign out</button>
          </div>
        </div>
        ` : `
         <div class="pt-4 pb-4 border-t border-gray-200">
             <div class="flex flex-col space-y-2 px-4">
                <a href="#/login" class="block text-center w-full px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Log in</a>
                <a href="#/signup" class="block text-center w-full px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover">Sign up</a>
             </div>
         </div>
        `}
      </div>
    </nav>
  `
}

export function setupNavbarListeners() {
  const logoutBtn = document.getElementById('logout-btn')
  const mobileLogoutBtn = document.getElementById('mobile-logout-btn')
  const mobileMenuBtn = document.getElementById('mobile-menu-btn')
  const mobileMenu = document.getElementById('mobile-menu')

  const handleLogout = async () => {
    await signOut()
    window.location.hash = ''
    window.location.reload()
  }

  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout)
  if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', handleLogout)

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden')
      if (isHidden) {
        mobileMenu.classList.remove('hidden')
      } else {
        mobileMenu.classList.add('hidden')
      }
    })
  }
}
