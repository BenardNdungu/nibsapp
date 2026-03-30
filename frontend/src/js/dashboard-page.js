/* ══════════════════════════════════════════════════
   DASHBOARD PAGE INITIALIZATION
══════════════════════════════════════════════════ */

// Ensure user is authenticated
if (!isAuthenticated()) {
  window.location.href = 'login.html';
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Fetch user stats and data
    await loadDashboardData();

    // Set up real-time updates
    setupEventListeners();
  } catch (error) {
    console.error('Error loading dashboard:', error);
    showToast('Error loading dashboard data', 'danger');
  }
});

// Load all dashboard data from API
async function loadDashboardData() {
  try {
    // Fetch user stats
    const statsResponse = await api.auth.getMe();
    const user = statsResponse.data;

    // Update time-based greeting
    const h = new Date().getHours();
    const prefix = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    document.getElementById('greetTime').textContent = prefix;
    document.getElementById('greetName').textContent = `Welcome back, ${user.first_name}! 👋`;
    document.getElementById('greetSub').innerHTML = `You're in <strong>${user.department || 'Your Department'}</strong> · Year ${user.year_of_study || '?'}`;
    document.getElementById('greetEmoji').textContent = h < 12 ? '☀️' : h < 17 ? '📚' : '🌙';

    // Get initials
    const initials = (user.first_name[0] + (user.last_name[0] || '')).toUpperCase();

    // Update topbar / sidebar identity
    document.getElementById('topbarAv').textContent = initials;
    document.getElementById('sbAv').textContent = initials;
    document.getElementById('sbName').textContent = `${user.first_name} ${user.last_name}`;
    document.getElementById('sbDept').textContent = `${user.department || 'Department'} · Year ${user.year_of_study || '?'}`;
    document.getElementById('sbCredits').textContent = (user.credits_balance || 0).toLocaleString();
    document.getElementById('composeAv').textContent = initials;

    // Fetch and display posts, events, clubs in parallel
    const [postsData, eventsData, clubsData, trendingData, leaderboardData] = await Promise.all([
      api.posts.getAll(1).catch(err => ({ data: [], count: 0 })),
      api.events.getAll().catch(err => ({ data: [], count: 0 })),
      api.clubs.getAll().catch(err => ({ data: [], count: 0 })),
      api.users.getTrending().catch(err => ({ data: [] })),
      api.users.getLeaderboard().catch(err => ({ data: [] }))
    ]);

    // Count user's activity
    const myPostsCount = postsData.data?.filter(p => p.user_id === user.id).length || 0;
    const myClubsCount = clubsData.data?.length || 0;

    // Update stats with animation
    countUp('s-posts', myPostsCount, 'd-posts', '+' + Math.max(0, myPostsCount - 1) + ' this week');
    countUp('s-comments', 0, 'd-comments', '+0 this week');
    countUp('s-materials', 0, 'd-materials', '');
    countUp('s-credits', user.credits_balance || 0, 'd-credits', '+0 today');

    // Update club badge
    document.getElementById('clubBadge').textContent = myClubsCount;

    // Render widgets with fetched data
    renderTrending(trendingData.data || []);
    renderEvents(eventsData.data || []);
    renderLeaderboard(leaderboardData.data || []);
    renderNotifications([]);
    renderActivityChart();

    // Render posts with delay
    setTimeout(() => renderPosts(postsData.data || []), 300);

  } catch (error) {
    console.error('Error loading dashboard data:', error);
    throw error;
  }
}

function countUp(elId, target, deltaId, deltaText) {
  const el = document.getElementById(elId);
  if (!el) return;

  const dEl = document.getElementById(deltaId);
  let current = 0;
  const step = Math.ceil(target / 30);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current.toLocaleString();
    if (current >= target) {
      clearInterval(timer);
      if (dEl && deltaText) {
        dEl.innerHTML = `<i class="fas fa-arrow-up"></i> ${deltaText}`;
      }
    }
  }, 40);
}

