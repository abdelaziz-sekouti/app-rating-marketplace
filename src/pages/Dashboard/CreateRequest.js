
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'

export async function renderCreateRequest() {
  const content = `
    <div class="max-w-2xl mx-auto">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Create New Service Request</h1>
      
      <form id="create-request-form" class="space-y-6">
        <div>
          <label for="title" class="block text-sm font-medium text-gray-700">Request Title</label>
          <div class="mt-1">
            <input type="text" name="title" id="title" required placeholder="e.g. 5 Star Rating for My Game"
              class="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md p-2 border">
          </div>
        </div>

        <div>
           <label for="app_link" class="block text-sm font-medium text-gray-700">App Store / Play Store Link</label>
           <div class="mt-1">
             <input type="url" name="app_link" id="app_link" required placeholder="https://play.google.com/store/apps/..."
               class="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md p-2 border">
           </div>
        </div>

        <div>
          <label for="service_type" class="block text-sm font-medium text-gray-700">Service Type</label>
          <select id="service_type" name="service_type" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md border">
            <option value="rating">Rating Only</option>
            <option value="review">Rating + Review</option>
            <option value="download">Download Only</option>
          </select>
        </div>
        
        <div>
          <label for="price_tier" class="block text-sm font-medium text-gray-700">Price Tier</label>
          <div class="mt-2 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
             <label class="relative bg-white border rounded-lg shadow-sm p-4 flex cursor-pointer focus:outline-none">
                <input type="radio" name="price_tier" value="standard" class="sr-only" checked aria-labelledby="pricing-plans-0-label" aria-describedby="pricing-plans-0-description-0 pricing-plans-0-description-1">
                <div class="flex-1 flex">
                  <div class="flex flex-col">
                    <span id="pricing-plans-0-label" class="block text-sm font-medium text-gray-900">Standard</span>
                    <span id="pricing-plans-0-description-0" class="mt-1 flex items-center text-sm text-gray-500">Basic rating service</span>
                    <span id="pricing-plans-0-description-1" class="mt-6 text-sm font-medium text-gray-900">€1.10</span>
                  </div>
                </div>
                <svg class="h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                   <circle cx="10" cy="10" r="10" class="text-primary opacity-20" />
                   <circle cx="10" cy="10" r="3" class="text-primary" />
                </svg>
              </label>

              <label class="relative bg-white border rounded-lg shadow-sm p-4 flex cursor-pointer focus:outline-none opacity-50 hover:opacity-100 transition-opacity">
                <input type="radio" name="price_tier" value="premium" class="sr-only" aria-labelledby="pricing-plans-1-label" aria-describedby="pricing-plans-1-description-0 pricing-plans-1-description-1">
                <div class="flex-1 flex">
                  <div class="flex flex-col">
                    <span id="pricing-plans-1-label" class="block text-sm font-medium text-gray-900">Premium</span>
                    <span id="pricing-plans-1-description-0" class="mt-1 flex items-center text-sm text-gray-500">Detailed review + longer retention</span>
                    <span id="pricing-plans-1-description-1" class="mt-6 text-sm font-medium text-gray-900">€2.20</span>
                  </div>
                </div>
                <svg class="h-5 w-5 text-gray-200 hidden" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                   <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
              </label>
          </div>
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-gray-700">Instructions / Description</label>
          <div class="mt-1">
            <textarea id="description" name="description" rows="3" class="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border border-gray-300 rounded-md p-2" placeholder="Specific instructions for the seller..."></textarea>
          </div>
        </div>

        <div class="pt-5">
          <div class="flex justify-end">
            <a href="#/dashboard" class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
              Cancel
            </a>
            <button type="submit" class="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
              Create Request
            </button>
          </div>
        </div>
      </form>
    </div>
  `

  return renderDashboardLayout(content, 'create_request')
}

export function setupCreateRequestListeners() {
  const form = document.getElementById('create-request-form')
  if (form) {
    // Add logic to select radio buttons visually
    const radios = form.querySelectorAll('input[type="radio"]')
    radios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        radios.forEach(r => {
          r.closest('label').classList.remove('ring-2', 'ring-primary', 'border-primary')
          r.closest('label').querySelector('svg').classList.add('hidden')
          r.closest('label').querySelector('.text-primary')?.classList.remove('text-primary')
        })
        const label = e.target.closest('label')
        label.classList.add('ring-2', 'ring-primary', 'border-primary')
        // Toggle SVG logic simplified for now
      })
    })

    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const formData = new FormData(form)
      const data = Object.fromEntries(formData.entries())

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase.from('requests').insert({
        buyer_id: user.id,
        title: data.title,
        app_link: data.app_link,
        service_type: data.service_type,
        price_tier: data.price_tier,
        description: data.description,
        status: 'open'
      })

      if (error) {
        alert('Error creating request: ' + error.message)
      } else {
        // Redirect
        window.location.hash = '#/dashboard'
        window.location.reload()
      }
    })
  }
}
