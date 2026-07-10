'use strict';

// Sidebar
document.getElementById('sidebarCollapse').addEventListener('click',()=>document.getElementById('sidebar').classList.add('collapsed'));
document.getElementById('sidebarExpand').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('collapsed'));

// Toast
function showToast(t){const el=document.createElement('div');el.className='toast';el.innerHTML=`<div class="toast-icon"></div><span>${t}</span>`;document.getElementById('toastContainer').appendChild(el);setTimeout(()=>{el.classList.add('leaving');setTimeout(()=>el.remove(),300);},3500);}

// Event Data
const eventsData = [
    { id: 1, name: 'purchase_completed', type: 'default', enabled: true, lastFired: '2026-07-09 14:32', totalFired: 145200, attributes: [
        { name: 'order_id', type: 'String' }, { name: 'amount', type: 'Number' }, { name: 'currency', type: 'String' }, { name: 'items_count', type: 'Number' }, { name: 'payment_method', type: 'String' }
    ]},
    { id: 2, name: 'cart_abandoned', type: 'default', enabled: true, lastFired: '2026-07-09 14:28', totalFired: 89400, attributes: [
        { name: 'cart_value', type: 'Number' }, { name: 'items_count', type: 'Number' }, { name: 'last_item_added', type: 'String' }
    ]},
    { id: 3, name: 'signup_completed', type: 'default', enabled: true, lastFired: '2026-07-09 13:55', totalFired: 34100, attributes: [
        { name: 'signup_source', type: 'String' }, { name: 'referral_code', type: 'String' }, { name: 'plan', type: 'String' }
    ]},
    { id: 4, name: 'product_viewed', type: 'default', enabled: true, lastFired: '2026-07-09 14:35', totalFired: 892000, attributes: [
        { name: 'product_id', type: 'String' }, { name: 'product_name', type: 'String' }, { name: 'category', type: 'String' }, { name: 'price', type: 'Number' }
    ]},
    { id: 5, name: 'page_visited', type: 'default', enabled: true, lastFired: '2026-07-09 14:36', totalFired: 2340000, attributes: [
        { name: 'page_url', type: 'String' }, { name: 'referrer', type: 'String' }, { name: 'duration_sec', type: 'Number' }
    ]},
    { id: 6, name: 'subscription_renewed', type: 'default', enabled: true, lastFired: '2026-07-08 22:10', totalFired: 12800, attributes: [
        { name: 'plan_name', type: 'String' }, { name: 'amount', type: 'Number' }, { name: 'renewal_date', type: 'Date' }
    ]},
    { id: 7, name: 'payment_failed', type: 'default', enabled: true, lastFired: '2026-07-09 11:45', totalFired: 5600, attributes: [
        { name: 'error_code', type: 'String' }, { name: 'amount', type: 'Number' }, { name: 'retry_count', type: 'Number' }
    ]},
    { id: 8, name: 'wishlist_added', type: 'custom', enabled: true, lastFired: '2026-07-09 12:20', totalFired: 67300, attributes: [
        { name: 'product_id', type: 'String' }, { name: 'product_name', type: 'String' }, { name: 'price', type: 'Number' }
    ]},
    { id: 9, name: 'review_submitted', type: 'custom', enabled: true, lastFired: '2026-07-09 10:15', totalFired: 18900, attributes: [
        { name: 'product_id', type: 'String' }, { name: 'rating', type: 'Number' }, { name: 'has_text', type: 'Boolean' }
    ]},
    { id: 10, name: 'referral_sent', type: 'custom', enabled: true, lastFired: '2026-07-08 18:30', totalFired: 8200, attributes: [
        { name: 'referral_code', type: 'String' }, { name: 'channel', type: 'String' }, { name: 'recipient_email', type: 'String' }
    ]},
    { id: 11, name: 'support_ticket_created', type: 'custom', enabled: false, lastFired: '2026-07-07 09:00', totalFired: 3400, attributes: [
        { name: 'ticket_id', type: 'String' }, { name: 'category', type: 'String' }, { name: 'priority', type: 'String' }
    ]},
    { id: 12, name: 'app_uninstalled', type: 'custom', enabled: true, lastFired: '2026-07-09 08:45', totalFired: 2100, attributes: [
        { name: 'days_since_install', type: 'Number' }, { name: 'last_active', type: 'Date' }, { name: 'platform', type: 'String' }
    ]},
];

