/* ══════════════════════════════════════════════════
   Admin Dashboard Page Script
   ══════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════
   DATA STORE
══════════════════════════════════════════════════ */
const DB = {
    kpis: [
        { label: 'Total Students', val: 4218, delta: '+124 this month', deltaType: 'up', icon: 'fas fa-users', color: 'gold' },
        { label: 'Active Posts', val: 1847, delta: '+38 today', deltaType: 'up', icon: 'fas fa-newspaper', color: 'green' },
        { label: 'Study Materials', val: 632, delta: '+12 this week', deltaType: 'up', icon: 'fas fa-book-open', color: 'blue' },
        { label: 'Active Clubs', val: 24, delta: 'No change', deltaType: 'neu', icon: 'fas fa-shield', color: 'purple' },
    ],
    regChart: {
        '7d': { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], data: [12, 19, 8, 24, 15, 9, 18], label: 'Last 7 days' },
        '30d': { labels: ['W1', 'W2', 'W3', 'W4'], data: [84, 97, 66, 112], label: 'Last 30 days' },
        'all': { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], data: [180, 220, 190, 280, 310, 245], label: 'All time' },
    },
    deptChart: {
        labels: ['IT', 'Business', 'Accounting', 'Engineering', 'Hospitality'],
        data: [1240, 890, 720, 680, 688],
        colors: ['#c9933a', '#3b82f6', '#a855f7', '#22c55e', '#f59e0b']
    },
    students: Array.from({ length: 42 }, (_, i) => {
        const fnames = ['Amara', 'Kelvin', 'Fatima', 'Otieno', 'Jane', 'Brian', 'Wanjiku', 'Juma', 'Aisha', 'Samuel', 'Grace', 'Peter', 'Mercy', 'David', 'Lucia'];
        const lnames = ['Osei', 'Mwangi', 'Abdullahi', 'James', 'Wanjiku', 'Kamau', 'Muthoni', 'Odhiambo', 'Hassan', 'Njoroge', 'Auma', 'Wekesa', 'Njeri', 'Mutua', 'Otieno'];
        const depts = ['Information Technology', 'Business Management', 'Accounting', 'Engineering', 'Hospitality'];
        const years = ['Year 1', 'Year 2', 'Year 3', 'Year 4'];
        const statuses = ['Active', 'Active', 'Active', 'Active', 'Inactive', 'Suspended'];
        const fn = fnames[i % fnames.length], ln = lnames[(i + 3) % lnames.length];
        return {
            id: `NIBS/2024/${String(i + 1).padStart(3, '0')}`,
            name: `${fn} ${ln}`, initials: `${fn[0]}${ln[0]}`,
            color: `hsl(${(i * 47) % 360},60%,55%)`,
            email: `${fn.toLowerCase()}.${ln.toLowerCase()}@nibs.ac.ke`,
            dept: depts[i % depts.length],
            year: years[i % years.length],
            status: statuses[i % statuses.length],
            credits: Math.floor(Math.random() * 1200) + 200,
            joined: `${['Jan', 'Feb', 'Mar', 'Apr', 'May'][i % 5]} 2024`
        };
    }),
    posts: [
        { id: 1, author: 'Kelvin Mwangi', dept: 'IT', content: 'Binary Trees and AVL Trees notes uploaded...', tag: 'Academic', status: 'Flagged', reports: 2, time: '2h ago' },
        { id: 2, author: 'Anonymous', dept: '—', content: 'Inappropriate content regarding exam cheating...', tag: 'General', status: 'Flagged', reports: 5, time: '4h ago' },
        { id: 3, author: 'Test Account', dept: '—', content: 'Spam post with external links...', tag: 'General', status: 'Flagged', reports: 8, time: '1d ago' },
        { id: 4, author: 'Fatima Abdullahi', dept: 'Council', content: 'Career Fair reminder post', tag: 'Event', status: 'Active', reports: 0, time: '5h ago' },
        { id: 5, author: 'Otieno James', dept: 'Tech Club', content: 'Hackathon results announcement', tag: 'Club', status: 'Active', reports: 0, time: '1d ago' },
    ],
    clubs: [
        { name: 'Tech Club', members: 120, leader: 'Otieno James', status: 'Active', events: 8 },
        { name: 'Debate Society', members: 64, leader: 'Amina Hassan', status: 'Active', events: 5 },
        { name: 'Finance Club', members: 89, leader: 'Grace Auma', status: 'Active', events: 3 },
        { name: 'Drama Club', members: 45, leader: 'Peter Wekesa', status: 'Inactive', events: 0 },
        { name: 'Entrepreneurs Hub', members: 102, leader: 'Mercy Njeri', status: 'Active', events: 6 },
    ],
    events: [
        { name: 'Tech Innovation Workshop', date: '30 Mar 2025', venue: 'LH 3', organizer: 'Tech Club', rsvp: 67, status: 'Upcoming' },
        { name: 'Career Fair 2025', date: '4 Apr 2025', venue: 'Main Hall', organizer: 'Admin', rsvp: 312, status: 'Upcoming' },
        { name: 'CAT 2 — IT', date: '9 Apr 2025', venue: 'Block B', organizer: 'IT Dept', rsvp: 200, status: 'Scheduled' },
        { name: 'Annual Sports Day', date: '20 Apr 2025', venue: 'Sports Ground', organizer: 'Admin', rsvp: 480, status: 'Upcoming' },
    ],
    activity: [
        { icon: 'fas fa-user-plus', bg: 'rgba(34,197,94,.12)', color: '#22c55e', msg: 'New student registered: <strong>Amara Osei</strong>', time: 'Just now' },
        { icon: 'fas fa-flag', bg: 'rgba(239,68,68,.12)', color: '#ef4444', msg: 'Post flagged for review by moderation system', time: '3m ago' },
        { icon: 'fas fa-book', bg: 'rgba(59,130,246,.12)', color: '#3b82f6', msg: '<strong>12</strong> new study materials uploaded today', time: '15m ago' },
        { icon: 'fas fa-trophy', bg: 'rgba(201,147,58,.12)', color: 'var(--gold)', 'msg': 'Leaderboard updated — Jane Wanjiku leads with 1,240 pts', time: '1h ago' },
        { icon: 'fas fa-shield', bg: 'rgba(168,85,247,.12)', color: '#a855f7', msg: 'Tech Club requested event approval for Workshop', time: '2h ago' },
    ],
    health: [
        { label: 'Uptime', val: '99.8%', fill: 99.8, color: 'var(--green)' },
        { label: 'Storage', val: '61%', fill: 61, color: 'var(--gold)' },
        { label: 'Active Sessions', val: '284', fill: 71, color: 'var(--blue)' },
        { label: 'API Response', val: '142ms', fill: 28, color: 'var(--purple)' },
    ],
    materials: [
        { title: 'Binary Trees Notes', author: 'Kelvin Mwangi', dept: 'IT', type: 'PDF', downloads: 134, uploaded: '24 Mar 2025' },
        { title: 'Microeconomics Summary', author: 'Jane Wanjiku', dept: 'Business', type: 'DOCX', downloads: 89, uploaded: '22 Mar 2025' },
        { title: 'Accounting Formulas', author: 'Wanjiku Muthoni', dept: 'Accounting', type: 'PDF', downloads: 201, uploaded: '20 Mar 2025' },
        { title: 'Engineering Drawing Templates', author: 'Brian Kamau', dept: 'Engineering', type: 'ZIP', downloads: 56, uploaded: '18 Mar 2025' },
    ],
    engagementChart: {
        labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
        posts: [320, 410, 290, 520, 480, 610],
        comments: [890, 1020, 780, 1340, 1200, 1580]
    }
};

