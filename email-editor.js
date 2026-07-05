'use strict';
const EmailEditor = (function() {
    let canvas, canvasWrap, propsEmpty, propsContent;
    // Per-variant block storage
    let variantBlocks = { A: [] };
    let activeVariant = 'A';
    let selectedId = null;
    let undoStack = [], redoStack = [];
    let settings = { width:600, bgColor:'#f6f6f7', contentBg:'#ffffff', font:'Arial,sans-serif', linkColor:'#E63C94', bgTrans:false, contentBgTrans:false };

    function init() {
        canvas = document.getElementById('editorCanvas');
        canvasWrap = document.getElementById('editorCanvasWrap');
        propsEmpty = document.getElementById('propertiesEmpty');
        propsContent = document.getElementById('propertiesContent');
        bindPanelTabs(); bindMeta(); bindPreview(); bindSettings(); bindUndoRedo(); bindPalette(); bindRows(); bindCanvasDrop();
        initMentionSystem();
    }
    function blocks() { return variantBlocks[activeVariant] || []; }
    function setBlocks(b) { variantBlocks[activeVariant] = b; }

    function bindPanelTabs() { document.querySelectorAll('.panel-tab').forEach(t=>t.addEventListener('click',()=>{document.querySelectorAll('.panel-tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');document.getElementById('panelBlocks').style.display=t.dataset.panel==='blocks'?'':'none';document.getElementById('panelRows').style.display=t.dataset.panel==='rows'?'':'none';document.getElementById('panelSettings').style.display=t.dataset.panel==='settings'?'':'none';})); }
    function bindMeta() {
        const s=document.getElementById('emailSubject'),p=document.getElementById('emailPreheader');
        if(s)s.addEventListener('input',()=>document.getElementById('subjectCount').textContent=s.textContent.length+'/150');
        if(p)p.addEventListener('input',()=>document.getElementById('preheaderCount').textContent=p.textContent.length+'/100');
    }
    function bindPreview() {
        document.getElementById('previewDesktop').addEventListener('click',()=>{canvas.classList.remove('phone-view');document.getElementById('previewDesktop').classList.add('active');document.getElementById('previewPhone').classList.remove('active');});
        document.getElementById('previewPhone').addEventListener('click',()=>{canvas.classList.add('phone-view');document.getElementById('previewPhone').classList.add('active');document.getElementById('previewDesktop').classList.remove('active');});
    }
    function bindSettings() {
        document.getElementById('settingWidth').addEventListener('change',e=>{settings.width=+e.target.value;canvas.style.maxWidth=settings.width+'px';});
        document.getElementById('settingBgColor').addEventListener('input',e=>{settings.bgColor=e.target.value;applyBg();});
        document.getElementById('settingBgTrans').addEventListener('change',e=>{settings.bgTrans=e.target.checked;applyBg();});
        document.getElementById('settingContentBg').addEventListener('input',e=>{settings.contentBg=e.target.value;applyBg();});
        document.getElementById('settingContentBgTrans').addEventListener('change',e=>{settings.contentBgTrans=e.target.checked;applyBg();});
        document.getElementById('settingFont').addEventListener('change',e=>{settings.font=e.target.value;render();});
        document.getElementById('settingLinkColor').addEventListener('input',e=>{settings.linkColor=e.target.value;render();});
    }
    function applyBg(){canvasWrap.style.background=settings.bgTrans?'transparent':settings.bgColor;canvas.style.background=settings.contentBgTrans?'transparent':settings.contentBg;}
    function bindUndoRedo(){
        document.getElementById('undoBtn').addEventListener('click',undo);
        document.getElementById('redoBtn').addEventListener('click',redo);
        document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!e.shiftKey){e.preventDefault();undo();}if((e.ctrlKey||e.metaKey)&&(e.key==='y'||(e.key==='z'&&e.shiftKey))){e.preventDefault();redo();}});
    }
    function save(){undoStack.push(JSON.parse(JSON.stringify(variantBlocks)));if(undoStack.length>30)undoStack.shift();redoStack=[];}
    function undo(){if(!undoStack.length)return;redoStack.push(JSON.parse(JSON.stringify(variantBlocks)));variantBlocks=undoStack.pop();render();}
    function redo(){if(!redoStack.length)return;undoStack.push(JSON.parse(JSON.stringify(variantBlocks)));variantBlocks=redoStack.pop();render();}

    function defaults(type) {
        const base={type,id:Date.now()+Math.random(),padAll:'16',padTop:'16',padRight:'16',padBottom:'16',padLeft:'16',padLinked:true,bgColor:'#ffffff',bgTransparent:false,align:'left',hideDesktop:false,hideMobile:false};
        switch(type){
            case 'text':return{...base,content:'<p>Click here to edit this text. Use the toolbar above for <b>bold</b>, <i>italic</i>, <u>underline</u>, <s>strikethrough</s>, and links.</p>',fontSize:'14',textColor:'#555555'};
            case 'image':return{...base,src:'https://placehold.co/580x220/e8e8e8/999?text=Click+to+edit',alt:'Image',link:'',width:'100'};
            case 'button':return{...base,content:'Click Here',link:'#',btnColor:'#E63C94',btnTextColor:'#ffffff',fontSize:'14',borderRadius:'4',align:'center'};
            case 'divider':return{...base,dividerColor:'#e0e0e0',dividerWidth:'100',dividerStyle:'solid',thickness:'1'};
            case 'spacer':return{...base,height:'30',padAll:'0',padTop:'0',padBottom:'0',padLeft:'0',padRight:'0',padLinked:true};
            case 'video':return{...base,videoUrl:'',thumbnailUrl:'https://placehold.co/580x320/222/fff?text=%E2%96%B6+Video',align:'center'};
            case 'html':return{...base,code:'<div style="padding:16px;background:#f5f5f5;color:#555;">Custom HTML</div>'};
            case 'menu':return{...base,items:['Home','Products','About','Contact'],align:'center',fontSize:'12'};
            case 'row':return{...base,cols:2,children:[[],[]]};
            default:return base;
        }
    }
    function bindPalette(){document.querySelectorAll('.palette-block').forEach(b=>{b.addEventListener('dragstart',e=>{e.dataTransfer.setData('blockType',b.dataset.block);});b.addEventListener('click',()=>{save();addBlock(b.dataset.block);});});}
    function bindRows(){document.querySelectorAll('.row-option').forEach(o=>o.addEventListener('click',()=>{save();const n=+o.dataset.cols;const b=defaults('row');b.cols=n;b.children=Array.from({length:n},()=>[]);blocks().push(b);render();selectBlock(b.id);if(typeof showToast==='function')showToast(n+'-column row added');}));}
    function bindCanvasDrop(){canvas.addEventListener('dragover',e=>e.preventDefault());canvas.addEventListener('drop',e=>{e.preventDefault();const t=e.dataTransfer.getData('blockType');if(t){save();addBlock(t);}});}
    function addBlock(type,idx,targetArray){
        const ph=canvas.querySelector('.canvas-placeholder');if(ph)ph.remove();
        const b=defaults(type);
        const arr=targetArray||blocks();
        if(idx!==undefined)arr.splice(idx,0,b);else arr.push(b);
        render();selectBlock(b.id);
        if(typeof showToast==='function')showToast(type.charAt(0).toUpperCase()+type.slice(1)+' added');
    }

    // Render
    function render(){
        canvas.innerHTML='';
        const bl=blocks();
        if(!bl.length){canvas.innerHTML='<div class="canvas-placeholder"><p>Drag blocks here</p></div>';showProps(null);return;}
        const isMobile=canvas.classList.contains('phone-view');
        bl.forEach((b,i)=>{
            if(isMobile&&b.hideMobile)return;
            if(!isMobile&&b.hideDesktop)return;
            canvas.appendChild(createDZ(i,bl));canvas.appendChild(createEl(b));
        });
        canvas.appendChild(createDZ(bl.length,bl));
        bindRowDrops();
    }
    function createDZ(idx,arr){
        const dz=document.createElement('div');dz.className='canvas-drop-zone';dz.dataset.index=idx;
        dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag-over');});
        dz.addEventListener('dragleave',()=>dz.classList.remove('drag-over'));
        dz.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();dz.classList.remove('drag-over');const t=e.dataTransfer.getData('blockType');if(t){save();const b=defaults(t);arr.splice(+dz.dataset.index,0,b);render();selectBlock(b.id);}});
        return dz;
    }
    function createEl(block){
        const el=document.createElement('div');
        el.className='canvas-block'+(block.id===selectedId?' selected':'');
        el.dataset.blockId=block.id;
        el.innerHTML=renderBlockCanvas(block)+'<div class="canvas-block-toolbar"><button class="block-action-btn" data-action="moveup">↑</button><button class="block-action-btn" data-action="movedown">↓</button><button class="block-action-btn" data-action="duplicate">⧉</button><button class="block-action-btn delete" data-action="delete">×</button></div>';
        el.addEventListener('click',e=>{
            // Don't interfere with contenteditable clicks
            if(e.target.closest('[contenteditable]')) {
                if(selectedId!==block.id){selectedId=block.id;canvas.querySelectorAll('.canvas-block').forEach(x=>x.classList.toggle('selected',x.dataset.blockId==block.id));showProps(findBlock(block.id,blocks()));}
                return;
            }
            const a=e.target.closest('.block-action-btn');if(a){doAction(a.dataset.action,block.id);return;}
            selectBlock(block.id);
        });
        // Inline text editing
        if(block.type==='text'){
            const ce=el.querySelector('[contenteditable]');
            if(ce){
                ce.addEventListener('focus',()=>{el.querySelector('.text-toolbar')&&(el.querySelector('.text-toolbar').style.display='flex');});
                ce.addEventListener('blur',()=>{block.content=ce.innerHTML;setTimeout(()=>{const tb=el.querySelector('.text-toolbar');if(tb)tb.style.display='none';},200);});
                ce.addEventListener('input',()=>{block.content=ce.innerHTML;});
            }
            // Toolbar buttons
            setTimeout(()=>{
                el.querySelectorAll('.tt-btn').forEach(btn=>btn.addEventListener('mousedown',e=>{
                    e.preventDefault();
                    const cmd=btn.dataset.cmd;
                    if(cmd==='createLink'){ openLinkPopover(); }
                    else if(cmd==='foreColor'){ openColorPopover(); }
                    else document.execCommand(cmd,false,null);
                }));
            },0);
        }
        return el;
    }
    function doAction(action,id){
        const arr=blocks();const idx=arr.findIndex(b=>b.id===id);if(idx===-1)return;save();
        switch(action){
            case 'moveup':if(idx>0)[arr[idx-1],arr[idx]]=[arr[idx],arr[idx-1]];break;
            case 'movedown':if(idx<arr.length-1)[arr[idx],arr[idx+1]]=[arr[idx+1],arr[idx]];break;
            case 'duplicate':arr.splice(idx+1,0,{...JSON.parse(JSON.stringify(arr[idx])),id:Date.now()+Math.random()});break;
            case 'delete':arr.splice(idx,1);selectedId=null;showProps(null);break;
        }
        render();
    }
    function pad(b){return`padding:${b.padTop}px ${b.padRight}px ${b.padBottom}px ${b.padLeft}px;`;}
    function bg(b){return b.bgTransparent?'':`background:${b.bgColor};`;}

    function renderBlockCanvas(block){
        const p=pad(block),bgS=bg(block);
        switch(block.type){
            case 'text':return`<div style="position:relative;"><div class="text-toolbar" style="display:none;"><button class="tt-btn" data-cmd="bold"><b>B</b></button><button class="tt-btn" data-cmd="italic"><i>I</i></button><button class="tt-btn" data-cmd="underline"><u>U</u></button><button class="tt-btn" data-cmd="strikeThrough"><s>S</s></button><button class="tt-btn" data-cmd="createLink">🔗</button><button class="tt-btn tt-color-btn" data-cmd="foreColor">A</button></div><div contenteditable="true" class="ce-block" style="${p}${bgS}text-align:${block.align};font-size:${block.fontSize}px;color:${block.textColor};line-height:1.7;font-family:${settings.font};outline:none;min-height:40px;">${block.content}</div></div>`;
            case 'image':return`<div style="${p}${bgS}text-align:center;"><img src="${block.src}" alt="${block.alt}" style="max-width:${block.width}%;width:${block.width}%;height:auto;" /></div>`;
            case 'button':return`<div style="${p}${bgS}text-align:${block.align};"><a style="display:inline-block;padding:14px 36px;background:${block.btnColor};color:${block.btnTextColor};font-size:${block.fontSize}px;font-weight:600;text-decoration:none;border-radius:${block.borderRadius}px;font-family:${settings.font};">${block.content}</a></div>`;
            case 'divider':return`<div style="${p}${bgS}"><hr style="border:none;border-top:${block.thickness}px ${block.dividerStyle} ${block.dividerColor};width:${block.dividerWidth}%;margin:0 auto;" /></div>`;
            case 'spacer':return`<div style="height:${block.height}px;${bgS}"></div>`;
            case 'video':return`<div style="${p}${bgS}text-align:${block.align};"><img src="${block.thumbnailUrl}" style="max-width:100%;" alt="Video" /></div>`;
            case 'html':return`<div style="${p}">${block.code}</div>`;
            case 'menu':return`<div style="${p}${bgS}text-align:${block.align};font-size:${block.fontSize}px;">${block.items.map((x,i)=>`<a style="color:${settings.linkColor};text-decoration:none;margin:0 8px;">${x}</a>${i<block.items.length-1?'|':''}`).join(' ')}</div>`;
            case 'row':return renderRowCanvas(block);
            default:return'';
        }
    }
    function renderRowCanvas(block){
        const p=pad(block),bgS=bg(block);
        let html=`<div style="${p}${bgS}"><div class="canvas-row">`;
        for(let i=0;i<block.cols;i++){
            const children=block.children[i]||[];
            html+=`<div class="canvas-row-col" data-col="${i}" data-parent="${block.id}">`;
            if(children.length===0) html+=`<div class="col-placeholder">+ Drop here</div>`;
            else children.forEach(c=>html+=renderBlockCanvas(c));
            html+=`</div>`;
        }
        html+=`</div></div>`;
        return html;
    }

    // After render, bind row column drops
    function bindRowDrops(){
        canvas.querySelectorAll('.canvas-row-col').forEach(col=>{
            col.addEventListener('dragover',e=>{e.preventDefault();e.stopPropagation();col.classList.add('drag-over-col');});
            col.addEventListener('dragleave',()=>col.classList.remove('drag-over-col'));
            col.addEventListener('drop',e=>{
                e.preventDefault();e.stopPropagation();col.classList.remove('drag-over-col');
                const type=e.dataTransfer.getData('blockType');if(!type)return;
                const parentId=+col.dataset.parent||parseFloat(col.dataset.parent);
                const colIdx=+col.dataset.col;
                const parent=findBlock(parentId,blocks());
                if(parent&&parent.children&&parent.children[colIdx]){
                    save();
                    parent.children[colIdx].push(defaults(type));
                    render();
                    if(typeof showToast==='function')showToast(type+' added to column');
                }
            });
        });
    }
    function findBlock(id,arr){
        for(const b of arr){if(b.id===id)return b;if(b.children){for(const col of b.children){const f=findBlock(id,col);if(f)return f;}}};return null;
    }

    // Selection & Props
    function selectBlock(id){
        // If already selected, don't re-render (preserves contenteditable focus)
        if(id===selectedId) return;
        selectedId=id;
        // Instead of full re-render, just update CSS classes
        canvas.querySelectorAll('.canvas-block').forEach(el=>{
            el.classList.toggle('selected', el.dataset.blockId == id);
        });
        showProps(findBlock(id,blocks()));
    }
    function showProps(block){
        if(!block){propsEmpty.style.display='';propsContent.style.display='none';return;}
        propsEmpty.style.display='none';propsContent.style.display='';
        propsContent.innerHTML=buildProps(block);
        bindPropEvents(block);
    }
    function buildProps(b){
        let h=`<div class="prop-section-title">${b.type.toUpperCase()}</div>`;
        switch(b.type){
            case 'text':
                h+=pf('Font Size','number','prop-fontSize',b.fontSize,'min="10" max="72"');h+=pfColor('Text Color','prop-textColor',b.textColor);h+=pfColor('BG Color','prop-bgColor',b.bgColor,b.bgTransparent);h+=pfAlign(b.align);h+=pfPad(b);break;
            case 'image':
                h+=pf('URL','text','prop-src',b.src);h+=pf('Alt','text','prop-alt',b.alt);h+=pf('Width %','number','prop-width',b.width,'min="10" max="100"');h+=pf('Link','text','prop-link',b.link);h+=pfColor('BG','prop-bgColor',b.bgColor,b.bgTransparent);h+=pfPad(b);
                h+=`<div class="form-group"><label class="form-label">Visibility</label><div class="vis-toggle"><label><input type="checkbox" id="prop-hideDesktop" ${b.hideDesktop?'checked':''} /><span>Hide Desktop</span></label><label><input type="checkbox" id="prop-hideMobile" ${b.hideMobile?'checked':''} /><span>Hide Mobile</span></label></div></div>`;break;
            case 'button':
                h+=pf('Text','text','prop-content',b.content);h+=pf('Link','text','prop-link',b.link);h+=pfColor('Button','prop-btnColor',b.btnColor);h+=pfColor('Text','prop-btnTextColor',b.btnTextColor);h+=pf('Size','number','prop-fontSize',b.fontSize,'min="10" max="28"');h+=pf('Radius','number','prop-borderRadius',b.borderRadius,'min="0" max="50"');h+=pfAlign(b.align);h+=pfColor('BG','prop-bgColor',b.bgColor,b.bgTransparent);h+=pfPad(b);break;
            case 'divider':
                h+=pfColor('Color','prop-dividerColor',b.dividerColor);h+=pf('Width %','number','prop-dividerWidth',b.dividerWidth,'min="10" max="100"');h+=pf('Thick','number','prop-thickness',b.thickness,'min="1" max="10"');h+=pfSel('Style','prop-dividerStyle',b.dividerStyle,['solid','dashed','dotted']);h+=pfPad(b);break;
            case 'spacer':h+=pf('Height','number','prop-height',b.height,'min="4" max="200"');break;
            case 'video':h+=pf('URL','text','prop-videoUrl',b.videoUrl);h+=pf('Thumb','text','prop-thumbnailUrl',b.thumbnailUrl);h+=pfAlign(b.align);h+=pfPad(b);break;
            case 'html':h+=pf('Code','textarea','prop-code',esc(b.code),'rows="5"');h+=pfPad(b);break;
            case 'menu':h+=pf('Items','text','prop-items',b.items.join(', '));h+=pf('Size','number','prop-fontSize',b.fontSize,'min="9" max="18"');h+=pfAlign(b.align);h+=pfPad(b);break;
            case 'row':h+=pfColor('BG','prop-bgColor',b.bgColor,b.bgTransparent);h+=pfPad(b);break;
        }
        return h;
    }
    function pf(l,t,id,v,a=''){const i=t==='textarea'?`<textarea class="f-input full-w" id="${id}" ${a}>${v}</textarea>`:`<input type="${t}" class="f-input ${t==='color'?'color-input':'full-w'}" id="${id}" value="${v}" ${a} />`;return`<div class="form-group"><label class="form-label">${l}</label>${i}</div>`;}
    function pfSel(l,id,v,o){return`<div class="form-group"><label class="form-label">${l}</label><select class="f-select full-w" id="${id}">${o.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></div>`;}
    function pfAlign(c){return`<div class="form-group"><label class="form-label">Align</label><div class="alignment-btns"><button type="button" data-align="left" class="${c==='left'?'active':''}">←</button><button type="button" data-align="center" class="${c==='center'?'active':''}">↔</button><button type="button" data-align="right" class="${c==='right'?'active':''}">→</button></div></div>`;}
    function pfColor(l,id,v,trans){return`<div class="form-group"><label class="form-label">${l}</label><div class="color-row"><input type="color" class="f-input color-input" id="${id}" value="${v}" /><label class="cb-sm"><input type="checkbox" id="${id}Trans" ${trans?'checked':''} /><span>None</span></label></div></div>`;}
    function pfPad(b){return`<div class="form-group"><label class="form-label">Padding</label><div class="padding-control"><div class="pad-all-row"><input type="number" class="f-input" id="prop-padAll" value="${b.padAll}" min="0" max="80" ${b.padLinked?'':'disabled'} /><span style="font-size:9px;color:var(--grey-500)">px all</span><button type="button" class="pad-toggle" id="padToggleBtn">${b.padLinked?'Per side ▸':'All sides ▸'}</button></div><div class="pad-sides" id="padSides" style="${b.padLinked?'display:none':''}"><input type="number" class="f-input" id="prop-padTop" value="${b.padTop}" min="0" placeholder="Top" /><input type="number" class="f-input" id="prop-padRight" value="${b.padRight}" min="0" placeholder="Right" /><input type="number" class="f-input" id="prop-padBottom" value="${b.padBottom}" min="0" placeholder="Bot" /><input type="number" class="f-input" id="prop-padLeft" value="${b.padLeft}" min="0" placeholder="Left" /></div></div></div>`;}
    function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

    function bindPropEvents(block){
        propsContent.querySelectorAll('input,textarea,select').forEach(inp=>{
            const h=()=>{const prop=inp.id.replace('prop-','');
                if(prop==='padAll'){block.padAll=inp.value;if(block.padLinked){block.padTop=block.padRight=block.padBottom=block.padLeft=inp.value;}}
                else if(prop==='padTop'||prop==='padRight'||prop==='padBottom'||prop==='padLeft'){block[prop]=inp.value;}
                else if(prop.endsWith('Trans')){const bp=prop.replace('Trans','');block[bp+'Transparent']=inp.checked;}
                else if(prop==='hideDesktop')block.hideDesktop=inp.checked;
                else if(prop==='hideMobile')block.hideMobile=inp.checked;
                else if(prop==='items')block.items=inp.value.split(',').map(s=>s.trim());
                else if(prop==='code')block.code=inp.value;
                else block[prop]=inp.value;
                // For text blocks, don't do full re-render if editing content (it's contenteditable)
                // Only re-render for style changes
                selectedId=null; // force re-select after render
                render();bindRowDrops();
                selectedId=block.id;
                canvas.querySelectorAll('.canvas-block').forEach(x=>x.classList.toggle('selected',x.dataset.blockId==block.id));
            };
            inp.addEventListener('input',h);inp.addEventListener('change',h);
        });
        // Padding toggle
        const togBtn=document.getElementById('padToggleBtn');
        if(togBtn)togBtn.addEventListener('click',()=>{
            block.padLinked=!block.padLinked;
            showProps(block);
        });
        // Alignment
        propsContent.querySelectorAll('[data-align]').forEach(btn=>btn.addEventListener('click',()=>{save();block.align=btn.dataset.align;render();bindRowDrops();showProps(block);}));
    }

    // Variant management
    function switchVariant(id){activeVariant=id;selectedId=null;render();bindRowDrops();showProps(null);}
    function duplicateVariant(fromId,toId){variantBlocks[toId]=JSON.parse(JSON.stringify(variantBlocks[fromId]||[]));}
    function createBlankVariant(id){variantBlocks[id]=[];}
    function deleteVariant(id){delete variantBlocks[id];}

    // ===== @ MENTION SYSTEM =====
    let mentionDropdown = null;
    let mentionTarget = null;
    let mentionRange = null;

    const userAttributes = [
        {tag:'{{first_name}}', label:'First Name', category:'User'},
        {tag:'{{last_name}}', label:'Last Name', category:'User'},
        {tag:'{{email}}', label:'Email', category:'User'},
        {tag:'{{phone}}', label:'Phone', category:'User'},
        {tag:'{{city}}', label:'City', category:'User'},
        {tag:'{{company}}', label:'Company', category:'User'},
        {tag:'{{unsubscribe_url}}', label:'Unsubscribe URL', category:'User'},
    ];
    const eventAttributes = [
        {tag:'{{event_name}}', label:'Event Name', category:'Event'},
        {tag:'{{order_id}}', label:'Order ID', category:'Event'},
        {tag:'{{product_name}}', label:'Product Name', category:'Event'},
        {tag:'{{amount}}', label:'Amount', category:'Event'},
        {tag:'{{tracking_url}}', label:'Tracking URL', category:'Event'},
        {tag:'{{promo_code}}', label:'Promo Code', category:'Event'},
    ];

    function initMentionSystem() {
        // Create dropdown element
        mentionDropdown = document.createElement('div');
        mentionDropdown.className = 'mention-dropdown';
        mentionDropdown.style.display = 'none';
        document.body.appendChild(mentionDropdown);

        // Listen for @ in any contenteditable
        document.addEventListener('input', handleMentionInput);
        document.addEventListener('keydown', handleMentionKeydown);
        document.addEventListener('click', e => { if(!e.target.closest('.mention-dropdown') && !e.target.closest('.popover')) closeMention(); });

        // Init popovers
        initFallbackPopover();
        initLinkPopover();
        initColorPopover();
    }

    function handleMentionInput(e) {
        const target = e.target;
        if(!target.hasAttribute('contenteditable') && !target.classList.contains('rich-input') && !target.classList.contains('ce-block')) return;

        const sel = window.getSelection();
        if(!sel.rangeCount) return;
        const range = sel.getRangeAt(0);
        const textNode = range.startContainer;
        if(textNode.nodeType !== 3) return;

        const text = textNode.textContent;
        const cursorPos = range.startOffset;
        const atIdx = text.lastIndexOf('@', cursorPos - 1);

        if(atIdx === -1 || (atIdx > 0 && text[atIdx-1] !== ' ' && text[atIdx-1] !== '\n' && atIdx !== 0)) {
            closeMention();
            return;
        }

        const query = text.substring(atIdx + 1, cursorPos).toLowerCase();
        mentionTarget = target;
        mentionRange = { textNode, atIdx, cursorPos };
        showMentionDropdown(query, target);
    }

    function handleMentionKeydown(e) {
        if(mentionDropdown.style.display === 'none') return;
        if(e.key === 'Escape') { closeMention(); e.preventDefault(); }
        if(e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const items = mentionDropdown.querySelectorAll('.mention-item');
            const active = mentionDropdown.querySelector('.mention-item.active');
            let idx = [...items].indexOf(active);
            if(e.key === 'ArrowDown') idx = Math.min(idx + 1, items.length - 1);
            else idx = Math.max(idx - 1, 0);
            items.forEach(i => i.classList.remove('active'));
            if(items[idx]) items[idx].classList.add('active');
        }
        if(e.key === 'Enter' || e.key === 'Tab') {
            const active = mentionDropdown.querySelector('.mention-item.active');
            if(active) { e.preventDefault(); active.click(); }
        }
    }

    function showMentionDropdown(query, target) {
        const isEventTriggered = document.getElementById('setupSubtitle')?.textContent?.includes('Event');
        let allTags = [...userAttributes];
        if(isEventTriggered) allTags = [...allTags, ...eventAttributes];

        const filtered = allTags.filter(t => t.label.toLowerCase().includes(query) || t.tag.includes(query));
        if(!filtered.length) { closeMention(); return; }

        let html = '<div class="mention-header">Insert Dynamic Tag</div>';
        let lastCat = '';
        filtered.forEach((t, i) => {
            if(t.category !== lastCat) { html += `<div class="mention-cat">${t.category} Attributes</div>`; lastCat = t.category; }
            html += `<div class="mention-item ${i===0?'active':''}" data-tag="${t.tag}" data-label="${t.label}">${t.label} <span class="mention-tag-preview">${t.tag}</span></div>`;
        });
        mentionDropdown.innerHTML = html;
        mentionDropdown.style.display = 'block';

        // Position near caret
        const rect = target.getBoundingClientRect();
        const sel = window.getSelection();
        let caretRect;
        if(sel.rangeCount) { const r = sel.getRangeAt(0).cloneRange(); r.collapse(false); caretRect = r.getBoundingClientRect(); }
        mentionDropdown.style.top = (caretRect ? caretRect.bottom : rect.bottom) + 4 + 'px';
        mentionDropdown.style.left = (caretRect ? caretRect.left : rect.left) + 'px';

        // Click handlers
        mentionDropdown.querySelectorAll('.mention-item').forEach(item => {
            item.addEventListener('click', () => insertMentionTag(item.dataset.tag, item.dataset.label));
        });
    }

    function insertMentionTag(tag, label) {
        // Save mention context BEFORE closing (closeMention nulls them)
        const savedRange = mentionRange;
        const savedTarget = mentionTarget;
        closeMention();

        // Show fallback popover
        const popover = document.getElementById('fallbackPopover');
        popover.style.display = 'block';
        // Position near the caret
        let top = 200, left = 200;
        if(savedRange) {
            try {
                const tempRange = document.createRange();
                tempRange.setStart(savedRange.textNode, Math.min(savedRange.cursorPos, savedRange.textNode.textContent.length));
                tempRange.collapse(true);
                const rect = tempRange.getBoundingClientRect();
                if(rect.top) { top = rect.bottom + 6; left = rect.left; }
            } catch(e) {}
        }
        popover.style.top = Math.min(top, window.innerHeight - 260) + 'px';
        popover.style.left = Math.min(left, window.innerWidth - 300) + 'px';
        document.getElementById('fallbackText').value = '';
        document.getElementById('fallbackText').style.display = '';
        document.querySelector('input[name="fallbackMode"][value="text"]').checked = true;

        // Store context for when confirm is clicked
        popover._pendingTag = tag;
        popover._pendingLabel = label;
        popover._savedRange = savedRange;
        popover._savedTarget = savedTarget;
    }

    function initFallbackPopover() {
        const popover = document.getElementById('fallbackPopover');
        document.getElementById('fallbackCancel').addEventListener('click', () => { popover.style.display = 'none'; });
        document.getElementById('fallbackConfirm').addEventListener('click', () => {
            const tag = popover._pendingTag;
            const label = popover._pendingLabel;
            const savedRange = popover._savedRange;
            const savedTarget = popover._savedTarget;
            const mode = document.querySelector('input[name="fallbackMode"]:checked').value;
            const fallbackText = document.getElementById('fallbackText').value.trim();
            popover.style.display = 'none';

            let displayTag;
            if(mode === 'skip') displayTag = tag.replace('}}', '|SKIP}}');
            else if(fallbackText) displayTag = tag.replace('}}', '|' + fallbackText + '}}');
            else displayTag = tag;

            // Insert into contenteditable
            if(savedRange && savedRange.textNode && savedRange.textNode.parentNode) {
                const { textNode, atIdx, cursorPos } = savedRange;
                const before = textNode.textContent.substring(0, atIdx);
                const after = textNode.textContent.substring(cursorPos);
                textNode.textContent = before + after;

                const tagEl = document.createElement('span');
                tagEl.className = 'dynamic-tag-chip';
                tagEl.contentEditable = 'false';
                tagEl.textContent = displayTag;
                tagEl.title = label + (mode === 'skip' ? ' (skip if empty)' : fallbackText ? ' (fallback: ' + fallbackText + ')' : '');

                const range = document.createRange();
                range.setStart(textNode, Math.min(atIdx, textNode.textContent.length));
                range.setEnd(textNode, Math.min(atIdx, textNode.textContent.length));
                range.insertNode(tagEl);

                // Move cursor after tag
                const newRange = document.createRange();
                newRange.setStartAfter(tagEl);
                newRange.collapse(true);
                const s = window.getSelection();
                s.removeAllRanges();
                s.addRange(newRange);

                // Update block content
                if(savedTarget) {
                    const block = findBlockByElement(savedTarget);
                    if(block) block.content = savedTarget.innerHTML;
                }
            }
            if(typeof showToast === 'function') showToast('Tag inserted: ' + displayTag);
        });
        // Show/hide fallback text input based on radio
        document.querySelectorAll('input[name="fallbackMode"]').forEach(r => {
            r.addEventListener('change', () => {
                document.getElementById('fallbackText').style.display = r.value === 'text' ? '' : 'none';
            });
        });
    }

    // ===== LINK POPOVER =====
    let savedSelectionForLink = null;

    function openLinkPopover() {
        // Save current selection
        const sel = window.getSelection();
        if(sel.rangeCount) savedSelectionForLink = sel.getRangeAt(0).cloneRange();

        const popover = document.getElementById('linkPopover');
        // Check if already linked
        const anchor = sel.anchorNode?.parentElement?.closest('a');
        document.getElementById('linkUrlInput').value = anchor ? anchor.href : 'https://';
        document.getElementById('linkRemoveBtn').style.display = anchor ? '' : 'none';

        // Position
        let top = 200, left = 200;
        if(savedSelectionForLink) { const rect = savedSelectionForLink.getBoundingClientRect(); top = rect.bottom + 6; left = rect.left; }
        popover.style.top = Math.min(top, window.innerHeight - 180) + 'px';
        popover.style.left = Math.min(left, window.innerWidth - 300) + 'px';
        popover.style.display = 'block';
        document.getElementById('linkUrlInput').focus();
    }

    function initLinkPopover() {
        document.getElementById('linkCancelBtn').addEventListener('click', () => { document.getElementById('linkPopover').style.display = 'none'; });
        document.getElementById('linkApplyBtn').addEventListener('click', () => {
            const url = document.getElementById('linkUrlInput').value.trim();
            document.getElementById('linkPopover').style.display = 'none';
            if(!url || !savedSelectionForLink) return;
            // Restore selection and apply link
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(savedSelectionForLink);
            document.execCommand('createLink', false, url);
            savedSelectionForLink = null;
        });
        document.getElementById('linkRemoveBtn').addEventListener('click', () => {
            document.getElementById('linkPopover').style.display = 'none';
            if(!savedSelectionForLink) return;
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(savedSelectionForLink);
            document.execCommand('unlink', false, null);
            savedSelectionForLink = null;
            if(typeof showToast === 'function') showToast('Link removed');
        });
    }

    // ===== COLOR POPOVER =====
    let savedSelectionForColor = null;

    function openColorPopover() {
        const sel = window.getSelection();
        if(sel.rangeCount) savedSelectionForColor = sel.getRangeAt(0).cloneRange();

        const popover = document.getElementById('colorPopover');
        let top = 200, left = 200;
        if(savedSelectionForColor) { const rect = savedSelectionForColor.getBoundingClientRect(); top = rect.bottom + 6; left = rect.left; }
        popover.style.top = Math.min(top, window.innerHeight - 200) + 'px';
        popover.style.left = Math.min(left, window.innerWidth - 300) + 'px';
        popover.style.display = 'block';
    }

    function initColorPopover() {
        document.getElementById('colorCancelBtn').addEventListener('click', () => { document.getElementById('colorPopover').style.display = 'none'; });
        document.getElementById('colorApplyBtn').addEventListener('click', () => {
            const color = document.getElementById('textColorPicker').value;
            document.getElementById('colorPopover').style.display = 'none';
            if(!savedSelectionForColor) return;
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(savedSelectionForColor);
            document.execCommand('foreColor', false, color);
            savedSelectionForColor = null;
        });
        // Presets
        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.style.background = swatch.dataset.color;
            swatch.addEventListener('click', () => {
                document.getElementById('textColorPicker').value = swatch.dataset.color;
            });
        });
    }

    function findBlockByElement(el) {
        const blockEl = el.closest('.canvas-block');
        if(!blockEl) return null;
        const id = parseFloat(blockEl.dataset.blockId);
        return findBlock(id, blocks());
    }

    function closeMention() {
        if(mentionDropdown) mentionDropdown.style.display = 'none';
        mentionTarget = null;
        mentionRange = null;
    }

    // Public
    function reset(){variantBlocks={A:[]};activeVariant='A';selectedId=null;undoStack=[];redoStack=[];render();showProps(null);}
    function getBlockCount(){return blocks().length;}
    function getSubject(){const el=document.getElementById('emailSubject');return el?el.textContent:'';}
    function getHTML(){return'<html><body>Email HTML export</body></html>';}

    return{init,reset,getBlockCount,getSubject,getHTML,switchVariant,duplicateVariant,createBlankVariant,deleteVariant,render,bindRowDrops};
})();
