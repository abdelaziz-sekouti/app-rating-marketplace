
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'

export async function renderAdminDashboard() {
  // Fetch unverified sellers (Assume we filter profiles where role=seller and is_verified=false)
  // Actually schema `is_verified_seller` defaults to false.
  // We need a way to know who APPLIED.
  // For MVP, we'll just list ALL unverified sellers.

  const { data: sellers } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'seller')
    .eq('is_verified_seller', false)
    .order('created_at', { ascending: false })

  const content = `
    <div>
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Admin Panel - Verification Queue</h2>
      
      <div class="flex flex-col">
        <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div class="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                     <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  ${!sellers || sellers.length === 0 ? '<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">No pending verifications.</td></tr>' : sellers.map(seller => `
                      <tr>
                        <td class="px-6 py-4 whitespace-nowrap">
                          <div class="text-sm font-medium text-gray-900">${seller.full_name || 'Unknown'}</div>
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                           ${seller.email}
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                           ${new Date(seller.created_at).toLocaleDateString()}
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onclick="window.viewDoc('${seller.id}')" class="text-primary hover:text-primary-hover mr-4">View Doc</button>
                          <button onclick="window.approveSeller('${seller.id}')" class="text-green-600 hover:text-green-900">Approve</button>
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

  return renderDashboardLayout(content, 'admin_queue')
}

export function setupAdminListeners() {
  window.viewDoc = (id) => {
    alert('Simulating document view (signed URL) for user ' + id)
  }

  window.approveSeller = async (id) => {
    if (!confirm('Approve this seller?')) return
    const { error } = await supabase
      .from('profiles')
      .update({ is_verified_seller: true })
      .eq('id', id)

    if (error) alert('Error: ' + error.message)
    else window.location.reload()
  }
}