let currentPeriod = '7d';
let currentPage = 1;
const PER_PAGE = 10;
let filteredStudents = [...DB.students];
let regChartInstance, deptChartInstance, engChartInstance, contentChartInstance;

/* ══════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════ */
function init() {
    document.getElementById('studentCount').textContent = DB.students.length;
    renderKPIs();
    renderCharts();
    renderRecentStudents();
    renderActivityFeed();
    renderHealth();
    renderFullStudents();
    renderPosts();
    renderClubs();
    renderEvents();
    renderMaterials();

    // live activity ticker
    setInterval(addLiveActivity, 8000);
}

/* ══════════════════════════════════════════════════
   KPIs
══════════════════════════════════════════════════ */
function renderKPIs() {
    document.getElementById('kpiRow').innerHTML = DB.kpis.map(k => `
    <div class="kpi-card ${k.color} fade-in">
      <div class="kpi-top">
        <span class="kpi-lbl">${k.label}</span>
        <div class="kpi-icon ${k.color}"><i class="${k.icon}"></i></div>
      </div>
      <div class="kpi-val" data-target="${k.val}">0</div>
      <div class="kpi-delta delta-${k.deltaType}">
        ${k.deltaType === 'up' ? '<i class="fas fa-arrow-up"></i>' : k.deltaType === 'dn' ? '<i class="fas fa-arrow-down"></i>' : '<i class="fas fa-minus"></i>'}
        ${k.delta}
      </div>
    </div>`).join('');

    document.querySelectorAll('.kpi-val').forEach(el => {
        const target = parseInt(el.dataset.target);
        let cur = 0; const step = Math.ceil(target / 40);
        const t = setInterval(() => { cur = Math.min(cur + step, target); el.textContent = cur.toLocaleString(); if (cur >= target) clearInterval(t); }, 35);
    });
}

