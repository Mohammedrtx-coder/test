// ===== Social Media System - Complete =====
// ===== DIAGNOSTIC - احذفه بعد ما يشتغل =====
console.log('=== social.js LOADED ===');
console.log('Current User:', getCurrentUser());
// Initialize social features
function initializeSocialFeatures() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    if (!localStorage.getItem('social_' + currentUser.username)) {
        const socialData = {
            followers: [],
            following: [],
            followRequests: [],
            isPrivate: false,
            posts: [],
            bio: currentUser.bio || '',
            profilePicture: '',
            joinDate: currentUser.createdAt || new Date().toISOString(),
            likes: [],
            totalLikes: 0
        };
        localStorage.setItem('social_' + currentUser.username, JSON.stringify(socialData));
    }
}

// ===== Get/Save Social Data =====
function getUserSocialData(username) {
    return JSON.parse(localStorage.getItem('social_' + username) || 'null');
}

function saveUserSocialData(username, data) {
    localStorage.setItem('social_' + username, JSON.stringify(data));
}

// ===== View Public Profile =====
function viewUserProfile(username) {
    const userData = JSON.parse(localStorage.getItem('user_' + username));
    const socialData = getUserSocialData(username);
    
    if (!userData) { alert('User not found!'); return; }
    
    const currentUser = getCurrentUser();
    
    const profileHTML = `
        <div class="public-profile">
            <div class="public-profile-header">
                <div class="public-avatar">${(userData.fullname || username).charAt(0).toUpperCase()}</div>
                <h2>${userData.fullname || username}</h2>
                <p class="public-username">@${username}</p>
                ${socialData && socialData.isPrivate ? '<span class="private-badge">🔒 Private Account</span>' : ''}
            </div>
            
            <div class="public-stats">
                <div class="public-stat">
                    <span class="stat-number">${socialData ? socialData.followers.length : 0}</span>
                    <span class="stat-label">Followers</span>
                </div>
                <div class="public-stat">
                    <span class="stat-number">${socialData ? socialData.following.length : 0}</span>
                    <span class="stat-label">Following</span>
                </div>
                <div class="public-stat">
                    <span class="stat-number">${socialData ? (socialData.totalLikes || 0) : 0}</span>
                    <span class="stat-label">Likes</span>
                </div>
            </div>
            
            <div class="public-bio">
                <p>${socialData ? (socialData.bio || 'No bio yet') : 'No bio yet'}</p>
                <p class="join-date">📅 Joined: ${new Date(socialData ? socialData.joinDate : userData.createdAt).toLocaleDateString()}</p>
            </div>
            
     <div class="public-actions">
    ${username !== currentUser.username ? getProfileActions(username, socialData) : ''}
    ${username !== currentUser.username ? `
        <button onclick="likeProfile('${username}')" class="like-btn" id="likeBtn_${username}" ${!canLikeProfile(username) ? 'disabled' : ''}>
            ❤️ Like Profile
        </button>
        <span id="likeTimer_${username}" class="like-timer"></span>
    ` : ''}
</div>
            
            <div class="public-followers">
                <h3>👥 Followers (${socialData ? socialData.followers.length : 0})</h3>
                <div class="followers-grid">${getPublicFollowersList(username, socialData)}</div>
            </div>
            
            <div class="public-following">
                <h3>👤 Following (${socialData ? socialData.following.length : 0})</h3>
                <div class="followers-grid">${getPublicFollowingList(username, socialData)}</div>
            </div>
            
            <button onclick="closeProfileModal()" class="close-modal-btn">✕ Close</button>
        </div>
    `;
    
   showProfileModal(profileHTML);

// Only start like timer for other users
if (username !== currentUser.username) {
    console.log('Starting like button timer for:', username);
    setTimeout(() => {
        updateLikeButton(username);
    }, 200);
}
}

