'use strict';
// Sidebar
document.getElementById('sidebarCollapse').addEventListener('click',()=>document.getElementById('sidebar').classList.add('collapsed'));
document.getElementById('sidebarExpand').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('collapsed'));
// Toast
function showToast(t){const el=document.createElement('div');el.className='toast';el.innerHTML=`<div class="toast-icon"></div><span>${t}</span>`;document.getElementById('toastContainer').appendChild(el);setTimeout(()=>{el.classList.add('leaving');setTimeout(()=>el.remove(),300);},3500);}
// Views
function showView(v){document.getElementById('viewList').style.display=v==='list'?'':'none';document.getElementById('viewSetup').style.display=v==='setup'?'':'none';document.getElementById('viewDetail').style.display=v==='detail'?'':'none';if(v==='setup')goToStep(1);}
document.getElementById('backToList').addEventListener('click',()=>{if(confirm('Leave? Unsaved changes lost.'))showView('list');});
document.getElementById('backToListFromDetail').addEventListener('click',()=>showView('list'));

// Campaign Data
const campaignsData=[
    {id:1,name:'Summer Sale Blast',channel:'email',type:'one-time',status:'live',sent:45200,openRate:38.4,ctr:5.2,date:'2026-07-01',time:'09:00',segment:'All Users',tags:['promotional','seasonal'],sendRate:'400/min',message:{subject:'☀️ Summer Sale is HERE — Up to 60% Off!',preheader:'Don\'t miss our biggest sale of the year',fromName:'Lifecycle Store',fromEmail:'marketing@company.com',body:'<div style="padding:20px;font-family:Arial;"><h1 style="color:#1a1a1a;font-size:24px;">Summer Sale is Live!</h1><p style="font-size:14px;color:#555;line-height:1.6;">Hi {{first_name}},</p><p style="font-size:14px;color:#555;line-height:1.6;">Our biggest sale of the year is here. Get up to <b>60% off</b> on all summer essentials. From beachwear to outdoor gear — everything must go!</p><div style="text-align:center;padding:20px 0;"><a style="display:inline-block;padding:14px 36px;background:#E63C94;color:#fff;font-weight:600;text-decoration:none;border-radius:4px;">Shop the Sale</a></div><p style="font-size:12px;color:#999;">Offer valid till July 15, 2026. T&C apply.</p></div>'}},
    {id:2,name:'Welcome Series',channel:'email',type:'event-triggered',status:'live',sent:12800,openRate:52.1,ctr:12.3,date:'2026-06-15',time:'—',segment:'New Signups 7d',tags:['onboarding'],trigger:'signup_completed',sendRate:'200/min',message:{subject:'Welcome to Lifecycle, {{first_name}}! 🎉',preheader:'Here\'s what to do next',fromName:'Lifecycle',fromEmail:'hello@company.com',body:'<div style="padding:20px;font-family:Arial;"><h1 style="color:#1a1a1a;font-size:22px;">Welcome aboard, {{first_name}}!</h1><p style="font-size:14px;color:#555;line-height:1.6;">We\'re thrilled to have you. Here are 3 things to get started:</p><ol style="font-size:14px;color:#555;line-height:2;"><li>Complete your profile</li><li>Browse our collections</li><li>Set your preferences</li></ol><div style="text-align:center;padding:16px 0;"><a style="display:inline-block;padding:12px 32px;background:#E63C94;color:#fff;font-weight:600;text-decoration:none;border-radius:4px;">Get Started</a></div></div>'}},
    {id:3,name:'Cart Abandonment',channel:'whatsapp',type:'event-triggered',status:'live',sent:8400,openRate:78.2,ctr:22.1,date:'2026-06-20',time:'—',segment:'Active last 30 days',tags:['re-engagement'],trigger:'cart_abandoned',sendRate:'100/min',message:{template:'order_confirm',body:'Hi {{first_name}}! You left items in your cart. Complete your purchase and get 10% off with code SAVE10. Shop now: {{tracking_url}}'}},
    {id:4,name:'Flash Sale Alert',channel:'sms',type:'one-time',status:'completed',sent:98000,openRate:94.5,ctr:8.7,date:'2026-06-28',time:'14:30',segment:'All Users',tags:['promotional'],sendRate:'500/min',message:{body:'🎉 FLASH SALE! {{first_name}}, get 40% off everything for the next 4 hours. Use code FLASH40. Shop: https://shop.co/sale'}},
    {id:5,name:'Product Launch',channel:'email',type:'one-time',status:'completed',sent:67500,openRate:31.2,ctr:4.8,date:'2026-06-10',time:'10:00',segment:'High LTV > $500',tags:['promotional'],sendRate:'400/min',message:{subject:'Introducing our newest product 🚀',preheader:'Be the first to try it',fromName:'Lifecycle',fromEmail:'hello@company.com',body:'<div style="padding:20px;font-family:Arial;"><h1 style="font-size:22px;">Something New is Here</h1><p style="font-size:14px;color:#555;line-height:1.6;">Hi {{first_name}}, we\'ve been working on something special and you\'re among the first to know. Check out our latest launch — designed with you in mind.</p><div style="text-align:center;padding:16px 0;"><a style="display:inline-block;padding:12px 32px;background:#E63C94;color:#fff;font-weight:600;text-decoration:none;border-radius:4px;">Explore Now</a></div></div>'}},
    {id:6,name:'Re-engagement',channel:'email',type:'one-time',status:'paused',sent:23400,openRate:18.9,ctr:2.1,date:'2026-05-22',time:'11:00',segment:'Churned Users',tags:['re-engagement'],sendRate:'300/min',message:{subject:'We miss you, {{first_name}}!',preheader:'Come back for something special',fromName:'Lifecycle',fromEmail:'marketing@company.com',body:'<div style="padding:20px;font-family:Arial;"><h1 style="font-size:22px;">It\'s been a while!</h1><p style="font-size:14px;color:#555;line-height:1.6;">Hi {{first_name}}, we noticed you haven\'t visited in a while. Here\'s 20% off to welcome you back.</p><div style="text-align:center;padding:16px 0;"><a style="display:inline-block;padding:12px 32px;background:#E63C94;color:#fff;font-weight:600;text-decoration:none;border-radius:4px;">Claim 20% Off</a></div></div>'}},
    {id:7,name:'Order Confirm',channel:'whatsapp',type:'event-triggered',status:'live',sent:156000,openRate:95.2,ctr:34.5,date:'2026-04-01',time:'—',segment:'All Users',tags:['transactional'],trigger:'purchase_completed',sendRate:'1000/min',message:{template:'order_confirm',body:'Hi {{first_name}}! Your order #{{order_id}} has been confirmed. Expected delivery: {{date}}. Thank you for shopping with us!'}},
    {id:8,name:'Newsletter',channel:'email',type:'one-time',status:'live',sent:34200,openRate:28.7,ctr:3.9,date:'2026-07-03',time:'08:00',segment:'Active last 30 days',tags:['seasonal'],sendRate:'400/min',message:{subject:'This week at Lifecycle 📮',preheader:'Top picks, tips, and updates',fromName:'Lifecycle Weekly',fromEmail:'newsletter@company.com',body:'<div style="padding:20px;font-family:Arial;"><h1 style="font-size:20px;">Weekly Roundup</h1><p style="font-size:14px;color:#555;line-height:1.6;">Hi {{first_name}}, here\'s what happened this week:</p><ul style="font-size:14px;color:#555;line-height:2;"><li>New arrivals in Summer Collection</li><li>Behind the scenes: Our design process</li><li>Community spotlight</li></ul><div style="text-align:center;padding:16px 0;"><a style="display:inline-block;padding:12px 32px;background:#E63C94;color:#fff;font-weight:600;text-decoration:none;border-radius:4px;">Read More</a></div></div>'}},
    {id:9,name:'Promo Code Drop',channel:'sms',type:'one-time',status:'archived',sent:41000,openRate:89.3,ctr:15.6,date:'2026-06-25',time:'16:00',segment:'All Users',tags:['promotional'],sendRate:'600/min',message:{body:'Hey {{first_name}}! 🎁 Exclusive for you: Use code VIP25 for 25% off your next order. Valid 48hrs only. Shop: https://shop.co/vip'}},
];

