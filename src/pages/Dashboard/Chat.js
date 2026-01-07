
import { renderDashboardLayout } from '../../components/DashboardLayout.js'
import { supabase } from '../../lib/supabase.js'
import { getUser } from '../../lib/auth.js'

export async function renderChat() {
    const urlParams = new URL(window.location.hash.replace('#/chat', 'http://dummy.com')).searchParams
    const offerId = urlParams.get('offer_id')
    const requestId = urlParams.get('request_id')

    let request_id = requestId
    let offer = null

    if (offerId && !request_id) {
        const { data } = await supabase.from('offers').select('request_id, profiles(full_name), requests(title)').eq('id', offerId).single()
        if (data) {
            request_id = data.request_id
            offer = data
        }
    } else if (requestId) {
        const { data } = await supabase.from('requests').select('title').eq('id', requestId).single()
        if (data) offer = { requests: data } // Mock structure
    }

    if (!request_id) return renderDashboardLayout('<div class="p-4">Invalid Chat Context</div>', 'chats')

    const user = await getUser()

    // Fetch existing messages
    const { data: messages } = await supabase
        .from('messages')
        .select('*, profiles(full_name)')
        .eq('request_id', request_id)
        .order('created_at', { ascending: true })

    const content = `
    <div class="flex flex-col h-[600px] bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <div>
           <h3 class="text-lg font-medium text-gray-900">Chat: ${offer?.requests?.title || 'Request'}</h3>
           ${offer?.profiles ? `<p class="text-sm text-gray-500">with ${offer.profiles.full_name}</p>` : ''}
        </div>
        <a href="#/dashboard" class="text-sm text-primary hover:text-primary-hover">Back</a>
      </div>

      <!-- Messages Area -->
      <div id="messages-container" class="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
         ${!messages || messages.length === 0 ? '<p class="text-center text-gray-400 text-sm">No messages yet. Start the conversation!</p>' : renderMessages(messages, user.id)}
      </div>

      <!-- Input Area -->
      <div class="px-4 py-4 bg-white border-t border-gray-200">
        <form id="chat-form" class="flex space-x-3">
          <input type="hidden" name="request_id" value="${request_id}">
          <input type="text" name="message" required placeholder="Type your message..." class="flex-1 focus:ring-primary focus:border-primary block w-full rounded-md sm:text-sm border-gray-300 px-4 py-2 border">
          <button type="submit" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
            Send
          </button>
        </form>
      </div>
    </div>
  `

    return renderDashboardLayout(content, 'chats')
}

function renderMessages(messages, currentUserId) {
    return messages.map(msg => {
        const isMe = msg.sender_id === currentUserId
        return `
            <div class="flex ${isMe ? 'justify-end' : 'justify-start'}">
                <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm shadow-sm ${isMe ? 'bg-primary text-white' : 'bg-white text-gray-900 border border-gray-200'
            }">
                    ${!isMe ? `<p class="text-xs text-gray-500 mb-1 font-bold">${msg.profiles?.full_name || 'User'}</p>` : ''}
                    <p>${msg.content}</p>
                    <p class="text-xs ${isMe ? 'text-primary-200' : 'text-gray-400'} mt-1 text-right">${new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
            </div>
        `
    }).join('')
}

export function setupChatListeners() {
    const form = document.getElementById('chat-form')
    const messagesContainer = document.getElementById('messages-container')

    if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight
    }

    if (form) {
        const requestId = form.request_id.value

        // Subscribe to changes
        const channel = supabase
            .channel('public:messages')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `request_id=eq.${requestId}` },
                (payload) => {
                    // In a real optimized app, we'd fetch profile for the sender
                    // For now, just append plain text or simple refresh?
                    // Refreshing whole list is easiest for MVP to get names properly
                    // Or just append:
                    /*
                    const newMsg = payload.new
                    const isMe = newMsg.sender_id === (supabase.auth.currentUser?.id)
                    const html = ...
                    messagesContainer.insertAdjacentHTML('beforeend', html)
                    messagesContainer.scrollTop = messagesContainer.scrollHeight
                    */
                    // Let's just reload the page/component content for simplicity if simulated
                    // But Realtime is nicer.
                    // Let's implement simple append
                    // We won't have the user name immediately unless we query it.
                    // Mocking name as "New Message"
                    const newMsg = payload.new
                    getUser().then(user => {
                        const isMe = user && newMsg.sender_id === user.id
                        if (isMe) return // We likely added it optimally already or form submit did it

                        // Append
                        const html = `
                <div class="flex justify-start">
                    <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm shadow-sm bg-white text-gray-900 border border-gray-200">
                        <p>${newMsg.content}</p>
                        <p class="text-xs text-gray-400 mt-1 text-right">Just now</p>
                    </div>
                </div>
            `
                        messagesContainer.insertAdjacentHTML('beforeend', html)
                        messagesContainer.scrollTop = messagesContainer.scrollHeight
                    })
                })
            .subscribe()


        form.addEventListener('submit', async (e) => {
            e.preventDefault()
            const content = form.message.value.trim()
            if (!content) return

            form.message.value = '' // optimistic clear

            const user = await getUser()
            if (!user) return

            // Optimistic Update
            const optimisticHtml = `
            <div class="flex justify-end">
                <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm shadow-sm bg-primary text-white">
                    <p>${content}</p>
                    <p class="text-xs text-primary-200 mt-1 text-right">Sending...</p>
                </div>
            </div>
      `
            messagesContainer.insertAdjacentHTML('beforeend', optimisticHtml)
            messagesContainer.scrollTop = messagesContainer.scrollHeight

            const { error } = await supabase.from('messages').insert({
                request_id: requestId,
                sender_id: user.id,
                content: content
            })

            if (error) {
                alert('Failed to send: ' + error.message)
            } else {
                // Success
            }
        })

        // Cleanup subscription on unload? 
        // SPA navigation usually requires unmount logic.
        // For now, we rely on page reload or simple overwrite.
    }
}
