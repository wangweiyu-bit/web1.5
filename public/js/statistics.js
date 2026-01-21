let currentUser = null;
let allUsers = [];
let mainChart = null;

// Check auth
async function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        location.href = 'index.html';
        return;
    }

    try {
        const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (!data.user || data.user.role !== 'admin') {
            alert('Only admin can access statistics');
            location.href = 'app.html';
            return;
        }
        
        currentUser = data.user;
        loadOverview();
    } catch (error) {
        console.error('Auth error:', error);
        location.href = 'index.html';
    }
}

// Load overview statistics
async function loadOverview() {
    try {
        const res = await fetch('/api/statistics/overview', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const stats = await res.json();
        
        const cardsHtml = `
            <div class="stat-card">
                <h3>Total Users</h3>
                <div class="number">${stats.users.total}</div>
                <div class="sub-stats">
                    Pending: ${stats.users.pending} | 
                    Approved: ${stats.users.approved} | 
                    Rejected: ${stats.users.rejected}
                    <br>
                    Normal: ${stats.users.byLevel.normal} | 
                    VIP: ${stats.users.byLevel.vip} | 
                    SVIP: ${stats.users.byLevel.svip}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Downloads</h3>
                <div class="number">${stats.downloads.total}</div>
                <div class="sub-stats">
                    Unique Users: ${stats.downloads.unique}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Codes</h3>
                <div class="number">${stats.codes.total}</div>
                <div class="sub-stats">
                    Normal: ${stats.codes.byLevel.normal} | 
                    VIP: ${stats.codes.byLevel.vip} | 
                    SVIP: ${stats.codes.byLevel.svip}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Resources</h3>
                <div class="number">${stats.resources.total}</div>
                <div class="sub-stats">
                    ${Object.entries(stats.resources.byCategory).map(([k,v]) => `${k}: ${v}`).join(' | ')}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Licenses</h3>
                <div class="number">${stats.licenses.total}</div>
            </div>
            
            <div class="stat-card">
                <h3>Bookings</h3>
                <div class="number">${stats.bookings.total}</div>
                <div class="sub-stats">
                    Pending: ${stats.bookings.pending} | 
                    Confirmed: ${stats.bookings.confirmed} | 
                    Completed: ${stats.bookings.completed} | 
                    Cancelled: ${stats.bookings.cancelled}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Recharges</h3>
                <div class="number">${stats.recharges.total}</div>
                <div class="sub-stats">
                    Pending: ${stats.recharges.pending} | 
                    Approved: ${stats.recharges.approved}
                    <br>
                    Total Amount: ¥${stats.recharges.totalAmount.toFixed(2)}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Custom Orders</h3>
                <div class="number">${stats.customOrders.total}</div>
                <div class="sub-stats">
                    Pending: ${stats.customOrders.pending} | 
                    Quoted: ${stats.customOrders.quoted} | 
                    Accepted: ${stats.customOrders.accepted} | 
                    Completed: ${stats.customOrders.completed}
                </div>
            </div>
            
            <div class="stat-card">
                <h3>Forum</h3>
                <div class="number">${stats.forumPosts.total}</div>
                <div class="sub-stats">
                    Total Replies: ${stats.forumPosts.totalReplies}
                </div>
            </div>
        `;
        
        document.getElementById('statsCards').innerHTML = cardsHtml;
    } catch (error) {
        console.error('Load overview error:', error);
    }
}

// Load users
async function loadUsers() {
    try {
        const search = document.getElementById('searchUser').value;
        const level = document.getElementById('filterLevel').value;
        const status = document.getElementById('filterStatus').value;
        const sortBy = document.getElementById('sortBy').value;
        const order = document.getElementById('sortOrder').value;
        
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (level) params.append('level', level);
        if (status) params.append('status', status);
        if (sortBy) params.append('sortBy', sortBy);
        if (order) params.append('order', order);
        
        const res = await fetch(`/api/statistics/users?${params}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        allUsers = await res.json();
        
        renderUsersTable();
    } catch (error) {
        console.error('Load users error:', error);
    }
}

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = allUsers.map(user => `
        <tr>
            <td>${user.name || user.username}</td>
            <td><span class="badge badge-${user.level === 'svip' ? 'success' : user.level === 'vip' ? 'info' : 'warning'}">${user.level.toUpperCase()}</span></td>
            <td><span class="badge badge-${user.status === 'approved' ? 'success' : user.status === 'rejected' ? 'danger' : 'warning'}">${user.status}</span></td>
            <td>${user.stats.downloads} (${user.stats.uniqueDownloads})</td>
            <td>${user.stats.licenses}</td>
            <td>${user.stats.bookings} (${user.stats.completedBookings})</td>
            <td>${user.stats.usedDuration}/${user.stats.totalDuration}min</td>
            <td>¥${user.stats.totalRechargeAmount.toFixed(2)}</td>
            <td><button class="btn btn-sm" onclick="viewUserDetail(${user.id})">View</button></td>
        </tr>
    `).join('');
}

function filterUsers() {
    loadUsers();
}

function sortTable(field) {
    document.getElementById('sortBy').value = field;
    loadUsers();
}

async function viewUserDetail(userId) {
    try {
        const res = await fetch(`/api/statistics/users/${userId}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await res.json();
        
        const detail = `
User: ${data.user.name} (${data.user.username})
Level: ${data.user.level} | Status: ${data.user.status}
Phone: ${data.user.phone || 'N/A'} | Email: ${data.user.email || 'N/A'}
Registered: ${data.user.createTime || 'N/A'}
Last Login: ${data.user.lastLoginTime || 'N/A'}

Duration: ${data.duration.used}/${data.duration.total} min (Remaining: ${data.duration.remaining} min)

Downloads: ${data.downloads.length}
Licenses: ${data.licenses.length}
Bookings: ${data.bookings.length}
Recharges: ${data.recharges.length}
Custom Orders: ${data.customOrders.length}
Forum Posts: ${data.forumPosts.length}
        `;
        
        alert(detail);
    } catch (error) {
        console.error('View user detail error:', error);
    }
}

// Load chart
async function loadChart() {
    const type = document.getElementById('chartType').value;
    const days = document.getElementById('chartDays').value;
    
    try {
        const res = await fetch(`/api/statistics/charts/${type}?days=${days}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const chartData = await res.json();
        
        if (mainChart) {
            mainChart.destroy();
        }
        
        const ctx = document.getElementById('mainChart').getContext('2d');
        mainChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartData.labels,
                datasets: chartData.datasets.map((ds, idx) => ({
                    ...ds,
                    borderColor: idx === 0 ? '#6366f1' : '#8b5cf6',
                    backgroundColor: idx === 0 ? 'rgba(99, 102, 241, 0.1)' : 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: true, position: 'top' },
                    title: { display: true, text: `${type.toUpperCase()} - Last ${days} Days` }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    } catch (error) {
        console.error('Load chart error:', error);
    }
}

// Load timeline
async function loadTimeline() {
    const type = document.getElementById('timelineType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    try {
        const params = new URLSearchParams();
        if (type) params.append('type', type);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        
        const res = await fetch(`/api/statistics/timeline?${params}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const timeline = await res.json();
        
        const container = document.getElementById('timelineContainer');
        container.innerHTML = timeline.map(item => `
            <div class="timeline-item">
                <div class="date">${item.date || 'N/A'}</div>
                <div class="type">${item.type}</div>
                <div><strong>${item.user || 'Unknown'}</strong></div>
                ${item.details ? `<div style="font-size:12px;color:#666;margin-top:5px;">${item.details}</div>` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Load timeline error:', error);
    }
}

// Tab switching
function showTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    document.getElementById('overview-tab').style.display = tab === 'overview' ? 'block' : 'none';
    document.getElementById('users-tab').style.display = tab === 'users' ? 'block' : 'none';
    document.getElementById('charts-tab').style.display = tab === 'charts' ? 'block' : 'none';
    document.getElementById('timeline-tab').style.display = tab === 'timeline' ? 'block' : 'none';
    
    if (tab === 'users') loadUsers();
    if (tab === 'charts') loadChart();
    if (tab === 'timeline') loadTimeline();
}

// Initialize
checkAuth();