// ===== Get Profile Actions =====
function getProfileActions(username, socialData) {
    const currentUser = getCurrentUser();
    const isFollowing = socialData && socialData.followers.includes(currentUser.username);
    const hasRequested = socialData && socialData.followRequests.includes(currentUser.username);
    
    if (isFollowing) {
        return `<button onclick="unfollowUser('${username}'); viewUserProfile('${username}');" class="follow-btn unfollow">✅ Following</button>`;
    } else if (hasRequested) {
        return `<button class="follow-btn requested" disabled>⏳ Requested</button>`;
    } else if (socialData && socialData.isPrivate) {
        return `<button onclick="sendFollowRequest('${username}'); viewUserProfile('${username}');" class="follow-btn request">👤 Request Follow</button>`;
    } else {
        return `<button onclick="followUser('${username}'); viewUserProfile('${username}');" class="follow-btn follow">➕ Follow</button>`;
    }
}

// ===== Public Followers/Following Lists =====
function getPublicFollowersList(username, socialData) {
    if (!socialData || socialData.followers.length === 0) {
        return '<p class="empty-list-small">No followers yet</p>';
    }
    
    return socialData.followers.map(follower => {
        const followerData = JSON.parse(localStorage.getItem('user_' + follower));
        return `
            <div class="mini-user-card" onclick="viewUserProfile('${follower}')">
                <div class="mini-avatar">${followerData ? (followerData.fullname || follower).charAt(0).toUpperCase() : '?'}</div>
                <div class="mini-info">
                    <strong>${followerData ? followerData.fullname : follower}</strong>
                    <p>@${follower}</p>
                </div>
            </div>
        `;
    }).join('');
}

function getPublicFollowingList(username, socialData) {
    if (!socialData || socialData.following.length === 0) {
        return '<p class="empty-list-small">Not following anyone</p>';
    }
    
    return socialData.following.map(following => {
        const followingData = JSON.parse(localStorage.getItem('user_' + following));
        return `
            <div class="mini-user-card" onclick="viewUserProfile('${following}')">
                <div class="mini-avatar">${followingData ? (followingData.fullname || following).charAt(0).toUpperCase() : '?'}</div>
                <div class="mini-info">
                    <strong>${followingData ? followingData.fullname : following}</strong>
                    <p>@${following}</p>
                </div>
            </div>
        `;
    }).join('');
}