// Render campaigns with actions + date/time
function renderCampaigns(d) {
    document.getElementById('campaignTableBody').innerHTML = d.map(c => {
        let actions = '';
        if(c.status==='live') actions = `<button class="action-btn" onclick="pauseCampaign(${c.id})">Pause</button><button class="action-btn danger" onclick="stopCampaign(${c.id})">Stop</button>`;
        else if(c.status==='paused') actions = `<button class="action-btn" onclick="resumeCampaign(${c.id})">Resume</button><button class="action-btn danger" onclick="stopCampaign(${c.id})">Stop</button>`;
        else if(c.status==='completed'||c.status==='draft') actions = `<button class="action-btn" onclick="duplicateCampaign(${c.id})">Duplicate</button><button class="action-btn" onclick="archiveCampaign(${c.id})">Archive</button>`;
        else if(c.status==='archived') actions = `<button class="action-btn" onclick="duplicateCampaign(${c.id})">Duplicate</button>`;
        return `<tr onclick="openCampaignDetail(${c.id})" style="cursor:pointer"><td class="td-name">${c.name}</td><td><span class="badge">${c.channel.toUpperCase()}</span></td><td>${c.type==='one-time'?'One Time':'Event Triggered'}</td><td><span class="status ${c.status}">${c.status.charAt(0).toUpperCase()+c.status.slice(1)}</span></td><td class="td-num">${c.sent>0?c.sent.toLocaleString():'—'}</td><td class="td-num">${c.openRate>0?c.openRate+'%':'—'}</td><td class="td-num">${c.ctr>0?c.ctr+'%':'—'}</td><td class="td-num">${c.date}<br><span style="font-size:9px;color:var(--grey-400)">${c.time}</span></td><td class="action-cell" onclick="event.stopPropagation()">${actions}</td></tr>`;
    }).join('');
}
renderCampaigns(campaignsData);