// Views
function showEventView(v) {
    document.getElementById('eventListView').style.display = v === 'list' ? '' : 'none';
    document.getElementById('eventDetailView').style.display = v === 'detail' ? '' : 'none';
}
document.getElementById('backToEvents').addEventListener('click', () => showEventView('list'));

// Render Event Table
function renderEventTable(data) {
    document.getElementById('eventTableBody').innerHTML = data.map(ev => {
        const statusClass = ev.enabled ? 'active' : 'disabled';
        const statusText = ev.enabled ? 'Active' : 'Disabled';
        const actionBtn = ev.enabled
            ? `<button class="event-toggle-btn disable" onclick="event.stopPropagation();toggleEvent(${ev.id})">Disable</button>`
            : `<button class="event-toggle-btn" onclick="event.stopPropagation();toggleEvent(${ev.id})">Enable</button>`;
        return `<tr onclick="openEventDetail(${ev.id})" style="cursor:pointer">
            <td class="td-name">${ev.name}</td>
            <td><span class="event-type-badge ${ev.type}">${ev.type === 'default' ? 'Default' : 'Custom'}</span></td>
            <td class="td-num">${ev.lastFired}</td>
            <td class="td-num">${ev.totalFired.toLocaleString()}</td>
            <td><div class="event-status"><span class="event-status-dot ${statusClass}"></span>${statusText}</div></td>
            <td>${actionBtn}</td>
        </tr>`;
    }).join('');
}
renderEventTable(eventsData);

// Search
document.getElementById('eventSearch').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderEventTable(eventsData.filter(ev => ev.name.toLowerCase().includes(q)));
});

// Toggle enable/disable
window.toggleEvent = (id) => {
    const ev = eventsData.find(e => e.id === id);
    if (ev) {
        ev.enabled = !ev.enabled;
        renderEventTable(eventsData);
        showToast(ev.name + (ev.enabled ? ' enabled' : ' disabled'));
    }
};

// Open Event Detail
let streamInterval = null;
window.openEventDetail = (id) => {
    const ev = eventsData.find(e => e.id === id);
    if (!ev) return;

    document.getElementById('eventDetailName').textContent = ev.name;
    document.getElementById('eventDetailSubtitle').textContent = (ev.type === 'default' ? 'Default Event' : 'Custom Event') + ' · ' + (ev.enabled ? 'Active' : 'Disabled');

    // Info
    document.getElementById('eventInfo').innerHTML = `
        <div class="detail-row"><span class="dl">Event Name</span><span class="dv" style="font-family:monospace;font-weight:600">${ev.name}</span></div>
        <div class="detail-row"><span class="dl">Type</span><span class="dv"><span class="event-type-badge ${ev.type}">${ev.type === 'default' ? 'Default Event' : 'Custom Event'}</span></span></div>
        <div class="detail-row"><span class="dl">Status</span><span class="dv"><div class="event-status"><span class="event-status-dot ${ev.enabled?'active':'disabled'}"></span>${ev.enabled?'Active':'Disabled'}</div></span></div>
        <div class="detail-row"><span class="dl">Last Fired</span><span class="dv">${ev.lastFired}</span></div>
        <div class="detail-row"><span class="dl">Total Fired</span><span class="dv">${ev.totalFired.toLocaleString()}</span></div>`;

    // Attributes
    document.getElementById('eventAttributes').innerHTML = `<div class="attr-list">${ev.attributes.map(a => `<div class="attr-item"><span class="attr-item-name">${a.name}</span><span class="attr-item-type">${a.type}</span></div>`).join('')}</div>`;

    // Actions
    const actionBtn = ev.enabled
        ? `<button class="btn-outline" onclick="toggleEvent(${ev.id});openEventDetail(${ev.id})">Disable Event</button>`
        : `<button class="btn-outline" onclick="toggleEvent(${ev.id});openEventDetail(${ev.id})">Enable Event</button>`;
    document.getElementById('eventDetailActions').innerHTML = actionBtn;

    // Stream headers
    // No table headers needed — card-based layout

    // Start live stream simulation
    startEventStream(ev);
    showEventView('detail');
};

// Live Event Stream Simulation
const sampleUsers = ['alice@mail.com','bob@mail.com','charlie@mail.com','diana@mail.com','eve@mail.com','frank@mail.com','grace@mail.com','henry@mail.com','iris@mail.com','jack@mail.com'];
const sampleProducts = ['Running Shoes','Wireless Earbuds','Yoga Mat','Coffee Maker','Backpack','Sunglasses','Watch','Jacket','Notebook','Water Bottle'];

