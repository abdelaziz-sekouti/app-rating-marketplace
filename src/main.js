// import './styles/index.css' // CSS loaded via CDN in index.html
import { renderNavbar, setupNavbarListeners } from './components/Navbar.js'
import { renderLogin, setupLoginListeners } from './pages/Login.js'
import { renderSignup, setupSignupListeners } from './pages/Signup.js'


import { renderBuyerDashboard } from './pages/Dashboard/BuyerDashboard.js'
import { renderSellerDashboard } from './pages/Dashboard/SellerDashboard.js'
import { renderCreateRequest, setupCreateRequestListeners } from './pages/Dashboard/CreateRequest.js'
import { renderMyRequests } from './pages/Dashboard/MyRequests.js'

import { renderSubmitOffer, setupSubmitOfferListeners } from './pages/Dashboard/SubmitOffer.js'

import { renderMyOffers } from './pages/Dashboard/MyOffers.js'
import { renderRequestDetail, setupRequestDetailListeners } from './pages/Dashboard/RequestDetail.js'
import { renderChat, setupChatListeners } from './pages/Dashboard/Chat.js'
import { renderVerification, setupVerificationListeners } from './pages/Dashboard/Verification.js'
import { renderAdminDashboard, setupAdminListeners } from './pages/Dashboard/AdminDashboard.js'
import { getUser, getProfile } from './lib/auth.js'

const app = document.querySelector('#app')

// Simple Router
const routes = {
  '/': renderHome,
  '/login': renderLogin,
  '/signup': renderSignup,
  '/dashboard': renderDashboardOrchestrator, // Logic to decide buyer vs seller
  '/requests/create': renderCreateRequest,
  '/requests': renderMyRequests,
  '/offers/new': renderSubmitOffer,
  '/offers': renderMyOffers,
  '/chat': renderChat,
  '/verification': renderVerification,
  '/admin': renderAdminDashboard
}



async function renderDashboardOrchestrator() {
  const user = await getUser()
  if (!user) {
    window.location.hash = '#/login'
    return renderLogin()
  }
  const { data: profile } = await getProfile(user.id)

  // Check if redirecting to Admin
  if (profile?.role === 'admin') {
    window.location.hash = '#/admin'
    return renderAdminDashboard()
  }

  if (profile?.role === 'seller') {
    return renderSellerDashboard()
  } else {
    return renderBuyerDashboard()
  }
}

async function router() {
  const path = window.location.hash.slice(1).split('?')[0] || '/'

  // Basic route matching
  // TODO: better regex matching for IDs
  let pageRenderer = routes[path]
  let isDetail = false

  if (!pageRenderer) {
    if (path.startsWith('/requests/') && path !== '/requests/create') {
      // Handle ID route placeholder
      pageRenderer = renderRequestDetail
      isDetail = true
    } else {
      pageRenderer = renderNotFound
    }
  }

  // Render
  const navbarHtml = await renderNavbar()

  app.innerHTML = `
    <div class="min-h-screen bg-gray-50 font-sans text-slate-900">
      ${navbarHtml}
      <main id="main-content">
        ${await pageRenderer()}
      </main>
    </div>
  `

  // Attach Listeners
  setupNavbarListeners()
  if (path === '/login') setupLoginListeners()
  if (path === '/signup') setupSignupListeners()
  if (path === '/requests/create') setupCreateRequestListeners()
  if (path === '/offers/new') setupSubmitOfferListeners()
  if (path === '/chat') setupChatListeners()
  if (path === '/verification') setupVerificationListeners()
  if (path === '/admin') setupAdminListeners()
  if (isDetail) setupRequestDetailListeners()
}




// Page Components (Placeholder for now)
function renderHome() {
  return `
    <div class="relative overflow-hidden bg-white">
      <div class="mx-auto max-w-7xl">
        <div class="relative z-10 bg-white pb-8 sm:pb-16 md:pb-20 lg:w-full lg:max-w-2xl lg:pb-28 xl:pb-32">
          <main class="mx-auto mt-10 max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
            <div class="sm:text-center lg:text-left">
              <h1 class="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
                <span class="block xl:inline">Secure Escrow for</span>
                <span class="block text-primary xl:inline">App Ratings & Reviews</span>
              </h1>
              <p class="mt-3 text-base text-gray-500 sm:mx-auto sm:mt-5 sm:max-w-xl sm:text-lg md:mt-5 md:text-xl lg:mx-0">
                A verified marketplace connecting app developers with real users. 
                Secure payments, verified sellers, and strict quality control.
              </p>
              <div class="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                <div class="rounded-md shadow">
                  <a href="#/signup" class="flex w-full items-center justify-center rounded-md border border-transparent bg-primary px-8 py-3 text-base font-medium text-white hover:bg-primary-hover md:py-4 md:px-10 md:text-lg">
                    Get Started
                  </a>
                </div>
                <div class="mt-3 sm:mt-0 sm:ml-3">
                  <a href="#/login" class="flex w-full items-center justify-center rounded-md border border-transparent bg-primary-100 px-8 py-3 text-base font-medium text-primary-700 hover:bg-primary-200 md:py-4 md:px-10 md:text-lg">
                    Log In
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      <div class="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-gray-50 flex items-center justify-center">
         <div class="text-gray-300 text-6xl font-bold p-10">RateMarket</div>
      </div>
    </div>
  `
}

function renderDashboard() {
  return `
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
          <p class="text-gray-500 text-xl">Dashboard content coming soon...</p>
        </div>
      </div>
    </div>
  `
}

function renderNotFound() {
  return `<div class="p-10 text-center text-xl">404 - Page Not Found</div>`
}

// Init
window.addEventListener('hashchange', router)
window.addEventListener('load', router)