// Campaign actions
window.pauseCampaign = id => { const c=campaignsData.find(x=>x.id===id); if(c){c.status='paused';renderCampaigns(campaignsData);showToast('Campaign paused');} };
window.resumeCampaign = id => { const c=campaignsData.find(x=>x.id===id); if(c){c.status='live';renderCampaigns(campaignsData);showToast('Campaign resumed');} };
window.stopCampaign = id => { if(!confirm('Stop this campaign? This cannot be undone.'))return; const c=campaignsData.find(x=>x.id===id); if(c){c.status='completed';renderCampaigns(campaignsData);showToast('Campaign stopped');} };
window.archiveCampaign = id => { const c=campaignsData.find(x=>x.id===id); if(c){c.status='archived';renderCampaigns(campaignsData);showToast('Campaign archived');} };
window.duplicateCampaign = id => { const c=campaignsData.find(x=>x.id===id); if(c){const dup={...c,id:Date.now(),name:c.name+' (Copy)',status:'draft',sent:0,openRate:0,ctr:0};campaignsData.push(dup);renderCampaigns(campaignsData);showToast('Campaign duplicated as draft');} };

// Campaign Detail View
window.openCampaignDetail = id => {
    const c = campaignsData.find(x=>x.id===id); if(!c) return;
    document.getElementById('detailName').textContent = c.name;
    document.getElementById('detailSubtitle').textContent = c.channel.toUpperCase() + ' · ' + (c.type==='one-time'?'One Time':'Event Triggered') + ' · ' + c.status.toUpperCase();

    // Stats row
    const delivered = c.sent > 0 ? Math.floor(c.sent * 0.97) : 0;
    const bounced = c.sent > 0 ? Math.floor(c.sent * 0.03) : 0;
    const clicks = c.sent > 0 ? Math.floor(c.sent * c.ctr / 100) : 0;
    const unsubs = c.sent > 0 ? Math.floor(c.sent * 0.004) : 0;
    document.getElementById('detailStats').innerHTML = `
        <div class="stat-card"><span class="stat-label">SENT</span><div class="stat-row"><span class="stat-value">${c.sent>0?c.sent.toLocaleString():'—'}</span></div></div>
        <div class="stat-card"><span class="stat-label">DELIVERED</span><div class="stat-row"><span class="stat-value">${delivered>0?delivered.toLocaleString():'—'}</span></div></div>
        <div class="stat-card"><span class="stat-label">OPEN RATE</span><div class="stat-row"><span class="stat-value">${c.openRate||0}%</span></div></div>
        <div class="stat-card"><span class="stat-label">CTR</span><div class="stat-row"><span class="stat-value">${c.ctr||0}%</span></div></div>`;

    // Campaign Info
    document.getElementById('detailInfo').innerHTML = `
        <div class="detail-row"><span class="dl">Campaign Name</span><span class="dv">${c.name}</span></div>
        <div class="detail-row"><span class="dl">Channel</span><span class="dv">${c.channel.toUpperCase()}</span></div>
        <div class="detail-row"><span class="dl">Send Type</span><span class="dv">${c.type==='one-time'?'One Time':'Event Triggered'}</span></div>
        ${c.trigger?`<div class="detail-row"><span class="dl">Trigger Event</span><span class="dv">${c.trigger.replace(/_/g,' ')}</span></div>`:''}
        <div class="detail-row"><span class="dl">Status</span><span class="dv"><span class="status ${c.status}">${c.status.charAt(0).toUpperCase()+c.status.slice(1)}</span></span></div>
        <div class="detail-row"><span class="dl">Tags</span><span class="dv">${(c.tags||[]).map(t=>'<span class="badge" style="margin-right:4px">'+t+'</span>').join('')||'—'}</span></div>
        <div class="detail-row"><span class="dl">Created</span><span class="dv">${c.date}</span></div>`;

    // Delivery & Schedule
    document.getElementById('detailDelivery').innerHTML = `
        <div class="detail-row"><span class="dl">Sent Date</span><span class="dv">${c.date}</span></div>
        <div class="detail-row"><span class="dl">Send Time</span><span class="dv">${c.time && c.time!=='—' ? c.time : 'Immediate (on trigger)'}</span></div>
        <div class="detail-row"><span class="dl">Send Rate</span><span class="dv">${c.sendRate||'Default'}</span></div>
        <div class="detail-row"><span class="dl">Total Delivered</span><span class="dv">${delivered>0?delivered.toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Bounced</span><span class="dv">${bounced>0?bounced.toLocaleString()+' ('+((bounced/c.sent)*100).toFixed(1)+'%)':'—'}</span></div>
        <div class="detail-row"><span class="dl">Failed</span><span class="dv">${c.sent>0?Math.floor(c.sent*0.002).toLocaleString():'—'}</span></div>`;

    // Performance
    document.getElementById('detailPerformance').innerHTML = `
        <div class="detail-row"><span class="dl">Total Opens</span><span class="dv">${c.sent>0?Math.floor(c.sent*c.openRate/100).toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Unique Opens</span><span class="dv">${c.sent>0?Math.floor(c.sent*c.openRate/100*0.78).toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Open Rate</span><span class="dv">${c.openRate||0}%</span></div>
        <div class="detail-row"><span class="dl">Total Clicks</span><span class="dv">${clicks>0?clicks.toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Click Rate (CTR)</span><span class="dv">${c.ctr||0}%</span></div>
        <div class="detail-row"><span class="dl">Unsubscribes</span><span class="dv">${unsubs>0?unsubs.toLocaleString()+' ('+((unsubs/c.sent)*100).toFixed(2)+'%)':'—'}</span></div>
        <div class="detail-row"><span class="dl">Spam Reports</span><span class="dv">${c.sent>0?Math.floor(c.sent*0.001).toLocaleString():'—'}</span></div>`;

    // Audience
    document.getElementById('detailAudience').innerHTML = `
        <div class="detail-row"><span class="dl">Segment</span><span class="dv">${c.segment||'—'}</span></div>
        <div class="detail-row"><span class="dl">Total Targeted</span><span class="dv">${c.sent>0?Math.floor(c.sent*1.05).toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Reachable</span><span class="dv">${c.sent>0?c.sent.toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Excluded (freq cap)</span><span class="dv">${c.sent>0?Math.floor(c.sent*0.02).toLocaleString():'—'}</span></div>
        <div class="detail-row"><span class="dl">Suppressed (unsub)</span><span class="dv">${c.sent>0?Math.floor(c.sent*0.03).toLocaleString():'—'}</span></div>`;

    // Message Preview
    const msg = c.message || {};
    let msgHtml = '';
    if(c.channel === 'email') {
        msgHtml = `
            <div class="detail-row"><span class="dl">Subject</span><span class="dv" style="font-weight:600">${msg.subject||'—'}</span></div>
            <div class="detail-row"><span class="dl">Preview Text</span><span class="dv" style="color:var(--grey-500)">${msg.preheader||'—'}</span></div>
            <div class="detail-row"><span class="dl">From</span><span class="dv">${msg.fromName||''} &lt;${msg.fromEmail||''}&gt;</span></div>
            <div style="margin-top:12px;border:1px solid var(--grey-200);max-height:300px;overflow-y:auto;">${msg.body||'<p style="padding:20px;color:var(--grey-400);">No preview available</p>'}</div>`;
    } else if(c.channel === 'sms') {
        msgHtml = `
            <div class="detail-msg-sms">
                <div class="sms-preview-bubble">${msg.body||'—'}</div>
                <div style="font-size:10px;color:var(--grey-400);margin-top:6px;">${(msg.body||'').length} characters</div>
            </div>`;
    } else if(c.channel === 'whatsapp') {
        msgHtml = `
            <div class="detail-msg-wa">
                ${msg.template ? `<div class="detail-row"><span class="dl">Template</span><span class="dv"><span class="badge">${msg.template}</span></span></div>` : ''}
                <div class="wa-bubble" style="margin-top:8px;max-width:300px;"><div class="wa-bubble-text">${msg.body||'—'}</div><div class="wa-bubble-footer">Sent ✓✓</div></div>
            </div>`;
    }
    document.getElementById('detailMessage').innerHTML = msgHtml;

    // Actions
    let actHtml = '';
    if(c.status==='live') actHtml = `<button class="btn-outline" onclick="pauseCampaign(${c.id});openCampaignDetail(${c.id})">Pause</button><button class="btn-outline" onclick="stopCampaign(${c.id});openCampaignDetail(${c.id})">Stop</button>`;
    else if(c.status==='paused') actHtml = `<button class="btn-outline" onclick="resumeCampaign(${c.id});openCampaignDetail(${c.id})">Resume</button><button class="btn-outline" onclick="stopCampaign(${c.id});openCampaignDetail(${c.id})">Stop</button>`;
    else actHtml = `<button class="btn-outline" onclick="duplicateCampaign(${c.id});showView('list')">Duplicate</button><button class="btn-outline" onclick="archiveCampaign(${c.id});showView('list')">Archive</button>`;
    document.getElementById('detailActions').innerHTML = actHtml;
    showView('detail');
};