/* ══════════════════════════════════════════════════
   CHARTS
══════════════════════════════════════════════════ */
const CHART_DEFAULTS = {
    color: { text: '#7a9ab8', grid: 'rgba(255,255,255,.05)' },
    font: { family: "'DM Sans'" }
};

function chartOptions(extra = {}) {
    return {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { grid: { display: false }, ticks: { color: CHART_DEFAULTS.color.text, font: CHART_DEFAULTS.font } },
            y: { grid: { color: CHART_DEFAULTS.color.grid }, ticks: { color: CHART_DEFAULTS.color.text, font: CHART_DEFAULTS.font }, beginAtZero: true }
        },
        ...extra
    };
}

function renderCharts() {
    // Registration chart
    const rd = DB.regChart[currentPeriod];
    if (regChartInstance) regChartInstance.destroy();
    regChartInstance = new Chart(document.getElementById('regChart'), {
        type: 'bar',
        data: {
            labels: rd.labels,
            datasets: [{ data: rd.data, backgroundColor: 'rgba(201,147,58,.65)', borderColor: 'var(--gold)', borderWidth: 1.5, borderRadius: 5 }]
        },
        options: chartOptions()
    });

    // Dept doughnut
    if (deptChartInstance) deptChartInstance.destroy();
    deptChartInstance = new Chart(document.getElementById('deptChart'), {
        type: 'doughnut',
        data: {
            labels: DB.deptChart.labels,
            datasets: [{ data: DB.deptChart.data, backgroundColor: DB.deptChart.colors, borderColor: 'var(--surface)', borderWidth: 3 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'right', labels: { color: '#7a9ab8', font: { family: "'DM Sans'", size: 11 }, boxWidth: 12, padding: 14 } }
            }
        }
    });
}

function renderAnalyticsCharts() {
    if (engChartInstance) return;
    const ec = DB.engagementChart;
    engChartInstance = new Chart(document.getElementById('engagementChart'), {
        type: 'bar',
        data: {
            labels: ec.labels,
            datasets: [
                { label: 'Posts', data: ec.posts, backgroundColor: 'rgba(201,147,58,.7)', borderRadius: 5, borderColor: 'var(--gold)', borderWidth: 1 },
                { label: 'Comments', data: ec.comments, backgroundColor: 'rgba(59,130,246,.6)', borderRadius: 5, borderColor: '#3b82f6', borderWidth: 1 }
            ]
        },
        options: {
            ...chartOptions(),
            plugins: { legend: { display: true, labels: { color: '#7a9ab8', font: { family: "'DM Sans'", size: 11 } } } }
        }
    });

    contentChartInstance = new Chart(document.getElementById('contentChart'), {
        type: 'line',
        data: {
            labels: ec.labels,
            datasets: [{
                label: 'Materials',
                data: [45, 78, 52, 98, 112, 134],
                borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,.1)',
                fill: true, tension: .4, borderWidth: 2, pointRadius: 4, pointBackgroundColor: '#a855f7'
            }]
        },
        options: chartOptions()
    });
}

