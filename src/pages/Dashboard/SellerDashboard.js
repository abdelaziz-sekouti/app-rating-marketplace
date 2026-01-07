
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'

export async function renderSellerDashboard() {
    // Fetch Open Requests (Global marketplace)
    const { data: openRequests } = await supabase
        .from('requests')
        .select('*, profiles(full_name)')
        .eq('status', 'open')
        .order('created_at', { ascending: false })

    const requests = openRequests || []

    constcontent = `
    <div>
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Marketplace - Open Requests</h2>
      
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        ${requests.length === 0 ? '<p class="text-gray-500 col-span-3">No open requests found.</p>' : ''}
        
        ${requests.map(req => `
            <div class="bg-white overflow-hidden shadow rounded-lg border border-gray-100 hover:shadow-md transition-shadow">
              <div class="p-5">
                <div class="flex items-center justify-between">
                     <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${req.price_tier === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}">
                        ${req.price_tier === 'premium' ? 'Premium €2.20' : 'Standard €1.10'}
                      </span>
                      <span class="text-xs text-gray-500">${new Date(req.created_at).toLocaleDateString()}</span>
                </div>
                <div class="mt-4">
                  <h3 class="text-lg font-medium text-gray-900 truncate" title="${req.title}">${req.title}</h3>
                  <p class="mt-1 text-sm text-gray-500 truncate">Service: ${req.service_type}</p>
                   <p class="mt-2 text-sm text-gray-600 line-clamp-3">${req.description || 'No description provided.'}</p>
                </div>
                <div class="mt-6">
                  <a href="#/offers/new?request_id=${req.id}" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                    Make Offer
                  </a>
                </div>
              </div>
            </div>
        `).join('')}
      </div>
    </div>
  `
    return renderDashboardLayout(content, 'browse_requests') // Need to update layout to handle seller tabs
}