// Filters - Custom UI
let filterChannel = '', filterType = '', filterStatus = '', filterDateFrom = '', filterDateTo = '';

function applyFilters() {
    const s = document.getElementById('campaignSearch').value.toLowerCase();
    renderCampaigns(campaignsData.filter(c => {
        if(s && !c.name.toLowerCase().includes(s)) return false;
        if(filterChannel && c.channel !== filterChannel) return false;
        if(filterType && c.type !== filterType) return false;
        if(filterStatus && c.status !== filterStatus) return false;
        if(filterDateFrom && c.date < filterDateFrom) return false;
        if(filterDateTo && c.date > filterDateTo) return false;
        return true;
    }));
}
document.getElementById('campaignSearch').addEventListener('input', applyFilters);

// Filter chip toggle logic
let openDD = null;
function closeAllDD() { document.querySelectorAll('.filter-dropdown').forEach(d => d.style.display = 'none'); openDD = null; }
document.addEventListener('click', e => { if(!e.target.closest('.filter-chip') && !e.target.closest('.filter-dropdown')) closeAllDD(); });

function setupFilterChip(btnId, ddId, onSelect) {
    const btn = document.getElementById(btnId);
    const dd = document.getElementById(ddId);
    btn.addEventListener('click', e => {
        e.stopPropagation();
        if(openDD === dd) { closeAllDD(); return; }
        closeAllDD();
        const rect = btn.getBoundingClientRect();
        dd.style.top = (rect.bottom + 4) + 'px';
        dd.style.left = rect.left + 'px';
        dd.style.display = '';
        openDD = dd;
    });
    dd.querySelectorAll('.filter-dd-item').forEach(item => {
        item.addEventListener('click', () => {
            dd.querySelectorAll('.filter-dd-item').forEach(x => x.classList.remove('active'));
            item.classList.add('active');
            const val = item.dataset.value;
            const label = item.textContent;
            btn.textContent = label + ' ▾';
            btn.classList.toggle('has-filter', !!val);
            onSelect(val);
            closeAllDD();
            applyFilters();
        });
    });
}

