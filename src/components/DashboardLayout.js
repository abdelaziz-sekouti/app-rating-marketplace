
// import { renderNavbar } from './Navbar.js' // Global navbar handled by main.js
import { getUser, getProfile } from '../lib/auth.js'

export async function renderDashboardLayout(content, activeTab = 'overview') {
    // const navbarHtml = await renderNavbar() 
    const user = await getUser()
    let profile = null
    if (user) {
        const { data } = await getProfile(user.id)
        profile = data
    }

    const isSeller = profile?.role === 'seller'

    const navLinks = !isSeller ? `
        <a href="#/dashboard" class="${activeTab === 'overview' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
            <svg class="${activeTab === 'overview' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Overview
        </a>
        <a href="#/requests/create" class="${activeTab === 'create_request' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
             <svg class="${activeTab === 'create_request' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            New Request
        </a>
        <a href="#/requests" class="${activeTab === 'my_requests' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
             <svg class="${activeTab === 'my_requests' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            My Requests
        </a>
    ` : `
        <a href="#/dashboard" class="${activeTab === 'browse_requests' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
             <svg class="${activeTab === 'browse_requests' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Browse Requests
        </a>
        <a href="#/offers" class="${activeTab === 'my_offers' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
            <svg class="${activeTab === 'my_offers' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            My Offers
        </a>
        <a href="#/verification" class="${activeTab === 'verification' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
             <svg class="${activeTab === 'verification' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Verification
        </a>
    `

    const commonLinks = `
        <a href="#/chats" class="${activeTab === 'chats' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-base md:text-sm font-medium rounded-md">
          <svg class="${activeTab === 'chats' ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'} mr-3 flex-shrink-0 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          Messages
        </a>
    `

    return `
    <div class="min-h-screen bg-gray-50 flex flex-col">
       
      <div class="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-col md:flex-row">
        <!-- Sidebar (Desktop) -->
        <div class="w-64 flex-shrink-0 pr-8 hidden md:block">
          <nav class="space-y-1">
            ${navLinks}
            ${commonLinks}
          </nav>
        </div>

        <!-- Mobile Navigation Stack -->
        <div class="md:hidden block mb-6">
            <nav class="flex flex-col space-y-2 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
             ${navLinks}
             ${commonLinks}
            </nav>
        </div>

        <!-- Main content -->
        <main class="flex-1 bg-white rounded-lg shadow min-h-[500px] p-6">
            ${content}
        </main>
      </div>
    </div>
  `
}

