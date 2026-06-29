// ===== Professional Chat System =====
let currentChatUser = null;
let chatRefreshInterval = null;
let editingMessageIndex = null;
const messageReactions = ['❤️', '😂', '👍', '😮', '😢', '😡'];

function getFriends() {
    const cu = getCurrentUser();
    if (!cu) return [];
    const cs = getUserSocialData(cu.username);
    if (!cs) return [];
    
    return cs.following.filter(u => {
        const us = getUserSocialData(u);
        return us && us.following && us.following.includes(cu.username);
    }).map(u => {
        const ud = JSON.parse(localStorage.getItem('user_' + u));
        const us = getUserSocialData(u);
        return {
            username: u,
            fullname: ud?.fullname || u,
            avatar: ud?.fullname?.charAt(0)?.toUpperCase() || '?',
            lastSeen: us?.lastSeen || null,
            online: isUserOnline(u)
        };
    });
}

function isUserOnline(username) {
    const ls = localStorage.getItem('lastSeen_' + username);
    return ls && (Date.now() - new Date(ls).getTime()) / 60000 < 5;
}

function updateOnlineStatus() {
    const cu = getCurrentUser();
    if (cu) localStorage.setItem('lastSeen_' + cu.username, new Date().toISOString());
}
updateOnlineStatus();
setInterval(updateOnlineStatus, 60000);

function loadFriendsList() {
    const cu = getCurrentUser();
    if (!cu) return;
    const friends = getFriends();
    const fl = document.getElementById('friendsList');
    if (!fl) return;
    
    fl.innerHTML = friends.length === 0 ? '<p class="empty-list">No friends yet.</p>' : friends.map(f => `
        <div class="friend-item ${currentChatUser === f.username ? 'active' : ''}" onclick="openChat('${f.username}', '${f.fullname.replace(/'/g, "\\'")}')">
            <div class="friend-avatar">${f.avatar}</div>
            <div class="friend-info"><strong>${f.fullname}</strong><p>@${f.username}</p></div>
            <span class="online-dot ${f.online ? 'online' : 'offline'}"></span>
        </div>`).join('');
}

function openChat(username, fullname) {
    currentChatUser = username;
    editingMessageIndex = null;
    
    document.getElementById('chatHeader').innerHTML = `
        <div class="chat-user-info">
            <div class="chat-avatar-small">${fullname.charAt(0).toUpperCase()}</div>
            <div><strong>${fullname}</strong><p>@${username} ${isUserOnline(username) ? '🟢 Online' : '⚫ Offline'}</p></div>
        </div>
        <div class="chat-actions">
            <button onclick="viewUserProfile('${username}')" title="Profile">👤</button>
            <button onclick="clearChat()" title="Clear chat">🗑️</button>
        </div>`;
    
    document.getElementById('chatInput').style.display = 'flex';
    const mi = document.getElementById('messageInput');
    if (mi) { mi.value = ''; mi.placeholder = 'Type a message...'; }
    
    const ei = document.getElementById('editIndicator');
    if (ei) ei.style.display = 'none';
    
    loadChatMessages();
    loadFriendsList();
    
    if (chatRefreshInterval) clearInterval(chatRefreshInterval);
    chatRefreshInterval = setInterval(() => loadChatMessages(true), 9999999999999999);
    
    markMessagesAsRead(username);
}