setupFilterChip('filterChannelBtn', 'filterChannelDD', v => { filterChannel = v; });
setupFilterChip('filterTypeBtn', 'filterTypeDD', v => { filterType = v; });
setupFilterChip('filterStatusBtn', 'filterStatusDD', v => { filterStatus = v; });

// Date filter
const dateBtnEl = document.getElementById('filterDateBtn');
const dateDDEl = document.getElementById('filterDateDD');
dateBtnEl.addEventListener('click', e => {
    e.stopPropagation();
    if(openDD === dateDDEl) { closeAllDD(); return; }
    closeAllDD();
    const rect = dateBtnEl.getBoundingClientRect();
    dateDDEl.style.top = (rect.bottom + 4) + 'px';
    dateDDEl.style.left = rect.left + 'px';
    dateDDEl.style.display = '';
    openDD = dateDDEl;
});
dateDDEl.querySelectorAll('.filter-dd-preset').forEach(btn => {
    btn.addEventListener('click', () => {
        dateDDEl.querySelectorAll('.filter-dd-preset').forEach(x => x.classList.remove('active'));
        btn.classList.add('active');
        const days = btn.dataset.range;
        if(!days) { filterDateFrom = ''; filterDateTo = ''; }
        else {
            const to = new Date(); const from = new Date(); from.setDate(from.getDate() - parseInt(days));
            filterDateFrom = from.toISOString().split('T')[0]; filterDateTo = to.toISOString().split('T')[0];
        }
        document.getElementById('filterDateFrom').value = filterDateFrom;
        document.getElementById('filterDateTo').value = filterDateTo;
        dateBtnEl.textContent = days ? btn.textContent + ' ▾' : 'Date Range ▾';
        dateBtnEl.classList.toggle('has-filter', !!days);
        applyFilters();
    });
});
document.getElementById('filterDateFrom').addEventListener('change', e => { filterDateFrom = e.target.value; dateBtnEl.textContent = 'Custom Range ▾'; dateBtnEl.classList.add('has-filter'); dateDDEl.querySelectorAll('.filter-dd-preset').forEach(x => x.classList.remove('active')); applyFilters(); });
document.getElementById('filterDateTo').addEventListener('change', e => { filterDateTo = e.target.value; applyFilters(); });