// ===== Like System (كل ساعة) =====
// ===== Like System (كل ساعة) - FIXED =====
function canLikeProfile(username) {
    const currentUser = getCurrentUser();
    
    console.log('=== CAN LIKE CHECK ===');
    console.log('Current User:', currentUser);
    console.log('Target Username:', username);
    
    if (!currentUser) {
        console.log('FAILED: No current user');
        return false;
    }
    
    if (currentUser.username === username) {
        console.log('FAILED: Cannot like yourself');
        return false;
    }
    
    const storageKey = 'lastLike_' + currentUser.username + '_' + username;
    const lastLike = localStorage.getItem(storageKey);
    
    console.log('Storage Key:', storageKey);
    console.log('Last Like:', lastLike);
    
    if (!lastLike) {
        console.log('SUCCESS: No previous like, can like now');
        return true;
    }
    
    const lastLikeTime = new Date(lastLike).getTime();
    const now = Date.now();
    const hoursDiff = (now - lastLikeTime) / (1000 * 60 * 60);
    
    console.log('Last Like Time:', new Date(lastLike));
    console.log('Hours Diff:', hoursDiff);
    console.log('Can Like:', hoursDiff >= 1);
    
    return hoursDiff >= 1;
}
function likeProfile(username) {
    console.log('=== LIKE PROFILE CALLED ===');
    console.log('Username:', username);
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login first!');
        return;
    }
    
    if (username === currentUser.username) {
        alert('You cannot like your own profile!');
        return;
    }
    
    const canLike = canLikeProfile(username);
    console.log('Can Like Result:', canLike);
    
    if (!canLike) {
        const storageKey = 'lastLike_' + currentUser.username + '_' + username;
        const lastLike = localStorage.getItem(storageKey);
        if (lastLike) {
            const lastLikeTime = new Date(lastLike).getTime();
            const diffMs = 3600000 - (Date.now() - lastLikeTime);
            const minutes = Math.floor(diffMs / 60000);
            const seconds = Math.floor((diffMs % 60000) / 1000);
            alert(`Please wait ${minutes}m ${seconds}s before liking again!`);
        } else {
            alert('Cannot like at this time!');
        }
        return;
    }
    
    // Get or create social data
    let socialData = getUserSocialData(username);
    
    // If no social data, create it
    if (!socialData) {
        socialData = {
            followers: [],
            following: [],
            followRequests: [],
            isPrivate: false,
            likes: [],
            totalLikes: 0
        };
    }
    
    // Ensure likes array exists
    if (!socialData.likes) {
        socialData.likes = [];
    }
    
    // Ensure totalLikes exists
    if (typeof socialData.totalLikes === 'undefined') {
        socialData.totalLikes = 0;
    }
    
    console.log('Social Data before like:', socialData);
    
    // Add like
    socialData.likes.push({
        from: currentUser.username,
        timestamp: new Date().toISOString()
    });
    socialData.totalLikes += 1;
    
    console.log('Social Data after like:', socialData);
    
    // Save to storage
    saveUserSocialData(username, socialData);
    
    // Save last like time
    const storageKey = 'lastLike_' + currentUser.username + '_' + username;
    localStorage.setItem(storageKey, new Date().toISOString());
    console.log('Saved last like:', localStorage.getItem(storageKey));
    
    // Create notification
    createNotification(username, `${currentUser.username} liked your profile ❤️`, 'like');
    
    // Update button immediately
    const likeBtn = document.getElementById('likeBtn_' + username);
    const likeTimer = document.getElementById('likeTimer_' + username);
    const likesCountEl = document.getElementById('profileLikesCount');
    
    if (likeBtn) {
        likeBtn.disabled = true;
        likeBtn.style.opacity = '0.5';
    }
    
    if (likesCountEl) {
        likesCountEl.textContent = socialData.totalLikes;
    }
    
    if (likeTimer) {
        updateLikeButton(username);
    }
    
    alert('Profile liked! ❤️');
    console.log('=== LIKE COMPLETED ===');
}

function updateLikeButton(username) {
    console.log('=== UPDATE LIKE BUTTON ===');
    console.log('Username:', username);
    
    const likeBtn = document.getElementById('likeBtn_' + username);
    const likeTimer = document.getElementById('likeTimer_' + username);
    
    console.log('Like Button found:', !!likeBtn);
    console.log('Like Timer found:', !!likeTimer);
    
    if (!likeBtn || !likeTimer) {
        console.log('FAILED: Button or Timer not found');
        return;
    }
    
    // Clear previous interval
    if (likeTimer._interval) {
        clearInterval(likeTimer._interval);
        likeTimer._interval = null;
    }
    
    function updateTimer() {
        const currentUser = getCurrentUser();
        if (!currentUser) return;
        
        const canLike = canLikeProfile(username);
        
        if (canLike) {
            likeBtn.disabled = false;
            likeBtn.style.opacity = '1';
            likeBtn.style.cursor = 'pointer';
            likeTimer.textContent = '';
            if (likeTimer._interval) {
                clearInterval(likeTimer._interval);
                likeTimer._interval = null;
            }
        } else {
            likeBtn.disabled = true;
            likeBtn.style.opacity = '0.5';
            likeBtn.style.cursor = 'not-allowed';
            
            const storageKey = 'lastLike_' + currentUser.username + '_' + username;
            const lastLike = localStorage.getItem(storageKey);
            
            if (lastLike) {
                const lastLikeTime = new Date(lastLike).getTime();
                const now = Date.now();
                const diffMs = 3600000 - (now - lastLikeTime);
                
                if (diffMs > 0) {
                    const minutes = Math.floor(diffMs / 60000);
                    const seconds = Math.floor((diffMs % 60000) / 1000);
                    likeTimer.textContent = `⏰ ${minutes}m ${seconds}s`;
                } else {
                    likeTimer.textContent = '';
                    // If time is up, re-check
                    updateTimer();
                }
            }
        }
    }
    
    updateTimer();
    
    // Start interval only if cannot like
    if (!canLikeProfile(username)) {
        likeTimer._interval = setInterval(updateTimer, 1000);
    }
}
// ===== Profile Modal =====
function showProfileModal(content) {
    let modal = document.getElementById('profileModal');
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'profileModal';
        modal.className = 'profile-modal';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `<div class="profile-modal-content">${content}</div>`;
    modal.style.display = 'flex';
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeProfileModal();
    });
}
function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        // Clear all like button intervals
        const allTimers = modal.querySelectorAll('.like-timer');
        allTimers.forEach(timer => {
            if (timer._interval) {
                clearInterval(timer._interval);
                timer._interval = null;
            }
        });
        modal.style.display = 'none';
    }
}

