
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'

export async function renderMyOffers() {
    const { data: { user } } = await supabase.auth.getUser()
    let offers = []
    if (user) {
        const { data } = await supabase
            .from('offers')
            .select('*, requests(title, price_tier)')
            .eq('seller_id', user.id)
            .order('created_at', { ascending: false })
        offers = data || []
    }

    const content = `
      <div>
        <h2 class="text-2xl font-bold text-gray-900 mb-6">My Offers</h2>

        <div class="flex flex-col">
          <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div class="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Request
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Payout
                      </th>
                       <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    ${offers.length === 0 ? `
                        <tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">You haven't made any offers yet. <a href="#/dashboard" class="text-primary font-medium">Browse requests</a></td></tr>
                    ` : offers.map(offer => `
                        <tr>
                          <td class="px-6 py-4 whitespace-nowrap">
                            <div class="text-sm font-medium text-gray-900">${offer.requests?.title || 'Unknown Request'}</div>
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                             ${new Date(offer.created_at).toLocaleDateString()}
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap">
                             <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${offer.status === 'accepted' ? 'bg-indigo-100 text-indigo-800' :
            offer.status === 'completed' ? 'bg-green-100 text-green-800' :
                offer.status === 'paid' ? 'bg-green-100 text-green-800' :
                    offer.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
        }">
                              ${offer.status}
                            </span>
                          </td>
                           <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${offer.requests?.price_tier === 'premium' ? '€2.00' : '€1.00'}
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            ${offer.status === 'accepted' || offer.status === 'completed' ?
            `<a href="#/chat?offer_id=${offer.id}" class="text-primary hover:text-primary-hover">Chat</a>` :
            '<span class="text-gray-400">Wait...</span>'
        }
                          </td>
                        </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
    return renderDashboardLayout(content, 'my_offers')
}