// Create Modal
let selectedChannel='email',selectedSendType='one-time';
const createModal=document.getElementById('createModal');
document.getElementById('openCreateModal').addEventListener('click',()=>createModal.style.display='flex');
document.getElementById('closeCreateModal').addEventListener('click',()=>createModal.style.display='none');
document.getElementById('cancelCreateModal').addEventListener('click',()=>createModal.style.display='none');
createModal.addEventListener('click',e=>{if(e.target===createModal)createModal.style.display='none';});
document.querySelectorAll('[data-modal-channel]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-modal-channel]').forEach(x=>x.classList.remove('active'));b.classList.add('active');selectedChannel=b.dataset.modalChannel;}));
document.querySelectorAll('[data-modal-sendtype]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-modal-sendtype]').forEach(x=>x.classList.remove('active'));b.classList.add('active');selectedSendType=b.dataset.modalSendtype;}));
document.getElementById('confirmCreateCampaign').addEventListener('click',()=>{
    createModal.style.display='none';
    document.getElementById('setupSubtitle').textContent=capitalize(selectedChannel)+' · '+(selectedSendType==='one-time'?'One Time':'Event Triggered');
    document.getElementById('emailEditor').style.display=selectedChannel==='email'?'':'none';
    document.getElementById('smsEditor').style.display=selectedChannel==='sms'?'':'none';
    document.getElementById('whatsappEditor').style.display=selectedChannel==='whatsapp'?'':'none';
    // Show/hide event trigger selector
    document.getElementById('eventTriggerSection').style.display=selectedSendType==='event-triggered'?'':'none';
    resetVariants();
    if(selectedChannel==='email') EmailEditor.reset();
    if(selectedChannel==='whatsapp') WAEditor.reset();
    showView('setup');
});
function capitalize(s){return s.charAt(0).toUpperCase()+s.slice(1);}

// Steps
let currentStep=1;
function goToStep(s){currentStep=s;document.querySelectorAll('#viewSetup .step-content').forEach(x=>x.classList.remove('active'));document.querySelectorAll('#viewSetup .step-content')[s-1].classList.add('active');document.querySelectorAll('.step-indicator .step').forEach((x,i)=>{x.classList.remove('active','done');if(i+1===s)x.classList.add('active');else if(i+1<s)x.classList.add('done');});if(s===3)updateSummary();}
document.querySelectorAll('.step-indicator .step').forEach(s=>s.addEventListener('click',()=>goToStep(+s.dataset.step)));
document.getElementById('stepAudienceNext').addEventListener('click',()=>{
    if(!document.getElementById('campaignName').value.trim()){showToast('Enter campaign name');return;}
    if(!document.getElementById('segmentSelect').value){showToast('Select a segment');return;}
    if(selectedSendType==='event-triggered'&&!document.getElementById('triggerEventSelect').value){showToast('Select a trigger event');return;}
    goToStep(2);
});
document.getElementById('stepMessagePrev').addEventListener('click',()=>goToStep(1));
document.getElementById('stepMessageNext').addEventListener('click',()=>goToStep(3));
document.getElementById('stepSchedulingPrev').addEventListener('click',()=>goToStep(2));

// Tags
let tags=[];
function renderTags(){document.getElementById('tagsList').innerHTML=tags.map((t,i)=>`<span class="tag-chip">${t}<button onclick="removeTag(${i})">×</button></span>`).join('');}
window.removeTag=i=>{tags.splice(i,1);renderTags();};
document.getElementById('addTagBtn').addEventListener('click',()=>{const sel=document.getElementById('tagSelect').value,inp=document.getElementById('newTagInput').value.trim(),tag=inp||sel;if(!tag)return;if(tags.includes(tag)){showToast('Already added');return;}tags.push(tag);if(inp){const o=document.createElement('option');o.value=inp;o.textContent=inp;document.getElementById('tagSelect').appendChild(o);}document.getElementById('newTagInput').value='';document.getElementById('tagSelect').value='';renderTags();});