/* ══════════════════════════════════════════════════
   TABLES
══════════════════════════════════════════════════ */
function studentRow(s) {
    const statusMap = { Active: 'pill-green', Inactive: 'pill-gold', Suspended: 'pill-red' };
    return `<tr>
    <td><div class="td-av"><div class="av-sm" style="background:${s.color};color:#fff;">${s.initials}</div><div><div class="td-name">${s.name}</div><div class="td-sub">${s.email}</div></div></div></td>
    <td>${s.id}</td>
    <td>${s.dept.replace('Information Technology', 'IT').replace('Business Management', 'Business')}</td>
    <td>${s.year}</td>
    <td><span class="pill ${statusMap[s.status] || 'pill-blue'}">${s.status}</span></td>
    <td style="color:var(--gold);font-weight:600;"><i class="fas fa-coins" style="font-size:.75rem;margin-right:.25rem;"></i>${s.credits.toLocaleString()}</td>
    <td>
      <button class="tbl-action act-view"><i class="fas fa-eye"></i> View</button>
      <button class="tbl-action act-edit"><i class="fas fa-pen"></i></button>
      <button class="tbl-action act-del" onclick="deleteStudent('${s.id}')"><i class="fas fa-trash"></i></button>
    </td>
  </tr>`;
}

function renderRecentStudents() {
    const t = document.getElementById('recentStudentsTable');
    t.innerHTML = `<thead><tr><th>Student</th><th>ID</th><th>Department</th><th>Year</th><th>Status</th><th>Credits</th></tr></thead>
  <tbody>${DB.students.slice(0, 6).map(s => {
        const statusMap = { Active: 'pill-green', Inactive: 'pill-gold', Suspended: 'pill-red' };
        return `<tr>
      <td><div class="td-av"><div class="av-sm" style="background:${s.color};color:#fff;">${s.initials}</div><div><div class="td-name">${s.name}</div><div class="td-sub">${s.dept.substring(0, 20)}</div></div></div></td>
      <td>${s.id}</td>
      <td>${s.dept.replace('Information Technology', 'IT')}</td>
      <td>${s.year}</td>
      <td><span class="pill ${statusMap[s.status] || 'pill-blue'}">${s.status}</span></td>
      <td style="color:var(--gold);font-weight:600;">${s.credits.toLocaleString()}</td>
    </tr>`;
    }).join('')}</tbody>`;
}

function renderFullStudents() {
    const start = (currentPage - 1) * PER_PAGE;
    const page = filteredStudents.slice(start, start + PER_PAGE);
    const t = document.getElementById('fullStudentsTable');
    t.innerHTML = `<thead><tr><th>Student</th><th>Student ID</th><th>Department</th><th>Year</th><th>Status</th><th>Credits</th><th>Actions</th></tr></thead>
  <tbody>${page.map(studentRow).join('')}</tbody>`;
    document.getElementById('pgInfo').textContent = `Showing ${start + 1}–${Math.min(start + PER_PAGE, filteredStudents.length)} of ${filteredStudents.length}`;
}

function filterStudents(query) {
    const q = (document.getElementById('userSearch')?.value || '').toLowerCase();
    const dept = document.getElementById('deptFilter')?.value || '';
    const status = document.getElementById('statusFilter')?.value || '';
    filteredStudents = DB.students.filter(s =>
        (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)) &&
        (!dept || s.dept === dept) &&
        (!status || s.status === status)
    );
    currentPage = 1;
    renderFullStudents();
}

function deleteStudent(id) {
    if (!confirm(`Remove student ${id}?`)) return;
    const idx = DB.students.findIndex(s => s.id === id);
    if (idx > -1) { DB.students.splice(idx, 1); filteredStudents = [...DB.students]; renderFullStudents(); renderRecentStudents(); }
}

function changePage(dir) {
    const maxPage = Math.ceil(filteredStudents.length / PER_PAGE);
    currentPage = Math.max(1, Math.min(maxPage, currentPage + dir));
    renderFullStudents();
    document.querySelectorAll('.pg-btn[id]').forEach((b, i) => b.classList.toggle('active', i + 1 === currentPage));
}