function renderPosts(posts) {
  const feed = document.getElementById('feedContainer');
  if (!feed) return;

  feed.innerHTML = '';

  if (!posts || posts.length === 0) {
    feed.innerHTML = '<div style="text-align:center;padding:2rem;color:#999;"><p>No posts yet. Be the first to post! 📝</p></div>';
    return;
  }

  posts.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'post-card';
    div.style.animationDelay = `${i * 0.08}s`;

    const userInitials = (p.first_name[0] + (p.last_name[0] || '')).toUpperCase();
    const colors = [
      'linear-gradient(135deg,#3b82f6,#60a5fa)',
      'linear-gradient(135deg,#a855f7,#c084fc)',
      'linear-gradient(135deg,#16a34a,#4ade80)',
      'linear-gradient(135deg,#f59e0b,#fde68a)',
      'linear-gradient(135deg,#ef4444,#fca5a5)'
    ];
    const color = colors[i % colors.length];

    const formattedTime = new Date(p.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    div.innerHTML = `
            <div class="post-head">
                <div class="post-av" style="background:${color};color:white;">${userInitials}</div>
                <div class="post-meta">
                    <div class="post-author">${p.first_name} ${p.last_name}</div>
                    <div class="post-time"><i class="fas fa-clock" style="font-size:.68rem;margin-right:.2rem;"></i>${formattedTime}</div>
                </div>
                <button class="post-more"><i class="fas fa-ellipsis"></i></button>
            </div>
            <div class="post-body">${p.content}</div>
            <div class="post-footer">
                <button class="rxn-btn ${p.is_liked ? 'liked' : ''}" onclick="togglePostLike(this, ${p.id})">
                    <i class="fas fa-heart"></i> <span class="like-count">${p.likes_count}</span>
                </button>
                <button class="rxn-btn"><i class="fas fa-comment"></i> ${p.comments_count}</button>
                <div class="post-spacer"></div>
                <button class="share-btn"><i class="fas fa-share-nodes"></i> Share</button>
            </div>`;
    feed.appendChild(div);
  });
}

function renderTrending(trending) {
  const trendingList = document.getElementById('trendingList');
  if (!trendingList) return;

  if (!trending || trending.length === 0) {
    trendingList.innerHTML = '<div style="padding:1rem;color:#999;">No trending topics yet</div>';
    return;
  }

  trendingList.innerHTML = trending.slice(0, 5).map((t, i) => `
        <div class="trend-item">
            <span class="trend-rank">${i + 1}</span>
            <div class="trend-info">
                <div class="trend-tag">${t.tag || '#trending'}</div>
                <div class="trend-count">${t.count} posts today</div>
            </div>
            <i class="fas fa-chevron-right" style="font-size:.72rem;color:var(--ink-muted);"></i>
        </div>`).join('');
}

function renderEvents(events) {
  const eventsList = document.getElementById('eventsList');
  if (!eventsList) return;

  if (!events || events.length === 0) {
    eventsList.innerHTML = '<div style="padding:1rem;color:#999;">No upcoming events</div>';
    return;
  }

  eventsList.innerHTML = events.slice(0, 3).map(e => {
    const eventDate = new Date(e.event_date + ' ' + (e.start_time || '09:00'));
    const month = eventDate.toLocaleDateString('en-US', { month: 'short' });
    const day = eventDate.getDate();
    const time = `${eventDate.getHours()}:${String(eventDate.getMinutes()).padStart(2, '0')}${eventDate.getHours() >= 12 ? 'PM' : 'AM'}`;

    return `
            <div class="event-item">
                <div class="event-date">
                    <div class="event-month">${month}</div>
                    <div class="event-day">${day}</div>
                </div>
                <div style="flex:1">
                    <div class="event-name">${e.title}</div>
                    <div class="event-time"><i class="fas fa-clock"></i>${time} · ${e.location || 'TBD'}</div>
                </div>
                <button class="btn-ev" onclick="rsvpEvent(${e.id})">RSVP</button>
            </div>`;
  }).join('');
}

function renderActivity() {
  const u = getCurrentUser();
  if (!u) return;

  const activityList = document.getElementById('activityList');
  if (!activityList) return;

  activityList.innerHTML = [
    { icon: 'fa-pen-nib', label: 'Posts', val: 0 },
    { icon: 'fa-comments', label: 'Comments', val: 0 },
    { icon: 'fa-file-arrow-up', label: 'Materials shared', val: 0 },
    { icon: 'fa-users', label: 'Clubs joined', val: 0 },
  ].map(r => `
        <div class="act-row">
            <span class="act-lbl"><i class="fas ${r.icon}"></i>${r.label}</span>
            <span class="act-val">${r.val}</span>
        </div>`).join('');
}