function generateAttrValue(attr) {
    switch(attr.type) {
        case 'String':
            if (attr.name.includes('id') || attr.name.includes('code')) return '#' + Math.random().toString(36).substr(2, 8).toUpperCase();
            if (attr.name.includes('product_name') || attr.name.includes('last_item')) return sampleProducts[Math.floor(Math.random() * sampleProducts.length)];
            if (attr.name.includes('email')) return sampleUsers[Math.floor(Math.random() * sampleUsers.length)];
            if (attr.name.includes('url')) return 'https://app.co/' + Math.random().toString(36).substr(2, 6);
            if (attr.name.includes('category')) return ['Electronics','Fashion','Sports','Home','Books'][Math.floor(Math.random()*5)];
            if (attr.name.includes('source') || attr.name.includes('channel')) return ['organic','paid','referral','social','direct'][Math.floor(Math.random()*5)];
            if (attr.name.includes('plan')) return ['free','starter','pro','enterprise'][Math.floor(Math.random()*4)];
            if (attr.name.includes('priority')) return ['low','medium','high','urgent'][Math.floor(Math.random()*4)];
            if (attr.name.includes('payment') || attr.name.includes('method')) return ['card','upi','paypal','bank'][Math.floor(Math.random()*4)];
            if (attr.name.includes('currency')) return ['USD','EUR','INR','GBP'][Math.floor(Math.random()*4)];
            if (attr.name.includes('platform')) return ['ios','android','web'][Math.floor(Math.random()*3)];
            if (attr.name.includes('error')) return ['E'+Math.floor(Math.random()*999)];
            return 'value_' + Math.floor(Math.random()*100);
        case 'Number':
            if (attr.name.includes('amount') || attr.name.includes('price') || attr.name.includes('cart_value')) return '$' + (Math.random() * 500 + 10).toFixed(2);
            if (attr.name.includes('count') || attr.name.includes('retry')) return Math.floor(Math.random() * 10) + 1;
            if (attr.name.includes('rating')) return (Math.random() * 4 + 1).toFixed(1);
            if (attr.name.includes('duration') || attr.name.includes('days')) return Math.floor(Math.random() * 300) + 1;
            return Math.floor(Math.random() * 1000);
        case 'Boolean':
            return Math.random() > 0.5 ? 'true' : 'false';
        case 'Date':
            const d = new Date(); d.setDate(d.getDate() - Math.floor(Math.random()*30));
            return d.toISOString().split('T')[0];
        default:
            return '—';
    }
}

function startEventStream(ev) {
    if (streamInterval) clearInterval(streamInterval);
    const container = document.getElementById('eventStreamBody');
    container.innerHTML = '';

    // Add initial batch
    for (let i = 0; i < 6; i++) addStreamItem(ev, container, false);

    // Add new items periodically
    streamInterval = setInterval(() => {
        if (document.getElementById('eventDetailView').style.display === 'none') { clearInterval(streamInterval); return; }
        addStreamItem(ev, container, true);
        // Keep max 40 items
        while (container.children.length > 40) container.removeChild(container.lastChild);
    }, 2000 + Math.random() * 3000);
}

function addStreamItem(ev, container, prepend) {
    const now = new Date();
    const offset = prepend ? 0 : Math.floor(Math.random() * 3600000);
    const time = new Date(now.getTime() - offset);
    const timeStr = time.toLocaleTimeString('en-US', { hour12: false }) + '.' + String(time.getMilliseconds()).padStart(3, '0');
    const user = sampleUsers[Math.floor(Math.random() * sampleUsers.length)];

    const attrs = ev.attributes.map(a => `<div class="stream-attr"><span class="stream-attr-key">${a.name}:</span><span class="stream-attr-val">${generateAttrValue(a)}</span></div>`).join('');

    const item = document.createElement('div');
    item.className = 'stream-item';
    item.innerHTML = `<div class="stream-item-header"><span class="stream-time">${timeStr}</span><span class="stream-user">${user}</span></div><div class="stream-attrs">${attrs}</div>`;

    if (prepend) container.insertBefore(item, container.firstChild);
    else container.appendChild(item);
}

// Cleanup on leaving detail
document.getElementById('backToEvents').addEventListener('click', () => {
    if (streamInterval) clearInterval(streamInterval);
});
