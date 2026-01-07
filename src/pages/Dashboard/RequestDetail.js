
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'
import { getUser } from '../../lib/auth.js'

export async function renderRequestDetail() {
  const hash = window.location.hash
  // Extract ID from #/requests/:id
  // Assuming strict format for now
  const requestId = hash.split('/requests/')[1]

  if (!requestId) {
    return renderDashboardLayout('<div class="p-4 text-red-500">Invalid Request ID</div>', 'my_requests')
  }

  const user = await getUser()
  if (!user) return '<div class="p-4">Please log in</div>'

  // Fetch Request
  const { data: request, error } = await supabase
    .from('requests')
    .select('*, profiles(full_name)')
    .eq('id', requestId)
    .single()

  if (error || !request) {
    return renderDashboardLayout('<div class="p-4 text-red-500">Request not found</div>', 'my_requests')
  }

  const isBuyer = user.id === request.buyer_id

  // Fetch Offers
  const { data: offers } = await supabase
    .from('offers')
    .select('*, profiles(full_name)')
    .eq('request_id', requestId)
    .order('created_at', { ascending: false })

  const content = `
    <div class="max-w-4xl mx-auto">
      <div class="mb-6 flex justify-between items-center">
        <a href="#/${isBuyer ? 'requests' : 'dashboard'}" class="text-sm text-gray-500 hover:text-gray-900">&larr; Back to List</a>
        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${request.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
            ${request.status.toUpperCase()}
        </span>
      </div>

      <div class="bg-white shadow overflow-hidden sm:rounded-lg mb-8 border border-gray-200">
        <div class="px-4 py-5 sm:px-6">
          <h3 class="text-lg leading-6 font-medium text-gray-900">Request Details</h3>
          <p class="mt-1 max-w-2xl text-sm text-gray-500">Created on ${new Date(request.created_at).toLocaleDateString()}</p>
        </div>
        <div class="border-t border-gray-200 px-4 py-5 sm:px-6">
          <dl class="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
            <div class="sm:col-span-1">
              <dt class="text-sm font-medium text-gray-500">Service Type</dt>
              <dd class="mt-1 text-sm text-gray-900 capitalize">${request.service_type}</dd>
            </div>
            <div class="sm:col-span-1">
              <dt class="text-sm font-medium text-gray-500">Price Tier</dt>
              <dd class="mt-1 text-sm text-gray-900 capitalize">${request.price_tier}</dd>
            </div>
            <div class="sm:col-span-2">
              <dt class="text-sm font-medium text-gray-500">Description</dt>
              <dd class="mt-1 text-sm text-gray-900">${request.description || 'No description provided.'}</dd>
            </div>
             <div class="sm:col-span-2">
              <dt class="text-sm font-medium text-gray-500">App Link</dt>
              <dd class="mt-1 text-sm text-gray-900"><a href="${request.app_link}" target="_blank" class="text-primary hover:underline">${request.app_link}</a></dd>
            </div>
          </dl>
        </div>
      </div>

      <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Offers (${offers?.length || 0})</h3>
      
      <div class="flex flex-col space-y-4">
        ${!offers || offers.length === 0 ? '<p class="text-gray-500">No offers yet.</p>' : offers.map(offer => `
            <div class="bg-white shadow sm:rounded-lg border border-gray-200 p-4 flex justify-between items-center">
                <div>
                    <p class="text-sm font-bold text-gray-900">${offer.profiles.full_name || 'Seller'}</p>
                    <p class="text-xs text-gray-500">Posted: ${new Date(offer.created_at).toLocaleDateString()}</p>
                    <div class="mt-2">
                         <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${offer.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
      offer.status === 'accepted' ? 'bg-indigo-100 text-indigo-800' :
        offer.status === 'paid' ? 'bg-green-100 text-green-800' :
          'bg-gray-100 text-gray-800'}">
                            ${offer.status}
                        </span>
                    </div>
                </div>
                <div>
                    ${isBuyer && offer.status === 'pending' ? `
                        <button onclick="window.acceptOffer('${offer.id}')" class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                            Accept Offer
                        </button>
                    ` : ''}
                     ${isBuyer && offer.status === 'accepted' ? `
                        <button onclick="window.payOffer('${offer.id}')" class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                            Pay & Start Escrow
                        </button>
                    ` : ''}
                    ${(offer.status === 'accepted' || offer.status === 'paid' || offer.status === 'completed') ? `
                         <a href="#/chat?offer_id=${offer.id}" class="ml-2 text-primary hover:text-primary-hover text-sm font-medium">Chat</a>
                    ` : ''}
                </div>
            </div>
        `).join('')}
      </div>
    </div>
  `

  return renderDashboardLayout(content, isBuyer ? 'my_requests' : 'browse_requests')
}

export function setupRequestDetailListeners() {
  // expose global functions for onclick (simple placeholder solution)
  window.acceptOffer = async (offerId) => {
    if (!confirm('Accept this offer?')) return
    const { error } = await supabase
      .from('offers')
      .update({ status: 'accepted' })
      .eq('id', offerId)

    if (error) alert('Error: ' + error.message)
    else window.location.reload()
  }

  window.payOffer = async (offerId) => {
    // Here we would integrate Stripe
    // For now, simulator:
    if (!confirm('Proceed to Mock Payment?')) return
    const { error } = await supabase
      .from('offers')
      .update({ status: 'paid' })
      .eq('id', offerId)

    if (error) alert('Error: ' + error.message)
    else {
      alert('Payment Successful! Funds held in Escrow.')
      window.location.reload()
    }
  }
}