// Audience count
document.getElementById('showAudienceCount').addEventListener('click',()=>{const seg=document.getElementById('segmentSelect');if(!seg.value){showToast('Select a segment first');return;}const c=Math.floor(Math.random()*20000)+2000;document.getElementById('segmentPreview').style.display='flex';document.getElementById('segmentPreviewCount').textContent=c.toLocaleString()+' users';document.getElementById('segmentPreviewReach').textContent=Math.floor(c*0.82).toLocaleString()+' reachable via '+selectedChannel;});

// Draft
document.getElementById('saveDraftBtn').addEventListener('click',()=>showToast('💾 Campaign saved as draft'));

// A/B Variants
let variants=[{id:'A',split:100}];let activeVariantId='A';let abMode='duplicate';
function resetVariants(){variants=[{id:'A',split:100}];activeVariantId='A';document.getElementById('abTestToggle').checked=false;document.getElementById('variantBar').style.display='none';renderVariantBar();}
document.getElementById('abTestToggle').addEventListener('change',e=>{if(e.target.checked){if(variants.length===1)openAbModal();document.getElementById('variantBar').style.display='flex';}else{variants=[variants[0]];variants[0].split=100;activeVariantId=variants[0].id;document.getElementById('variantBar').style.display='none';if(selectedChannel==='email')EmailEditor.switchVariant(activeVariantId);}renderVariantBar();});
const abModal=document.getElementById('abModal');
document.getElementById('addVariantBtn').addEventListener('click',openAbModal);
document.getElementById('closeAbModal').addEventListener('click',()=>abModal.style.display='none');
document.getElementById('cancelAbModal').addEventListener('click',()=>abModal.style.display='none');
document.querySelectorAll('[data-ab-mode]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-ab-mode]').forEach(x=>x.classList.remove('active'));b.classList.add('active');abMode=b.dataset.abMode;}));
function openAbModal(){if(variants.length>=10){showToast('Max 10 variants');return;}abModal.style.display='flex';}
document.getElementById('confirmAbModal').addEventListener('click',()=>{
    abModal.style.display='none';const letter=String.fromCharCode(65+variants.length);
    variants.push({id:letter,split:0});const split=Math.floor(100/variants.length);
    variants.forEach((v,i)=>v.split=i===variants.length-1?100-split*(variants.length-1):split);
    if(selectedChannel==='email'){if(abMode==='duplicate')EmailEditor.duplicateVariant(activeVariantId,letter);else EmailEditor.createBlankVariant(letter);}
    activeVariantId=letter;if(selectedChannel==='email')EmailEditor.switchVariant(letter);
    if(!document.getElementById('abTestToggle').checked)document.getElementById('abTestToggle').checked=true;
    document.getElementById('variantBar').style.display='flex';renderVariantBar();showToast('Variant '+letter+' created');
});
function renderVariantBar(){
    const tabs=document.getElementById('variantTabs');
    tabs.innerHTML=variants.map(v=>`<div class="variant-tab ${v.id===activeVariantId?'active':''}" data-vid="${v.id}">${v.id} (${v.split}%)${variants.length>1?`<span class="vt-close" data-del="${v.id}">×</span>`:''}</div>`).join('');
    tabs.querySelectorAll('.variant-tab').forEach(tab=>{tab.addEventListener('click',e=>{if(e.target.classList.contains('vt-close')){deleteVariant(e.target.dataset.del);return;}activeVariantId=tab.dataset.vid;if(selectedChannel==='email')EmailEditor.switchVariant(activeVariantId);renderVariantBar();});});
    document.getElementById('variantSplitInfo').textContent=variants.map(v=>v.id+': '+v.split+'%').join(' · ');
}
function deleteVariant(id){if(variants.length<=1)return;variants=variants.filter(v=>v.id!==id);if(selectedChannel==='email')EmailEditor.deleteVariant(id);if(activeVariantId===id){activeVariantId=variants[0].id;if(selectedChannel==='email')EmailEditor.switchVariant(activeVariantId);}const split=Math.floor(100/variants.length);variants.forEach((v,i)=>v.split=i===variants.length-1?100-split*(variants.length-1):split);if(variants.length===1){document.getElementById('abTestToggle').checked=false;document.getElementById('variantBar').style.display='none';}renderVariantBar();showToast('Variant removed');}