// ===== Search Users =====
function searchUsers() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const query = searchInput.value.trim().toLowerCase();
    
    if (!query) {
        searchResults.innerHTML = '';
        searchResults.style.display = 'none';
        return;
    }
    
    const results = [];
    const currentUser = getCurrentUser();
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('user_')) {
            const userData = JSON.parse(localStorage.getItem(key));
            const username = userData.username;
            
            if (username === currentUser.username) continue;
            
            if (username.toLowerCase().includes(query) || 
                (userData.fullname && userData.fullname.toLowerCase().includes(query))) {
                
                const socialData = getUserSocialData(username) || {
                    followers: [], following: [], followRequests: [], isPrivate: false
                };
                
                results.push({
                    username: username,
                    fullname: userData.fullname || 'No name',
                    bio: socialData.bio || '',
                    isPrivate: socialData.isPrivate || false,
                    isFollowing: socialData.followers.includes(currentUser.username),
                    hasRequested: socialData.followRequests.includes(currentUser.username),
                    followersCount: socialData.followers.length,
                    followingCount: socialData.following.length
                });
            }
        }
    }
    
    displaySearchResults(results);
}

function displaySearchResults(results) {
    const searchResults = document.getElementById('searchResults');
    
    if (results.length === 0) {
        searchResults.innerHTML = '<p class="no-results">No users found 🔍</p>';
    } else {
        searchResults.innerHTML = results.map(user => `
            <div class="search-result-item">
                <div class="result-avatar" onclick="viewUserProfile('${user.username}')" style="cursor:pointer;">
                    ${user.fullname.charAt(0).toUpperCase()}
                </div>
                <div class="result-info" onclick="viewUserProfile('${user.username}')" style="cursor:pointer;">
                    <h4>${user.fullname}</h4>
                    <p>@${user.username}</p>
                    ${user.bio ? `<p class="result-bio">${user.bio}</p>` : ''}
                    <div class="result-stats">
                        <span>${user.followersCount} followers</span>
                        <span>${user.followingCount} following</span>
                    </div>
                    ${user.isPrivate ? '<span class="private-badge">🔒 Private</span>' : ''}
                </div>
                <div class="result-actions">
                    ${getFollowButton(user)}
                    <button onclick="viewUserProfile('${user.username}')" class="view-profile-btn">👁️ View</button>
                </div>
            </div>
        `).join('');
    }
    
    searchResults.style.display = 'block';
}

function getFollowButton(user) {
    if (user.isFollowing) return `<button onclick="unfollowUser('${user.username}')" class="follow-btn unfollow">✅ Following</button>`;
    if (user.hasRequested) return `<button class="follow-btn requested" disabled>⏳ Requested</button>`;
    if (user.isPrivate) return `<button onclick="sendFollowRequest('${user.username}')" class="follow-btn request">👤 Request</button>`;
    return `<button onclick="followUser('${user.username}')" class="follow-btn follow">➕ Follow</button>`;
}

