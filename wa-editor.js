'use strict';
/**
 * WhatsApp Editor Module
 * Handles template selection, tag mapping, image, and iPhone chat preview
 */
const WAEditor = (function() {
    // Approved templates (simulated from WhatsApp Business API)
    const templates = {
        order_confirm: {
            name: 'order_confirm',
            category: 'TRANSACTIONAL',
            language: 'en',
            hasImage: false,
            hasCta: true,
            ctaText: 'Track Order',
            body: 'Hi {1}! Your order #{2} has been confirmed. Expected delivery: {3}. Thank you for shopping with us!',
            params: ['{1}', '{2}', '{3}']
        },
        shipping_update: {
            name: 'shipping_update',
            category: 'TRANSACTIONAL',
            language: 'en',
            hasImage: false,
            hasCta: true,
            ctaText: 'Track Shipment',
            body: 'Great news {1}! Your order #{2} has been shipped and is on its way. Track your package for live updates.',
            params: ['{1}', '{2}']
        },
        welcome_message: {
            name: 'welcome_message',
            category: 'MARKETING',
            language: 'en',
            hasImage: true,
            hasCta: true,
            ctaText: 'Get Started',
            body: 'Welcome to {1}, {2}! 🎉 We\'re thrilled to have you. Explore our latest collection and enjoy {3} off your first purchase.',
            params: ['{1}', '{2}', '{3}']
        },
        promo_offer: {
            name: 'promo_offer',
            category: 'MARKETING',
            language: 'en',
            hasImage: true,
            hasCta: true,
            ctaText: 'Shop Now',
            body: '🔥 {1}, exclusive deal just for you! Get {2} off on {3}. Limited time only. Don\'t miss out!',
            params: ['{1}', '{2}', '{3}']
        },
        appointment_reminder: {
            name: 'appointment_reminder',
            category: 'UTILITY',
            language: 'en',
            hasImage: false,
            hasCta: false,
            body: 'Reminder: {1}, you have an appointment on {2} at {3}. Please arrive 10 minutes early. Reply CONFIRM to confirm.',
            params: ['{1}', '{2}', '{3}']
        }
    };

    const platformTags = [
        {value:'{{first_name}}', label:'First Name'},
        {value:'{{last_name}}', label:'Last Name'},
        {value:'{{email}}', label:'Email'},
        {value:'{{phone}}', label:'Phone'},
        {value:'{{order_id}}', label:'Order ID'},
        {value:'{{amount}}', label:'Amount'},
        {value:'{{product_name}}', label:'Product Name'},
        {value:'{{tracking_url}}', label:'Tracking URL'},
        {value:'{{promo_code}}', label:'Promo Code'},
        {value:'{{company}}', label:'Company'},
        {value:'{{date}}', label:'Date'},
        {value:'{{time}}', label:'Time'},
    ];

    let currentTemplate = null;
    let tagMappings = {};
    let imageUrl = '';
    let ctaUrl = '';

    function init() {
        document.getElementById('waTemplateSelect').addEventListener('change', onTemplateChange);
        document.getElementById('waSyncTemplates').addEventListener('click', () => {
            if(typeof showToast === 'function') showToast('Templates synced from WhatsApp Business API');
        });
        document.getElementById('waSendTestBtn').addEventListener('click', () => {
            const num = document.getElementById('waSendTestNumber').value.trim();
            if(!num || num.length < 8) { if(typeof showToast === 'function') showToast('Enter a valid phone number'); return; }
            if(!currentTemplate) { if(typeof showToast === 'function') showToast('Select a template first'); return; }
            if(typeof showToast === 'function') showToast('Test message sent to ' + num);
        });
    }

    function onTemplateChange(e) {
        const key = e.target.value;
        if(!key) {
            currentTemplate = null;
            document.getElementById('waTemplateDetails').style.display = 'none';
            document.getElementById('waChatBody').innerHTML = '<div class="wa-msg-placeholder">Select a template to preview</div>';
            return;
        }
        currentTemplate = templates[key];
        document.getElementById('waTemplateDetails').style.display = '';
        document.getElementById('waTplName').textContent = currentTemplate.name;
        document.getElementById('waTplCategory').textContent = 'Category: ' + currentTemplate.category;
        document.getElementById('waTplLang').textContent = 'Language: ' + currentTemplate.language.toUpperCase();

        // Image section
        const imgSection = document.getElementById('waImageSection');
        if(currentTemplate.hasImage) {
            imgSection.style.display = '';
            document.getElementById('waImageUrl').value = imageUrl;
            document.getElementById('waImageUrl').addEventListener('input', (ev) => { imageUrl = ev.target.value; renderPreview(); });
        } else {
            imgSection.style.display = 'none';
            imageUrl = '';
        }

        // CTA section
        const ctaSection = document.getElementById('waCtaSection');
        if(currentTemplate.hasCta) {
            ctaSection.style.display = '';
            document.getElementById('waCtaUrl').value = ctaUrl;
            document.getElementById('waCtaUrl').addEventListener('input', (ev) => { ctaUrl = ev.target.value; renderPreview(); });
        } else {
            ctaSection.style.display = 'none';
        }

        // Tag mappings
        buildTagMappings();
        renderPreview();
    }

    function buildTagMappings() {
        const container = document.getElementById('waTagMappings');
        tagMappings = {};
        container.innerHTML = currentTemplate.params.map((param, i) => {
            return `<div class="wa-tag-row">
                <span class="wa-tag-label">${param}</span>
                <span class="arrow">→</span>
                <button type="button" class="wa-tag-pick-btn" data-param="${param}" id="waPickBtn${i}">Click to map tag...</button>
            </div>`;
        }).join('');

        container.querySelectorAll('.wa-tag-pick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                openWaTagPicker(btn, btn.dataset.param);
            });
        });
    }

    // Custom tag picker dropdown (same style as email @ mention)
    let waTagDropdown = null;
    let waActiveBtn = null;
    let waActiveParam = null;

    function openWaTagPicker(btn, param) {
        waActiveBtn = btn;
        waActiveParam = param;

        if(!waTagDropdown) {
            waTagDropdown = document.createElement('div');
            waTagDropdown.className = 'mention-dropdown wa-tag-dropdown';
            document.body.appendChild(waTagDropdown);
            document.addEventListener('click', (e) => {
                if(!e.target.closest('.wa-tag-dropdown') && !e.target.closest('.wa-tag-pick-btn')) closeWaTagPicker();
            });
        }

        const isEvent = document.getElementById('setupSubtitle')?.textContent?.includes('Event');
        let allTags = [...platformTags];
        if(isEvent) {
            // Event tags already in platformTags, no filtering needed
        }

        let html = '<div class="mention-header">Select Tag for ' + param + '</div>';
        html += '<div class="mention-cat">User Attributes</div>';
        platformTags.filter(t => !['{{order_id}}','{{amount}}','{{product_name}}','{{tracking_url}}','{{promo_code}}'].includes(t.value)).forEach(t => {
            html += `<div class="mention-item" data-tag="${t.value}" data-label="${t.label}">${t.label} <span class="mention-tag-preview">${t.value}</span></div>`;
        });
        if(isEvent) {
            html += '<div class="mention-cat">Event Attributes</div>';
            platformTags.filter(t => ['{{order_id}}','{{amount}}','{{product_name}}','{{tracking_url}}','{{promo_code}}'].includes(t.value)).forEach(t => {
                html += `<div class="mention-item" data-tag="${t.value}" data-label="${t.label}">${t.label} <span class="mention-tag-preview">${t.value}</span></div>`;
            });
        }

        waTagDropdown.innerHTML = html;
        waTagDropdown.style.display = 'block';

        // Position below button
        const rect = btn.getBoundingClientRect();
        waTagDropdown.style.top = (rect.bottom + 4) + 'px';
        waTagDropdown.style.left = rect.left + 'px';

        // Bind clicks
        waTagDropdown.querySelectorAll('.mention-item').forEach(item => {
            item.addEventListener('click', () => {
                const tag = item.dataset.tag;
                const label = item.dataset.label;
                closeWaTagPicker();
                // Now show fallback popover
                openWaFallback(tag, label);
            });
        });
    }

    function closeWaTagPicker() {
        if(waTagDropdown) waTagDropdown.style.display = 'none';
    }

    function openWaFallback(tag, label) {
        const popover = document.getElementById('fallbackPopover');
        popover.style.display = 'block';
        const rect = waActiveBtn.getBoundingClientRect();
        popover.style.top = Math.min(rect.bottom + 4, window.innerHeight - 260) + 'px';
        popover.style.left = Math.min(rect.left, window.innerWidth - 300) + 'px';
        document.getElementById('fallbackText').value = '';
        document.getElementById('fallbackText').style.display = '';
        document.querySelector('input[name="fallbackMode"][value="text"]').checked = true;

        // Override the confirm handler temporarily for WA
        const confirmBtn = document.getElementById('fallbackConfirm');
        const cancelBtn = document.getElementById('fallbackCancel');

        const cleanup = () => {
            confirmBtn.removeEventListener('click', onConfirm);
            cancelBtn.removeEventListener('click', onCancel);
        };
        const onCancel = () => { popover.style.display = 'none'; cleanup(); };
        const onConfirm = () => {
            const mode = document.querySelector('input[name="fallbackMode"]:checked').value;
            const fallbackText = document.getElementById('fallbackText').value.trim();
            popover.style.display = 'none';
            cleanup();

            let displayTag;
            if(mode === 'skip') displayTag = tag.replace('}}', '|SKIP}}');
            else if(fallbackText) displayTag = tag.replace('}}', '|' + fallbackText + '}}');
            else displayTag = tag;

            // Update mapping
            tagMappings[waActiveParam] = displayTag;
            // Update button text
            waActiveBtn.textContent = displayTag;
            waActiveBtn.classList.add('mapped');
            renderPreview();
            if(typeof showToast === 'function') showToast(waActiveParam + ' → ' + displayTag);
        };

        // Remove old listeners and add new
        const newConfirm = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);
        const newCancel = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);
        newConfirm.addEventListener('click', onConfirm);
        newCancel.addEventListener('click', onCancel);
    }

    function renderPreview() {
        if(!currentTemplate) return;
        const chatBody = document.getElementById('waChatBody');
        let bodyText = currentTemplate.body;

        // Replace params with mapped values or show highlighted placeholder
        currentTemplate.params.forEach(param => {
            const mapped = tagMappings[param];
            if(mapped) {
                bodyText = bodyText.replace(param, `<span class="wa-tag-highlight">${mapped}</span>`);
            } else {
                bodyText = bodyText.replace(param, `<span class="wa-tag-highlight">${param}</span>`);
            }
        });

        let html = '<div class="wa-bubble">';
        // Image
        if(currentTemplate.hasImage && imageUrl) {
            html += `<img class="wa-bubble-img" src="${imageUrl}" alt="Header" onerror="this.style.display='none'" />`;
        } else if(currentTemplate.hasImage) {
            html += `<div style="width:100%;height:100px;background:#c8e6c9;border-radius:4px;margin-bottom:6px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#2e7d32;">Image placeholder</div>`;
        }
        // Body
        html += `<div class="wa-bubble-text">${bodyText}</div>`;
        // Footer time
        html += `<div class="wa-bubble-footer">10:30 AM ✓✓</div>`;
        // CTA
        if(currentTemplate.hasCta) {
            html += `<a class="wa-bubble-cta" href="${ctaUrl||'#'}">${currentTemplate.ctaText}</a>`;
        }
        html += '</div>';
        chatBody.innerHTML = html;
    }

    function reset() {
        currentTemplate = null;
        tagMappings = {};
        imageUrl = '';
        ctaUrl = '';
        const sel = document.getElementById('waTemplateSelect');
        if(sel) sel.value = '';
        const details = document.getElementById('waTemplateDetails');
        if(details) details.style.display = 'none';
        const chatBody = document.getElementById('waChatBody');
        if(chatBody) chatBody.innerHTML = '<div class="wa-msg-placeholder">Select a template to preview</div>';
    }

    return { init, reset };
})();