function renderLeaderboard(leaderboard) {
  const leaderboardList = document.getElementById('leaderboardList');
  if (!leaderboardList) return;

  if (!leaderboard || leaderboard.length === 0) {
    leaderboardList.innerHTML = '<div style="padding:1rem;color:#999;">Loading leaderboard...</div>';
    return;
  }

  const ranks = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
  leaderboardList.innerHTML = leaderboard.slice(0, 5).map((l, i) => {
    const initials = (l.first_name[0] + (l.last_name[0] || '')).toUpperCase();
    const colors = [
      { bg: 'linear-gradient(135deg,#f59e0b,#fde68a)', text: '#78350f' },
      { bg: 'linear-gradient(135deg,#6b7280,#d1d5db)', text: '#111' },
      { bg: 'linear-gradient(135deg,#92400e,#d97706)', text: '#fff' },
      { bg: 'linear-gradient(135deg,#4b5563,#9ca3af)', text: '#fff' },
      { bg: 'linear-gradient(135deg,#6366f1,#818cf8)', text: '#fff' }
    ];
    const color = colors[i];

    return `
            <div class="lb-item">
                <div class="lb-rank">${ranks[i] || i + 1}</div>
                <div class="lb-av" style="background:${color.bg};color:${color.text};">${initials}</div>
                <div class="lb-info">
                    <div class="lb-name">${l.first_name} ${l.last_name}</div>
                    <div class="lb-dept">${l.department || 'N/A'}</div>
                </div>
                <div class="lb-cred"><i class="fas fa-coins"></i>${(l.credits_balance || 0).toLocaleString()}</div>
            </div>`;
  }).join('');
}

function renderNotifications(notifications) {
  const notifList = document.getElementById('notifList');
  if (!notifList) return;

  const defaultNotifications = [
    { icon: 'fas fa-bell', iconBg: 'rgba(201,147,58,.1)', iconColor: 'var(--gold)', msg: 'Welcome to NIBS Connect!', when: 'Just now', unread: true }
  ];

  const toRender = notifications?.length > 0 ? notifications : defaultNotifications;

  notifList.innerHTML = toRender.map(n => `
        <div class="notif-item ${n.unread ? 'unread' : ''}">
            <div class="notif-ic" style="background:${n.iconBg};color:${n.iconColor};"><i class="${n.icon}"></i></div>
            <div class="notif-txt">
                <div class="notif-msg">${n.msg}</div>
                <div class="notif-when">${n.when}</div>
            </div>
        </div>`).join('');
}

function renderActivityChart() {
  const canvasEl = document.getElementById('activityChart');
  if (!canvasEl) return;

  const ctx = canvasEl.getContext('2d');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const activityData = [2, 5, 3, 8, 4, 6, 12];

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [{
        label: 'Posts',
        data: activityData,
        borderColor: 'var(--gold)',
        backgroundColor: 'rgba(201,147,58,.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: 'var(--gold)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true, grid: { drawBorder: false, color: 'rgba(0,0,0,.05)' } },
        x: { grid: { drawBorder: false, display: false } }
      }
    }
  });
}

async function togglePostLike(btn, postId) {
  try {
    await api.posts.like(postId);
    btn.classList.toggle('liked');
    const count = btn.querySelector('.like-count');
    count.textContent = parseInt(count.textContent) + (btn.classList.contains('liked') ? 1 : -1);
  } catch (error) {
    showToast('Error liking post', 'danger');
  }
}

async function rsvpEvent(eventId) {
  try {
    await api.events.rsvp(eventId, 'attending');
    showToast('RSVP successful!', 'success');
  } catch (error) {
    showToast('Error registering for event', 'danger');
  }
}

function setupEventListeners() {
  // Notification toggle
  const notifToggle = document.getElementById('notifToggle');
  const notifPanel = document.querySelector('.notif-panel');

  if (notifToggle && notifPanel) {
    notifToggle.addEventListener('click', () => {
      notifPanel.classList.toggle('open');
    });
  }

  // Hamburger menu
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.querySelector('.sidebar-overlay');

  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      if (sidebarOverlay) sidebarOverlay.classList.toggle('show');
    });
  }
}

// Add missing methods to api object if they don't exist
if (!api.users) {
  api.users = {
    getTrending: () => apiRequest('/users/trending'),
    getStats: () => apiRequest('/users/stats'),
    getNotifications: () => apiRequest('/users/notifications'),
    getLeaderboard: () => apiRequest('/users/leaderboard')
  };
}

if (!api.events) {
  api.events = {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/events?${query}`);
    },
    rsvp: (eventId, status) => apiRequest(`/events/${eventId}/rsvp`, {
      method: 'POST',
      body: JSON.stringify({ status })
    })
  };
}

// Interactions
function submitPost() {
  const ta = document.getElementById('postContent');
  const text = ta.value.trim();
  if (!text) {
    showToast('Please write something to post!', 'warning');
    return;
  }

  // Call API to create post
  api.posts.create({ content: text, visibility: 'public' })
    .then(() => {
      showToast('Post created successfully!', 'success');
      ta.value = '';
      ta.style.height = 'auto';
      // Reload posts
      loadDashboardData().catch(console.error);
    })
    .catch(error => {
      showToast(error.message || 'Error creating post', 'danger');
    });
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
}