// ===== Follow/Unfollow System =====
function followUser(username) {
    const currentUser = getCurrentUser();
    if (!currentUser) { alert('Please login first!'); return; }
    if (username === currentUser.username) { alert('You cannot follow yourself!'); return; }
    
    let targetSocial = getUserSocialData(username) || {
        followers: [], following: [], followRequests: [], isPrivate: false,
        posts: [], bio: '', profilePicture: '', likes: [], totalLikes: 0
    };
    
    if (targetSocial.followers.includes(currentUser.username)) {
        alert('Already following!'); return;
    }
    
    targetSocial.followers.push(currentUser.username);
    saveUserSocialData(username, targetSocial);
    
    let currentSocial = getUserSocialData(currentUser.username) || {
        followers: [], following: [], followRequests: [], isPrivate: false,
        posts: [], bio: '', profilePicture: '', likes: [], totalLikes: 0
    };
    
    if (!currentSocial.following.includes(username)) {
        currentSocial.following.push(username);
        saveUserSocialData(currentUser.username, currentSocial);
    }
    
    createNotification(username, `${currentUser.username} started following you`, 'follow');
    
    searchUsers();
    loadFollowersList();
    loadFollowingList();
    if (typeof loadFriendsList === 'function') loadFriendsList();
    
    alert(`You are now following @${username}! ✅`);
    
    if (targetSocial.following && targetSocial.following.includes(currentUser.username)) {
        setTimeout(() => alert(`🎉 You and @${username} are now friends!`), 500);
    }
}

function sendFollowRequest(username) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    let targetSocial = getUserSocialData(username) || {
        followers: [], following: [], followRequests: [], isPrivate: true, posts: []
    };
    
    if (!targetSocial.followRequests.includes(currentUser.username)) {
        targetSocial.followRequests.push(currentUser.username);
        saveUserSocialData(username, targetSocial);
    }
    
    createNotification(username, `${currentUser.username} requested to follow you`, 'follow_request');
    searchUsers();
    alert(`Follow request sent to @${username}! ⏳`);
}

function unfollowUser(username) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    if (confirm(`Unfollow @${username}?`)) {
        let targetSocial = getUserSocialData(username);
        if (targetSocial) {
            targetSocial.followers = targetSocial.followers.filter(u => u !== currentUser.username);
            saveUserSocialData(username, targetSocial);
        }
        
        let currentSocial = getUserSocialData(currentUser.username);
        if (currentSocial) {
            currentSocial.following = currentSocial.following.filter(u => u !== username);
            saveUserSocialData(currentUser.username, currentSocial);
        }
        
        searchUsers();
        loadFollowersList();
        loadFollowingList();
        if (typeof loadFriendsList === 'function') loadFriendsList();
        
        const modal = document.getElementById('profileModal');
        if (modal && modal.style.display === 'flex') viewUserProfile(username);
        
        alert(`Unfollowed @${username}`);
    }
}

// ===== Accept/Reject Follow Request =====
function acceptFollowRequest(username) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    let currentSocial = getUserSocialData(currentUser.username);
    if (!currentSocial) return;
    
    if (!currentSocial.followers.includes(username)) currentSocial.followers.push(username);
    currentSocial.followRequests = currentSocial.followRequests.filter(u => u !== username);
    saveUserSocialData(currentUser.username, currentSocial);
    
    let requesterSocial = getUserSocialData(username) || {
        followers: [], following: [], followRequests: [], isPrivate: false,
        posts: [], likes: [], totalLikes: 0
    };
    
    if (!requesterSocial.following.includes(currentUser.username)) {
        requesterSocial.following.push(currentUser.username);
        saveUserSocialData(username, requesterSocial);
    }
    
    createNotification(username, `${currentUser.username} accepted your follow request`, 'follow_accept');
    
    loadNotifications();
    loadFollowersList();
    loadFollowRequests();
    if (typeof loadFriendsList === 'function') loadFriendsList();
    
    alert(`Accepted @${username}'s request! ✅`);
}

function rejectFollowRequest(username) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    let currentSocial = getUserSocialData(currentUser.username);
    if (!currentSocial) return;
    
    currentSocial.followRequests = currentSocial.followRequests.filter(u => u !== username);
    saveUserSocialData(currentUser.username, currentSocial);
    
    loadNotifications();
    loadFollowRequests();
    alert(`Rejected @${username}'s request`);
}

