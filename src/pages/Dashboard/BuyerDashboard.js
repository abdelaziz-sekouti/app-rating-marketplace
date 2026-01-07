
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'

export async function renderBuyerDashboard() {
    // Fetch active requests
    const { data: { user } } = await supabase.auth.getUser()
    let requests = []
    if (user) {
        const { data } = await supabase
            .from('requests')
            .select('*')
            .eq('buyer_id', user.id)
            .order('created_at', { ascending: false })
        requests = data || []
    }

    const content = `
    <div>
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>
      
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <!-- Stats Card 1 -->
        <div class="bg-white overflow-hidden shadow rounded-lg border border-gray-100">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                 <div class="h-10 w-10 bg-primary-100 rounded-md flex items-center justify-center text-primary text-xl font-bold">
                    ${requests.length}
                 </div>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Total Requests</dt>
                  <dd>
                    <div class="text-lg font-medium text-gray-900">All Time</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-8">
        <h3 class="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
        <div class="flex flex-col mt-4">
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
                        Service
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    ${requests.length === 0 ? `
                        <tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">No requests found. <a href="#/requests/create" class="text-primary font-medium">Create one?</a></td></tr>
                    ` : requests.map(req => `
                        <tr>
                          <td class="px-6 py-4 whitespace-nowrap">
                            <div class="text-sm font-medium text-gray-900">${req.title}</div>
                            <div class="text-sm text-gray-500">${new Date(req.created_at).toLocaleDateString()}</div>
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap">
                            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              ${req.service_type}
                            </span>
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap">
                            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${req.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                              ${req.status}
                            </span>
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${req.price_tier === 'premium' ? '€2.20' : '€1.10'}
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
    </div>
  `

    return renderDashboardLayout(content, 'overview')
}
