
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'
import { getUser } from '../../lib/auth.js'

export async function renderVerification() {
  const user = await getUser()
  if (!user) return '<div class="p-4">Please log in</div>'

  const { data: profile } = await supabase.from('profiles').select('is_verified_seller').eq('id', user.id).single()

  if (profile?.is_verified_seller) {
    return renderDashboardLayout(`
            <div class="max-w-2xl mx-auto text-center py-10">
                <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                    <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900">You are verified!</h2>
                <p class="mt-2 text-gray-500">You can now accept premium requests and enjoy trusted seller status.</p>
                <div class="mt-6">
                    <a href="#/dashboard" class="text-primary font-medium hover:text-primary-hover">Go to Dashboard</a>
                </div>
            </div>
       `, 'verification')
  }

  const content = `
    <div class="max-w-2xl mx-auto">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Seller Verification</h1>
      <p class="text-gray-500 mb-6">To ensure the safety of our marketplace, we require all sellers to verify their identity. Please upload a valid government-issued ID.</p>
      
      <div class="bg-white shadow sm:rounded-lg border border-gray-200 p-6">
          <form id="verification-form" class="space-y-6">
             <div>
                <label class="block text-sm font-medium text-gray-700">Government ID (Passport / Drivers License)</label>
                <div class="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                  <div class="space-y-1 text-center">
                    <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="flex text-sm text-gray-600">
                      <label for="file-upload" class="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary-hover focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary">
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" class="sr-only">
                      </label>
                      <p class="pl-1">or drag and drop</p>
                    </div>
                    <p class="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
                  </div>
                </div>
              </div>

              <div class="border-t border-gray-200 pt-5">
                 <button type="submit" class="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                    Submit for Review
                 </button>
              </div>
          </form>
      </div>
    </div>
  `

  return renderDashboardLayout(content, 'verification')
}

export function setupVerificationListeners() {
  const form = document.getElementById('verification-form')
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const fileInput = document.getElementById('file-upload')
      if (fileInput.files.length === 0) {
        alert('Please select a file')
        return
      }

      // Pseudo-upload (simulated)
      // In real app: supabase.storage.from('verification_docs').upload(...)
      // Then create record in a 'seller_verifications' table

      alert('Document uploaded successfully. Our admin team will review it shortly.')
      window.location.hash = '#/dashboard'
    })
  }
}