// ===== Toggle Privacy =====
function togglePrivacy() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const isPrivate = document.getElementById('accountPrivacy').checked;
    let socialData = getUserSocialData(currentUser.username);
    
    if (socialData) {
        socialData.isPrivate = isPrivate;
        saveUserSocialData(currentUser.username, socialData);
        alert(isPrivate ? 'Account is now private 🔒' : 'Account is now public 🌍');
    }
}

function loadPrivacySettings() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const socialData = getUserSocialData(currentUser.username);
    const privacyCheckbox = document.getElementById('accountPrivacy');
    
    if (socialData && privacyCheckbox) {
        privacyCheckbox.checked = socialData.isPrivate || false;
    }
}

// ===== Network Functions =====
function showNetworkTab(tab) {
    document.querySelectorAll('.network-tab').forEach(t => t.classList.remove('active'));
    const tabEl = document.getElementById(tab + 'Tab');
    if (tabEl) tabEl.classList.add('active');
    
    ['followersList', 'followingList', 'requestsList'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    
    const listEl = document.getElementById(tab + 'List');
    if (listEl) listEl.style.display = 'block';
    
    if (tab === 'followers') loadFollowersList();
    if (tab === 'following') loadFollowingList();
    if (tab === 'requests') loadFollowRequests();
}

function loadFollowersList() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const socialData = getUserSocialData(currentUser.username);
    const followersList = document.getElementById('followersList');
    const followersCount = document.getElementById('followersCount');
    
    if (!followersList) return;
    
    const followers = socialData ? socialData.followers : [];
    if (followersCount) followersCount.textContent = followers.length;
    
    if (followers.length === 0) {
        followersList.innerHTML = '<p class="empty-list">No followers yet</p>';
        return;
    }
    
    followersList.innerHTML = followers.map(username => {
        const userData = JSON.parse(localStorage.getItem('user_' + username));
        return `
            <div class="follower-item">
                <div class="follower-avatar" onclick="viewUserProfile('${username}')" style="cursor:pointer;">
                    ${userData && userData.fullname ? userData.fullname.charAt(0).toUpperCase() : '?'}
                </div>
                <div class="follower-info" onclick="viewUserProfile('${username}')" style="cursor:pointer;">
                    <strong>${userData ? userData.fullname : username}</strong>
                    <p>@${username}</p>
                </div>
            </div>
        `;
    }).join('');
}

function loadFollowingList() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const socialData = getUserSocialData(currentUser.username);
    const followingList = document.getElementById('followingList');
    const followingCount = document.getElementById('followingCount');
    
    if (!followingList) return;
    
    const following = socialData ? socialData.following : [];
    if (followingCount) followingCount.textContent = following.length;
    
    if (following.length === 0) {
        followingList.innerHTML = '<p class="empty-list">Not following anyone</p>';
        return;
    }
    
    followingList.innerHTML = following.map(username => {
        const userData = JSON.parse(localStorage.getItem('user_' + username));
        return `
            <div class="follower-item">
                <div class="follower-avatar" onclick="viewUserProfile('${username}')" style="cursor:pointer;">
                    ${userData && userData.fullname ? userData.fullname.charAt(0).toUpperCase() : '?'}
                </div>
                <div class="follower-info" onclick="viewUserProfile('${username}')" style="cursor:pointer;">
                    <strong>${userData ? userData.fullname : username}</strong>
                    <p>@${username}</p>
                </div>
                <button onclick="event.stopPropagation(); unfollowUser('${username}')" class="unfollow-btn-small">Unfollow</button>
            </div>
        `;
    }).join('');
}

