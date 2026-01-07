
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'

export async function renderSubmitOffer() {
    const urlParams = new URL(window.location.hash.replace('#/offers/new', 'http://dummy.com')).searchParams
    const requestId = urlParams.get('request_id')

    if (!requestId) {
        return renderDashboardLayout('<div class="p-4 text-red-500">Request ID missing</div>', 'browse_requests')
    }

    // Fetch Request Details
    const { data: request } = await supabase
        .from('requests')
        .select('*')
        .eq('id', requestId)
        .single()

    if (!request) {
        return renderDashboardLayout('<div class="p-4 text-red-500">Request not found</div>', 'browse_requests')
    }

    const content = `
    <div class="max-w-2xl mx-auto">
      <div class="mb-6">
        <a href="#/dashboard" class="text-sm text-gray-500 hover:text-gray-900">&larr; Back to Requests</a>
      </div>
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Submit Offer</h1>
      <div class="bg-gray-50 p-4 rounded-md border border-gray-200 mb-6">
        <h3 class="text-sm font-medium text-gray-500">Requesting Service:</h3>
        <p class="text-lg font-medium text-gray-900">${request.title}</p>
        <p class="text-sm text-gray-600 mt-1">${request.description || 'No description'}</p>
        <div class="mt-2 text-primary font-bold">
            Payout: ${request.price_tier === 'premium' ? '€2.00 (approx)' : '€1.00 (approx)'} <span class="text-xs font-normal text-gray-500">(Platform fee deducted)</span>
        </div>
      </div>
      
      <form id="submit-offer-form" class="space-y-6">
        <input type="hidden" name="request_id" value="${requestId}">
        
        <div>
           <label class="block text-sm font-medium text-gray-700 mb-2">Confirm Availability</label>
           <div class="flex items-start">
             <div class="flex items-center h-5">
               <input id="confirm" name="confirm" type="checkbox" required class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded">
             </div>
             <div class="ml-3 text-sm">
               <label for="confirm" class="font-medium text-gray-700">I can complete this task within 24 hours.</label>
               <p class="text-gray-500">Failure to complete may result in negative feedback.</p>
             </div>
           </div>
        </div>

        <div class="pt-5">
          <div class="flex justify-end">
            <a href="#/dashboard" class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
              Cancel
            </a>
            <button type="submit" class="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
              Submit Offer
            </button>
          </div>
        </div>
      </form>
    </div>
  `

    return renderDashboardLayout(content, 'browse_requests')
}

export function setupSubmitOfferListeners() {
    const form = document.getElementById('submit-offer-form')
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault()
            const requestId = form.request_id.value

            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Create Offer
            const { error } = await supabase.from('offers').insert({
                request_id: requestId,
                seller_id: user.id,
                status: 'pending'
            })

            if (error) {
                alert('Error submitting offer: ' + error.message)
            } else {
                // Redirect to My Offers (to be implemented), for now dashboard
                alert('Offer submitted! The buyer will review it.')
                window.location.hash = '#/dashboard'
                window.location.reload() // Force reload to refresh lists
            }
        })
    }
}