function renderPosts() {
    const statusMap = { Flagged: 'pill-red', Active: 'pill-green', Removed: 'pill-gold' };
    document.getElementById('postsTable').innerHTML = `
    <thead><tr><th>Author</th><th>Content</th><th>Tag</th><th>Reports</th><th>Status</th><th>Time</th><th>Actions</th></tr></thead>
    <tbody>${DB.posts.map(p => `<tr>
      <td><div class="td-name">${p.author}</div><div class="td-sub">${p.dept}</div></td>
      <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-dim);">${p.content}</td>
      <td><span class="pill pill-blue">${p.tag}</span></td>
      <td style="color:${p.reports > 3 ? '#ef4444' : 'var(--text)'};font-weight:600;">${p.reports}</td>
      <td><span class="pill ${statusMap[p.status]}">${p.status}</span></td>
      <td style="color:var(--text-dim);">${p.time}</td>
      <td><button class="tbl-action act-view">Review</button><button class="tbl-action act-del" style="margin-left:.3rem;">Remove</button></td>
    </tr>`).join('')}</tbody>`;
}

function renderClubs() {
    document.getElementById('clubsTable').innerHTML = `
    <thead><tr><th>Club Name</th><th>Leader</th><th>Members</th><th>Events Held</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${DB.clubs.map(c => `<tr>
      <td class="td-name">${c.name}</td>
      <td style="color:var(--text-dim);">${c.leader}</td>
      <td><strong>${c.members}</strong></td>
      <td>${c.events}</td>
      <td><span class="pill ${c.status === 'Active' ? 'pill-green' : 'pill-gold'}">${c.status}</span></td>
      <td><button class="tbl-action act-view">View</button><button class="tbl-action act-edit" style="margin-left:.3rem;">Edit</button></td>
    </tr>`).join('')}</tbody>`;
}

function renderEvents() {
    document.getElementById('eventsTable').innerHTML = `
    <thead><tr><th>Event</th><th>Date</th><th>Venue</th><th>Organizer</th><th>RSVPs</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${DB.events.map(e => `<tr>
      <td class="td-name">${e.name}</td>
      <td style="color:var(--text-dim);">${e.date}</td>
      <td style="color:var(--text-dim);">${e.venue}</td>
      <td style="color:var(--text-dim);">${e.organizer}</td>
      <td><strong>${e.rsvp}</strong></td>
      <td><span class="pill pill-blue">${e.status}</span></td>
      <td><button class="tbl-action act-edit">Edit</button><button class="tbl-action act-del" style="margin-left:.3rem;">Cancel</button></td>
    </tr>`).join('')}</tbody>`;
}

function renderMaterials() {
    document.getElementById('materialsTable').innerHTML = `
    <thead><tr><th>Title</th><th>Author</th><th>Department</th><th>Type</th><th>Downloads</th><th>Uploaded</th><th>Actions</th></tr></thead>
    <tbody>${DB.materials.map(m => `<tr>
      <td class="td-name">${m.title}</td>
      <td style="color:var(--text-dim);">${m.author}</td>
      <td>${m.dept}</td>
      <td><span class="pill pill-purple">${m.type}</span></td>
      <td><strong>${m.downloads}</strong></td>
      <td style="color:var(--text-dim);">${m.uploaded}</td>
      <td><button class="tbl-action act-view">View</button><button class="tbl-action act-del" style="margin-left:.3rem;">Remove</button></td>
    </tr>`).join('')}</tbody>`;
}

/* ══════════════════════════════════════════════════
   ACTIVITY + HEALTH
══════════════════════════════════════════════════ */
function renderActivityFeed() {
    document.getElementById('activityFeed').innerHTML = DB.activity.map(a => `
    <div class="af-item">
      <div class="af-dot" style="background:${a.bg};color:${a.color};"><i class="${a.icon}"></i></div>
      <div class="af-info"><div class="af-msg">${a.msg}</div><div class="af-time">${a.time}</div></div>
    </div>`).join('');
}