function loadFollowRequests() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const socialData = getUserSocialData(currentUser.username);
    const requestsList = document.getElementById('requestsList');
    const requestsCount = document.getElementById('requestsCount');
    
    if (!requestsList) return;
    
    const requests = socialData ? socialData.followRequests : [];
    if (requestsCount) requestsCount.textContent = requests.length;
    
    if (requests.length === 0) {
        requestsList.innerHTML = '<p class="empty-list">No pending requests</p>';
        return;
    }
    
    requestsList.innerHTML = requests.map(username => {
        const userData = JSON.parse(localStorage.getItem('user_' + username));
        return `
            <div class="follower-item">
                <div class="follower-avatar" onclick="viewUserProfile('${username}')" style="cursor:pointer;">
                    ${userData && userData.fullname ? userData.fullname.charAt(0).toUpperCase() : '?'}
                </div>
                <div class="follower-info" onclick="viewUserProfile('${username}')" style="cursor:pointer;">
                    <strong>${userData ? userData.fullname : username}</strong>
                    <p>@${username}</p>
                    <p style="color: #f39c12; font-size: 0.85em;">Wants to follow you</p>
                </div>
                <div style="display: flex; gap: 5px;">
                    <button onclick="event.stopPropagation(); acceptFollowRequest('${username}')" class="accept-btn">✅</button>
                    <button onclick="event.stopPropagation(); rejectFollowRequest('${username}')" class="reject-btn">❌</button>
                </div>
            </div>
        `;
    }).join('');
}

// ===== Notifications =====
function createNotification(username, message, type) {
    let notifications = JSON.parse(localStorage.getItem('notifications_' + username) || '[]');
    
    notifications.unshift({
        message: message,
        type: type,
        date: new Date().toISOString(),
        read: false
    });
    
    if (notifications.length > 50) notifications = notifications.slice(0, 50);
    
    localStorage.setItem('notifications_' + username, JSON.stringify(notifications));
}

function getNotificationIcon(type) {
    switch(type) {
        case 'follow': return '👤';
        case 'follow_request': return '🔔';
        case 'follow_accept': return '✅';
        case 'message': return '💬';
        case 'like': return '❤️';
        default: return '📢';
    }
}

function loadNotifications() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const notifications = JSON.parse(localStorage.getItem('notifications_' + currentUser.username) || '[]');
    const notificationsList = document.getElementById('notificationsList');
    const notificationBadge = document.getElementById('notificationBadge');
    
    if (!notificationsList) return;
    
    const unreadCount = notifications.filter(n => !n.read).length;
    if (notificationBadge) {
        notificationBadge.textContent = unreadCount;
        notificationBadge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
    }
    
    if (notifications.length === 0) {
        notificationsList.innerHTML = '<p class="empty-list">No notifications</p>';
        return;
    }
    
    notificationsList.innerHTML = notifications.map((notif, index) => `
        <div class="notification-item ${notif.read ? 'read' : 'unread'}" onclick="markNotificationRead(${index})">
            <div class="notification-icon">${getNotificationIcon(notif.type)}</div>
            <div class="notification-content">
                <p>${notif.message}</p>
                <small>${new Date(notif.date).toLocaleString()}</small>
            </div>
            ${notif.type === 'follow_request' ? `
                <div class="notification-actions">
                    <button onclick="event.stopPropagation(); acceptFollowRequest('${notif.message.split(' ')[0]}')" class="accept-btn">✅</button>
                    <button onclick="event.stopPropagation(); rejectFollowRequest('${notif.message.split(' ')[0]}')" class="reject-btn">❌</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

function markNotificationRead(index) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    let notifications = JSON.parse(localStorage.getItem('notifications_' + currentUser.username) || '[]');
    if (notifications[index]) {
        notifications[index].read = true;
        localStorage.setItem('notifications_' + currentUser.username, JSON.stringify(notifications));
        loadNotifications();
    }
}

// ===== Hide Search Results =====
document.addEventListener('click', function(e) {
    const searchContainer = document.querySelector('.search-container-large');
    const searchResults = document.getElementById('searchResults');
    
    if (searchContainer && searchResults && !searchContainer.contains(e.target)) {
        searchResults.style.display = 'none';
    }
});

// ===== Load Messages Count =====
function loadMessages() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    let totalUnread = 0;
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('chat_') && key.includes(currentUser.username)) {
            const messages = JSON.parse(localStorage.getItem(key) || '[]');
            messages.forEach(msg => {
                if (msg.to === currentUser.username && !msg.read) totalUnread++;
            });
        }
    }
    
    const messageCount = document.getElementById('messageCount');
    if (messageCount) messageCount.textContent = totalUnread;
}