function loadChatMessages(silent = false) {
    if (!currentChatUser) return;
    const cu = getCurrentUser();
    if (!cu) return;
    
    const ck = getChatKey(cu.username, currentChatUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    const cm = document.getElementById('chatMessages');
    if (!cm) return;
    
    const wasAtBottom = cm.scrollHeight - cm.scrollTop - cm.clientHeight < 100;
    
    if (messages.length === 0) {
        cm.innerHTML = '<div class="chat-empty-state"><div class="empty-chat-icon">💬</div><p>No messages yet</p><p class="empty-chat-sub">Send a message to start!</p></div>';
    } else {
        let lastDate = null, html = '';
        messages.forEach((msg, index) => {
            const msgDate = new Date(msg.timestamp).toLocaleDateString();
            const today = new Date().toLocaleDateString();
            
            if (msgDate !== lastDate) {
                html += `<div class="date-separator"><span>${msgDate === today ? 'Today' : msgDate}</span></div>`;
                lastDate = msgDate;
            }
            
            const isMine = msg.from === cu.username;
            const isEdited = msg.edited;
            
            html += `
                <div class="message-wrapper ${isMine ? 'mine' : 'theirs'}">
                    <div class="message-bubble ${isMine ? 'sent' : 'received'}">
                        ${!isMine ? `<small class="message-sender">${msg.from}</small>` : ''}
                        ${msg.replyTo ? `<div class="reply-preview">↩️ ${msg.replyTo}</div>` : ''}
                        <div class="message-content">${escapeHtml(msg.text)}</div>
                        <div class="message-footer">
                            <span class="message-time">${new Date(msg.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}${isEdited ? ' (edited)' : ''}</span>
                            ${isMine ? `<span class="message-status">${msg.read ? '✓✓' : '✓'}</span>` : ''}
                        </div>
                        <div class="message-reactions">
                            ${(msg.reactions || []).map(r => `<span class="reaction">${r}</span>`).join('')}
                            <button class="add-reaction-btn" onclick="showReactionPicker(${index}, event)">+</button>
                        </div>
                        ${isMine ? `
                            <div class="message-actions">
                                <button onclick="editMessage(${index})" title="Edit">✏️</button>
                                <button onclick="deleteMessage(${index})" title="Delete">🗑️</button>
                            </div>` : ''}
                    </div>
                </div>`;
        });
        
        if (!silent || wasAtBottom) {
            cm.innerHTML = html;
            cm.scrollTop = cm.scrollHeight;
        } else {
            // Silent update - only update if we're at bottom
            const oldScroll = cm.scrollTop;
            cm.innerHTML = html;
            if (wasAtBottom) cm.scrollTop = cm.scrollHeight;
            else cm.scrollTop = oldScroll;
        }
    }
}

function sendOrEditMessage() {
    if (editingMessageIndex !== null) {
        saveEditedMessage();
    } else {
        sendChatMessage();
    }
}

function sendChatMessage() {
    if (!currentChatUser) return;
    const cu = getCurrentUser();
    if (!cu) return;
    
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    if (!text) return;
    
    const ck = getChatKey(cu.username, currentChatUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    
    messages.push({
        from: cu.username,
        to: currentChatUser,
        text: text,
        timestamp: new Date().toISOString(),
        read: false,
        replyTo: null,
        reactions: [],
        edited: false
    });
    
    localStorage.setItem('chat_' + ck, JSON.stringify(messages));
    input.value = '';
    loadChatMessages();
    createNotification(currentChatUser, `💬 ${cu.username} sent you a message`, 'message');
}

function editMessage(index) {
    const ck = getChatKey(getCurrentUser().username, currentChatUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    
    if (messages[index] && messages[index].from === getCurrentUser().username) {
        editingMessageIndex = index;
        const input = document.getElementById('messageInput');
        input.value = messages[index].text;
        input.focus();
        
        const ei = document.getElementById('editIndicator');
        if (ei) {
            ei.innerHTML = '<span>✏️ Editing message...</span><button onclick="cancelEdit()">✕ Cancel</button>';
            ei.style.display = 'flex';
        }
        
        input.placeholder = 'Editing message...';
    }
}

function saveEditedMessage() {
    if (editingMessageIndex === null) return;
    
    const ck = getChatKey(getCurrentUser().username, currentChatUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    if (!text) return;
    
    messages[editingMessageIndex].text = text;
    messages[editingMessageIndex].edited = true;
    messages[editingMessageIndex].editedAt = new Date().toISOString();
    
    localStorage.setItem('chat_' + ck, JSON.stringify(messages));
    
    input.value = '';
    input.placeholder = 'Type a message...';
    editingMessageIndex = null;
    
    const ei = document.getElementById('editIndicator');
    if (ei) ei.style.display = 'none';
    
    loadChatMessages();
}

function cancelEdit() {
    editingMessageIndex = null;
    const input = document.getElementById('messageInput');
    input.value = '';
    input.placeholder = 'Type a message...';
    
    const ei = document.getElementById('editIndicator');
    if (ei) ei.style.display = 'none';
}

function deleteMessage(index) {
    if (!confirm('Delete this message?')) return;
    
    const ck = getChatKey(getCurrentUser().username, currentChatUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    
    if (messages[index] && messages[index].from === getCurrentUser().username) {
        messages.splice(index, 1);
        localStorage.setItem('chat_' + ck, JSON.stringify(messages));
        loadChatMessages();
    }
}

function showReactionPicker(index, event) {
    event.stopPropagation();
    const existing = document.querySelector('.reaction-picker');
    if (existing) existing.remove();
    
    const picker = document.createElement('div');
    picker.className = 'reaction-picker';
    picker.innerHTML = messageReactions.map(e => `<span onclick="addReaction(${index},'${e}')" class="reaction-emoji">${e}</span>`).join('');
    
    event.target.closest('.message-bubble').appendChild(picker);
    
    setTimeout(() => {
        document.addEventListener('click', function close(e) {
            if (!picker.contains(e.target)) { picker.remove(); document.removeEventListener('click', close); }
        });
    }, 100);
}

function addReaction(index, emoji) {
    const ck = getChatKey(getCurrentUser().username, currentChatUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    
    if (messages[index]) {
        if (!messages[index].reactions) messages[index].reactions = [];
        const existing = messages[index].reactions.indexOf(emoji);
        if (existing > -1) messages[index].reactions.splice(existing, 1);
        else messages[index].reactions.push(emoji);
        
        localStorage.setItem('chat_' + ck, JSON.stringify(messages));
        loadChatMessages(true);
    }
    
    document.querySelector('.reaction-picker')?.remove();
}

function clearChat() {
    if (confirm('Clear all messages?')) {
        const ck = getChatKey(getCurrentUser().username, currentChatUser);
        localStorage.setItem('chat_' + ck, JSON.stringify([]));
        loadChatMessages();
    }
}

function handleChatEnter(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendOrEditMessage();
    }
}

function getChatKey(u1, u2) { return [u1, u2].sort().join('_'); }

function markMessagesAsRead(fromUser) {
    const cu = getCurrentUser();
    if (!cu) return;
    const ck = getChatKey(cu.username, fromUser);
    const messages = JSON.parse(localStorage.getItem('chat_' + ck) || '[]');
    let updated = false;
    messages.forEach(msg => { if (msg.to === cu.username && !msg.read) { msg.read = true; updated = true; } });
    if (updated) localStorage.setItem('chat_' + ck, JSON.stringify(messages));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.addEventListener('beforeunload', () => { if (chatRefreshInterval) clearInterval(chatRefreshInterval); });