// Templates
let savedTemplates=[{name:'Welcome Onboarding',desc:'Clean welcome with CTA.'},{name:'Flash Sale Promo',desc:'Bold promo with urgency.'}];
function renderTemplateGrid(){document.getElementById('templateGrid').innerHTML=savedTemplates.map((t,i)=>`<div class="template-card"><div class="template-card-name">${t.name}</div><div class="template-card-desc">${t.desc}</div><div class="template-card-actions"><button onclick="useTemplate(${i})">Use</button><button onclick="renameTemplate(${i})">Rename</button><button class="del" onclick="deleteTemplate(${i})">Delete</button></div></div>`).join('')||'<p style="font-size:12px;color:var(--grey-500);">No templates.</p>';}
document.getElementById('browseTemplatesBtn').addEventListener('click',()=>{renderTemplateGrid();document.getElementById('templateModal').style.display='flex';});
document.getElementById('closeTemplateModal').addEventListener('click',()=>document.getElementById('templateModal').style.display='none');
window.useTemplate=i=>{document.getElementById('templateModal').style.display='none';showToast('Template "'+savedTemplates[i].name+'" applied');};
window.renameTemplate=i=>{const n=prompt('New name:',savedTemplates[i].name);if(n){savedTemplates[i].name=n;renderTemplateGrid();showToast('Renamed');}};
window.deleteTemplate=i=>{if(confirm('Delete?')){savedTemplates.splice(i,1);renderTemplateGrid();showToast('Deleted');}};
document.getElementById('saveAsTemplateBtn').addEventListener('click',()=>document.getElementById('saveTemplateModal').style.display='flex');
document.getElementById('closeSaveTemplateModal').addEventListener('click',()=>document.getElementById('saveTemplateModal').style.display='none');
document.getElementById('cancelSaveTemplate').addEventListener('click',()=>document.getElementById('saveTemplateModal').style.display='none');
document.getElementById('confirmSaveTemplate').addEventListener('click',()=>{const n=document.getElementById('saveTemplateName').value.trim();if(!n){showToast('Enter name');return;}savedTemplates.push({name:n,desc:'Custom template.'});document.getElementById('saveTemplateModal').style.display='none';document.getElementById('saveTemplateName').value='';showToast('Template "'+n+'" saved');});

// Send Test
document.getElementById('sendTestBtn').addEventListener('click',()=>{const em=document.getElementById('sendTestEmail').value.trim();if(!em||!em.includes('@')){showToast('Enter valid email');return;}showToast('Test sent to '+em);});

// SMS Editor (modular)
const smsT={welcome:'Hi {{first_name}}, welcome!',promo:'🎉 Use {{promo_code}} for 20% off!',reminder:'Items in your cart!'};
document.getElementById('smsTemplateSelect').addEventListener('change',e=>{document.getElementById('smsBody').value=smsT[e.target.value]||'';upSms();});
document.getElementById('smsBody').addEventListener('input',upSms);
function upSms(){document.getElementById('smsCharCount').textContent=document.getElementById('smsBody').value.length;}
document.getElementById('smsDynamicTag').addEventListener('change',e=>{if(e.target.value){document.getElementById('smsBody').value+=e.target.value;e.target.value='';upSms();}});

// WhatsApp Editor (modular - handled by wa-editor.js)
// No inline handlers needed - WAEditor module manages everything

// Scheduling
document.querySelectorAll('input[name="sendTiming"]').forEach(r=>r.addEventListener('change',()=>{document.getElementById('schedulePicker').style.display=r.value==='later'?'flex':'none';}));
document.getElementById('freqCapToggle').addEventListener('change',e=>document.getElementById('freqCapSection').style.display=e.target.checked?'':'none');

// Summary
function updateSummary(){
    document.getElementById('summaryChannel').textContent=capitalize(selectedChannel);
    document.getElementById('summarySendType').textContent=selectedSendType==='one-time'?'One Time':'Event Triggered';
    const seg=document.getElementById('segmentSelect');document.getElementById('summaryAudience').textContent=seg.value?seg.options[seg.selectedIndex].text:'—';
    document.getElementById('summaryVariants').textContent=variants.length>1?variants.map(v=>v.id+':'+v.split+'%').join(', '):'Single (no A/B)';
    const timing=document.querySelector('input[name="sendTiming"]:checked').value;
    document.getElementById('summaryTiming').textContent=timing==='now'?'Immediately':(document.getElementById('scheduleDate').value||'—')+' '+(document.getElementById('scheduleTime').value||'');
}

// Launch
document.getElementById('launchCampaignBtn').addEventListener('click',()=>{const n=document.getElementById('campaignName').value;if(!n){showToast('Enter campaign name');return;}showToast('🚀 "'+n+'" launched!');setTimeout(()=>{showToast('Delivery started');setTimeout(()=>showView('list'),1500);},1500);});

// Init Email Editor
EmailEditor.init();
// Init WhatsApp Editor
WAEditor.init();