const liveEvents = [
    { icon: 'fas fa-comment', bg: 'rgba(59,130,246,.12)', color: '#3b82f6', msg: 'New comment on Tech Club post', time: 'Just now' },
    { icon: 'fas fa-user-plus', bg: 'rgba(34,197,94,.12)', color: '#22c55e', msg: 'Student <strong>David Mutua</strong> registered', time: 'Just now' },
    { icon: 'fas fa-heart', bg: 'rgba(239,68,68,.12)', color: '#ef4444', msg: 'Career Fair post reached 100 likes', time: 'Just now' },
    { icon: 'fas fa-book', bg: 'rgba(168,85,247,.12)', color: '#a855f7', msg: 'New material uploaded: Hospitality Notes', time: 'Just now' },
];
let liveIdx = 0;
function addLiveActivity() {
    const ev = liveEvents[liveIdx++ % liveEvents.length];
    DB.activity.unshift(ev);
    if (DB.activity.length > 8) DB.activity.pop();
    renderActivityFeed();
}

function renderHealth() {
    document.getElementById('statusGrid').innerHTML = DB.health.map(h => `
    <div class="status-item">
      <div class="status-lbl">${h.label}</div>
      <div class="status-val">${h.val}</div>
      <div class="status-bar"><div class="status-fill" style="width:${h.fill}%;background:${h.color};"></div></div>
    </div>`).join('');
}

/* ══════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════ */
const sections = ['dashboard', 'users', 'posts', 'clubs', 'events', 'materials', 'analytics'];

function showSection(id, linkEl) {
    sections.forEach(s => {
        const el = document.getElementById(`sec-${s}`);
        if (el) el.style.display = s === id ? '' : 'none';
    });
    document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
    if (linkEl) linkEl.classList.add('active');
    if (id === 'analytics') setTimeout(renderAnalyticsCharts, 100);
    // close mobile sidebar
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
    return false;
}

function switchPeriod(period, btn) {
    currentPeriod = period;
    document.querySelectorAll('#periodTabs .tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCharts();
    document.getElementById('regPeriodLabel').textContent = DB.regChart[period].label;
}

/* ══════════════════════════════════════════════════
   MODAL
══════════════════════════════════════════════════ */
function openModal() { document.getElementById('addModal').classList.add('open'); }
function closeModal() { document.getElementById('addModal').classList.remove('open'); }

function saveStudent() {
    const fname = document.getElementById('m-fname').value.trim();
    const lname = document.getElementById('m-lname').value.trim();
    const email = document.getElementById('m-email').value.trim();
    const sid = document.getElementById('m-sid').value.trim();
    const year = document.getElementById('m-year').value;
    const dept = document.getElementById('m-dept').value;
    if (!fname || !lname || !email || !sid || !year || !dept) { alert('Please fill all fields.'); return; }
    const newStudent = {
        id: sid, name: `${fname} ${lname}`, initials: `${fname[0]}${lname[0]}`,
        color: `hsl(${Math.random() * 360 | 0},60%,55%)`,
        email, dept, year, status: 'Active', credits: 0, joined: 'Mar 2025'
    };
    DB.students.unshift(newStudent);
    filteredStudents = [...DB.students];
    document.getElementById('studentCount').textContent = DB.students.length;
    DB.kpis[0].val = DB.students.length;
    renderFullStudents(); renderRecentStudents(); renderKPIs();
    closeModal();
    ['m-fname', 'm-lname', 'm-email', 'm-sid'].forEach(id => document.getElementById(id).value = '');
    ['m-year', 'm-dept'].forEach(id => document.getElementById(id).selectedIndex = 0);
}

function openClubModal() { alert('Club creation modal — connect to your backend!'); }

function exportData() {
    const rows = [['ID', 'Name', 'Email', 'Department', 'Year', 'Status', 'Credits'], ...DB.students.map(s => [s.id, s.name, s.email, s.dept, s.year, s.status, s.credits])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'nibs_students.csv'; a.click();
}

/* ══════════════════════════════════════════════════
   MOBILE + MISC
══════════════════════════════════════════════════ */
document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('overlay').classList.toggle('show');
});
document.getElementById('overlay').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
});

document.getElementById('addModal').addEventListener('click', e => {
    if (e.target === document.getElementById('addModal')) closeModal();
});

// Notif toggle just shows alert for demo
document.getElementById('notifBtn').addEventListener('click', () => {
    document.getElementById('notifBtn').querySelector('.notif-dot').style.display = 'none';
});

init();
