(() => {
 const root=document.querySelector('#view-dandelion');if(!root)return;
 const $=id=>document.getElementById(id), q=s=>root.querySelector(s);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hero=q('.dl-opening'),canvas=$('cub'),fallback=$('dandyFallback'),pet=$('lion');
 let motionLoaded=false,heroStarted=false,wakeGeneration=0;
 function playWake(){
  const run=++wakeGeneration;
  hero.classList.remove('awake','fallback');
  if(reduced.matches){hero.classList.add('fallback');return}
  if(!window.dandyTourMotion){hero.classList.add('fallback');return}
  canvas.hidden=true;fallback.hidden=false;
  window.dandyTourMotion({bow:true,open:false,quiet:false});
  const started=performance.now();
  function check(){
   if(run!==wakeGeneration)return;
   if(!canvas.hidden){
    fallback.hidden=true;
    setTimeout(()=>{
     if(run!==wakeGeneration)return;
     window.dandyTourMotion({bow:true,open:true,quiet:false,effect:'wake'});
     let t=performance.now();
     const finish=()=>{
      if(run!==wakeGeneration)return;
      if(canvas.dataset.playing==='false'||performance.now()-t>6500){hero.classList.add('awake');return}
      requestAnimationFrame(finish);
     };
     requestAnimationFrame(finish);
    },840);
    return;
   }
   if(performance.now()-started<9000)requestAnimationFrame(check);
   else{hero.classList.add('fallback');fallback.hidden=false}
  }
  requestAnimationFrame(check);
 }
 function startHero(){
  if(heroStarted||root.hidden)return;heroStarted=true;
  if(reduced.matches){hero.classList.add('fallback');return}
  const s=document.createElement('script');s.src=new URL('./motion/wake.js',document.querySelector('script[src*="dandelion/tour.js"]').src).href;
  s.onload=()=>{motionLoaded=true;window.dandyTourMotion=window.createDandyTourMotion(canvas,pet,true);setupRevealMotion();playWake()};s.onerror=()=>hero.classList.add('fallback');document.head.append(s);
 }
 $('replayWake').addEventListener('click',()=>{if(motionLoaded)playWake();else hero.classList.add('fallback')});
 addEventListener('hashchange',()=>{if(!root.hidden){startHero();requestAnimationFrame(scheduleAnnotation)}});
 startHero();
 // Show the app automatically the first time the user scrolls into it.
 const desktop=$('dlDesktop'),revealPet=$('revealPet');
 let revealSeen=false,revealMotion=null,revealOpen=false,revealFrame=0;
 const revealCub=$('revealCub'),revealFallback=$('revealFallback');
 function setupRevealMotion(){
  if(!window.createDandyTourMotion || revealMotion)return;
  revealMotion=window.createDandyTourMotion(revealCub,revealPet,false);
  revealMotion({bow:true,open:revealOpen,quiet:false,effect:revealOpen?'wake':undefined});
  const watch=()=>{if(!revealCub.hidden){revealFallback.hidden=true;return}revealFrame=requestAnimationFrame(watch)};
  if(!reduced.matches)watch();
 }
 function reveal(open){
  if(open===revealOpen)return;
  revealOpen=open;desktop.classList.toggle('is-open',open);revealPet.setAttribute('aria-expanded',String(open));
  if(revealMotion)revealMotion({bow:true,open,quiet:false,effect:open?'wake':'sleep'});
 }
 revealPet.addEventListener('click',()=>{revealSeen=true;reveal(!desktop.classList.contains('is-open'))});
 const revealObserver=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)&&!revealSeen){revealSeen=true;reveal(true)}},{threshold:.35});
 revealObserver.observe(desktop);
 // View the whole origin artwork at a larger size, without cropping.
 const lightbox=$('dlOriginLightbox'),lightboxContent=$('dlLightboxContent');
 let originSource=null;
 const enlarge=(visual)=>{
  originSource=visual;
  const title=visual.closest('.dl-origin-item').querySelector(':scope > h3, :scope > .dl-origin-figma-copy > h3').textContent;
  $('dlLightboxTitle').textContent=title;
  const img=visual.querySelector('img');
  if(img){const full=img.cloneNode();full.className='dl-lightbox-image';lightboxContent.replaceChildren(full)}
  else {const full=visual.cloneNode(true);full.removeAttribute('role');full.removeAttribute('tabindex');full.removeAttribute('aria-label');full.classList.add('dl-enlarged-dashboard');lightboxContent.replaceChildren(full)}
  lightbox.showModal();$('dlCloseOrigin').focus({preventScroll:true});
 };
 root.querySelectorAll('.dl-origin-visual').forEach(visual=>{
  visual.setAttribute('role','button');visual.tabIndex=0;
  visual.setAttribute('aria-label','Enlarge '+visual.closest('.dl-origin-item').querySelector(':scope > h3, :scope > .dl-origin-figma-copy > h3').textContent.replace(/^\d+\.\s*/, ''));
  visual.addEventListener('click',()=>enlarge(visual));
  visual.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge(visual)}});
 });
 $('dlCloseOrigin').addEventListener('click',()=>lightbox.close());
 lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
 lightbox.addEventListener('close',()=>{lightboxContent.replaceChildren();originSource?.focus({preventScroll:true})});
 addEventListener('hashchange',()=>{if(lightbox.open&&root.hidden)lightbox.close()});
 // Guided, non-production walkthrough. Fresh fictional state on each slide.
 const app=$('dlApp'),scene=$('dlScreen'),cam=$('dlCam'),status=$('dlDemoStatus'),sticky=$('dlSticky'),copy=$('dlActiveCopy'),activeText=$('dlActiveText'),guide=$('dlActionGuide');
 const steps=[...root.querySelectorAll('.dl-step')],labels={overview:'Overview',capture:'Task capture',detail:'Task details',assess:'Assessments',opps:'Opportunities',action:'Complete and snooze',done:'Done',notify:'Reminders',debrief:'Debriefs'};
 const instructions={overview:'Scroll the left list. Try checking and unchecking a task, adding a task, or opening Done.',capture:'The email and task are fictional. You can scroll, check or uncheck a task, add a task, or open Done.',detail:'Click the room-confirmation task’s title to open its details.',assess:'Separate assessments from everyday tasks. The next action can be earlier than the due date.',opps:'Try Pursue or Pass on the research fellowship.',action:'Follow the highlighted control. Snooze, complete, then dismiss into Done.',done:'Click Done to see tasks grouped by completion date.',notify:'Click the sample notification to open the list or hover to see Done and Snooze.',debrief:'Click Debriefs to open the sample meeting notes.'};
 const originalApp=app.innerHTML,originalDetail=$('dlDetailCard').innerHTML;
 let active=0,showingDone=false,snooze=0,actionPhase=0,dismissed=[],opportunity='',overviewChecked=false,sourceHint=false,timer=0;
 const step=()=>steps[active].dataset.step, titleOf=row=>row?.querySelector('.dl-task-title,b')?.textContent||'';
 const dates=()=>$('dlDates');
 function announce(text){status.textContent=text}
 function completed(){
  const items=[...new Set([...app.querySelectorAll('.is-complete')].map(titleOf).filter(Boolean).concat(dismissed))];
  const archives=[
   ['Wednesday, December 23, 2026',[...items,'Send design workshop recap','Confirm the January club fair room']],
   ['Tuesday, December 22, 2026',['Send accessibility review notes to the design team','Submit winter-break volunteer availability','Upload revised wireframes to Figma']],
   ['Monday, December 21, 2026',['Submit statistics final reflection','Return library books','Send project handoff summary']],
   ['Saturday, December 19, 2026',['Email the workshop attendees','Publish the semester club recap','Confirm spring project meeting times']],
   ['Friday, December 18, 2026',['Submit sociology final essay','Send the mentor meeting follow-up','Finish design critique notes']],
   ['Thursday, December 17, 2026',['Submit probability practice set','Share the research team presentation','Confirm catering for club showcase']],
   ['Wednesday, December 16, 2026',['Finish the group project slides','Review internship application materials']]
  ];
  $('dlCompleted').replaceChildren(...archives.map(([date,titles])=>{
   const group=document.createElement('section'),head=document.createElement('h4');group.className='dl-done-day';head.textContent=date;group.append(head);
   for(const text of titles){const row=document.createElement('div'),check=document.createElement('span'),label=document.createElement('span');row.className='dl-done-row';check.className='dl-done-check';check.textContent='✓';check.setAttribute('aria-hidden','true');label.textContent=text;row.append(check,label);group.append(row)}
   return group;
  }));
  $('dlTaskCount').textContent='Sample list · '+items.length+' completed';
  const open=[...new Set([...app.querySelectorAll('.dl-task:not(.is-complete)')].map(titleOf).filter(Boolean))].length;
  $('dlDoneCount').textContent='0 urgent · '+open+' outstanding';
 }
 function tab(done){
  showingDone=done;app.classList.toggle('is-done',done);dates().hidden=done;$('dlDoneList').hidden=!done;$('dlDoneStatus').hidden=!done;if(done)$('dlDoneList').scrollTop=0;$('dlOverview').classList.toggle('dl-selected',!done);$('dlDoneTab').classList.toggle('dl-selected',done);
  if(done)completed();updateControls();scheduleAnnotation();
 }
 function toggleTask(row,on){
  if(!row)return;
  const now=on??!row.classList.contains('is-complete'),key=row.dataset.taskKey;
  const copies=key?[...app.querySelectorAll('[data-task-key]')].filter(x=>x.dataset.taskKey===key):[row];
  for(const r of copies){r.classList.toggle('is-complete',now);const button=r.querySelector('[data-check]');if(button){button.textContent=now?'✓':'○';button.setAttribute('aria-pressed',String(now))}}
  if(row.id==='dlFollow'){const a=$('dlSnooze');a.lastElementChild.textContent=now?'Dismiss':'Snooze';a.title=now?'Dismiss from Overview · Keep in Done':'Snooze +1 day';if(step()==='action')actionPhase=now?2:snooze?1:0;}
  if(step()==='overview'&&row.id==='dlOnboard')overviewChecked=now;
  // Like the native task list, completed rows sort after active rows in their own date group.
  for(const parent of new Set(copies.map(r=>r.parentElement))){
   if(!parent||!parent.closest('#dlDates'))continue;
   const rows=[...parent.querySelectorAll(':scope > .dl-task')];
   rows.sort((a,b)=>Number(a.classList.contains('is-complete'))-Number(b.classList.contains('is-complete'))||Number(a.dataset.initialOrder||999)-Number(b.dataset.initialOrder||999));
   rows.forEach(r=>parent.append(r))
  }
  completed();updateControls();announce(now?'Task checked off. Click the green check to reopen it.':'Task reopened.');scheduleAnnotation();
 }
 function doSnooze(){
  const row=$('dlFollow');if(!row)return;
  if(row.classList.contains('is-complete')){dismissed.push(titleOf(row));row.remove();actionPhase=3;completed();updateControls();announce('Dismissed from Overview. The completion stays in Done.');scheduleAnnotation();return}
  snooze++;actionPhase=1;let date=new Date(Date.UTC(2026,11,23+snooze));$('dlFollowDate').textContent='Snoozed to '+date.toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})+' · Due Dec 27';
  const section=snooze===1?$('dlTomorrow'):snooze<=7?$('dlNext7'):dates().querySelector('section:nth-child(4)');section.insertBefore(row,section.querySelector(':scope > .dl-task.is-complete'));
  const r=row.getBoundingClientRect(),d=dates().getBoundingClientRect();if(r.bottom>d.bottom)dates().scrollTop+=r.bottom-d.bottom+12;
  updateControls();scheduleAnnotation();announce('Snoozed one day. Due Dec 27 is unchanged.');
 }
 function createTask(text,date,nextDate,extraClass){
  const row=document.createElement('div');row.className='dl-task dl-added'+(extraClass?' '+extraClass:'');
  const check=document.createElement('button');check.type='button';check.dataset.check='';check.setAttribute('aria-label','Complete added task');check.textContent='○';
  const content=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small');b.textContent=text;
  const due=date||'2026-12-23';const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',...(d.startsWith('2027')?{year:'numeric'}:{})});small.textContent=(nextDate?'Next '+fmt(nextDate)+' · ':'')+'Due '+fmt(due);content.append(b,small);const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');row.append(check,content,arrow);
  const delta=Math.round((new Date((nextDate||due)+'T12:00:00')-new Date('2026-12-23T12:00:00'))/86400000);
  const group=(delta<=0?$('dlToday'):delta===1?$('dlTomorrow'):delta<=7?$('dlNext7'):delta<=30?dates().querySelector('section:nth-child(4)'):dates().querySelector('section:nth-child(5)'));group.insertBefore(row,group.querySelector(':scope > .dl-task.is-complete'));return row;
 }
 function openDetails(){ sourceHint=false;$('dlDetailCard').hidden=false;$('dlDetailBackdrop').hidden=false;$('dlBrief').hidden=false;$('dlEditForm').hidden=true;updateControls();scheduleAnnotation();announce('Task details · fictional example.')}
 function closeDetails(){ sourceHint=false;$('dlDetailCard').hidden=true;$('dlDetailBackdrop').hidden=true;updateControls();scheduleAnnotation(); }
 function showBrief(){ sourceHint=false;$('dlEditForm').hidden=true;$('dlBrief').hidden=false;$('dlDetailCard').scrollTop=0;updateControls();scheduleAnnotation(); }
 app.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target||target.disabled)return;
  if(target.id==='dlTaskTitle'){openDetails();return}
  if(target.hasAttribute('data-check')){toggleTask(target.closest('.dl-task'));return}
  if(target.id==='dlSnooze'){doSnooze();return}
  if(target.id==='dlDoneTab'){tab(true);announce('Scroll through the sample completion history, grouped by date.');return}
  if(target.id==='dlOverview'){tab(false);announce(instructions[step()]);return}
  if(target.hasAttribute('data-add')){$('dlQuick').querySelector('input').focus();announce('Type a sample task and choose a due date.');return}
  if(target.id==='dlPursue'||target.id==='dlPass'){opportunity=target.id==='dlPursue'?'pursue':'pass';target.closest('.dl-opportunity').hidden=true;if(opportunity==='pursue'){const row=createTask('Apply for student design research fellowship','2027-01-07','2026-12-23','dl-pursued-task');const viewport=dates().getBoundingClientRect(),r=row.getBoundingClientRect();if(r.bottom>viewport.bottom)dates().scrollTop+=r.bottom-viewport.bottom+12;}announce(opportunity==='pursue'?'Opportunity added to Today.':'Opportunity passed.');updateControls();scheduleAnnotation()}
  if(target.id==='dlDebrief'){$('dlDebriefCard').hidden=false;$('dlDebriefBackdrop').hidden=false;$('dlDebriefForm').hidden=true;updateControls();scheduleAnnotation();announce('Private debriefs · sample interface.')}
 });
 app.addEventListener('submit',e=>{if(e.target.id!=='dlQuick')return;e.preventDefault();const input=e.target.querySelector('input[type=text]');if(input.disabled||!input.value.trim())return;createTask(input.value.trim(),$('dlQuickDate').value);input.value='';tab(false);announce('Sample task added to the appropriate date group.')});
 scene.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t||t.disabled||app.contains(t))return;
  if(t.id==='dlResetDemo'){activate(active,true);return}
  if(t.id==='dlCloseDetails'){closeDetails()}
  if(t.id==='dlEditDetails'){sourceHint=false;$('dlBrief').hidden=true;$('dlEditForm').hidden=false;$('dlEditTitle').value=$('dlDetailTitle').textContent;$('dlEditNote').value=$('dlDetailNote').textContent;$('dlDetailCard').scrollTop=0;updateControls();scheduleAnnotation();announce('Edit the sample task. Changes are local to this walkthrough.');}
  if(t.id==='dlCancelEdit'){showBrief()}
  if(t.id==='dlDetailSource'){sourceHint=true;updateControls();scheduleAnnotation();}
  if(t.id==='dlCloseNotes'){$('dlDebriefCard').hidden=true;$('dlDebriefBackdrop').hidden=true;updateControls();scheduleAnnotation()}
  if(t.id==='dlNewNote'){$('dlDebriefForm').reset();$('dlDebriefForm').hidden=false;updateControls();scheduleAnnotation();announce('Try adding a fictional debrief. No notes or tasks are sent or saved outside this demo.')}
  if(t.id==='dlCancelNote'){$('dlDebriefForm').hidden=true;$('dlDebriefCard').scrollTop=0;updateControls();scheduleAnnotation()}
  if(t.id==='dlNoticeOpen'||t.id==='dlNoticeDone'||t.id==='dlNoticeSnooze'){if(t.id==='dlNoticeDone')toggleTask($('dlFollow'),true);if(t.id==='dlNoticeSnooze')doSnooze();$('dlNotice').hidden=true;tab(false);announce(t.id==='dlNoticeOpen'?'Notification opens the task list.':t.id==='dlNoticeDone'?'Task completed from a sample notification.':'Next action snoozed by one day.');scheduleAnnotation()}
 });
 scene.addEventListener('submit',e=>{if(e.target.id==='dlDebriefForm'){e.preventDefault();const data=new FormData(e.target),title=String(data.get('title')||'').trim();if(!title)return;const row=document.createElement('div');row.className='dl-note-event';row.textContent=data.get('date')+' · '+title+' · '+data.get('status')+' · Sample';$('dlDebriefEvents').prepend(row);$('dlDebriefForm').hidden=true;$('dlDebriefCard').scrollTop=0;updateControls();scheduleAnnotation();announce('Sample debrief saved in the demo only.');return}if(e.target.id!=='dlEditForm')return;e.preventDefault();const value=$('dlEditTitle').value.trim(),note=$('dlEditNote').value.trim();if(!value)return;$('dlDetailTitle').textContent=value;$('dlTaskTitle').textContent=value;$('dlDetailNote').textContent=note;const dateText=v=>v?new Date(v+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';const due=dateText($('dlEditDue').value),next=dateText($('dlEditNext').value),snoozed=dateText($('dlEditSnooze').value);$('dlDetailDates').textContent=['Dot',snoozed&&'Snoozed until '+snoozed,next&&'Next action '+next,due&&'Due '+due].filter(Boolean).join(' · ');$('dlFollowDate').textContent=[next&&'Next '+next,due&&'Due '+due].filter(Boolean).join(' · ');closeDetails();announce('Saved changes to this fictional task.');});
 const svg=$('dlAnnotate'),box=$('dlRect'),path=$('dlLine'),point=$('dlDot');
 const mobile=matchMedia('(max-width:700px)');
 function targetControl(){
  switch(step()){
   case 'overview':return !showingDone?$('dlOnboard')?.querySelector('[data-check]'):$('dlOverview');
   case 'detail':return $('dlDetailCard').hidden?$('dlTaskTitle'):sourceHint?$('dlDetailSource'):null;
   case 'assess':return null;
   case 'opps':return opportunity?null:$('dlPursue');
   case 'action':return actionPhase===0||actionPhase===2?$('dlSnooze'):actionPhase===1?$('dlFollow')?.querySelector('[data-check]'):!showingDone?$('dlDoneTab'):null;
   case 'done':return showingDone?null:$('dlDoneTab');
   case 'debrief':return $('dlDebriefCard').hidden?$('dlDebrief'):$('dlDebriefForm').hidden?$('dlNewNote'):null;
   default:return null;
  }
 }
 function updateControls(){
  const k=step(),base=k==='overview'||k==='capture',target=targetControl();
  const allowed=el=>{
   if(base)return el.matches('.dl-app-left [data-check],.dl-app-left [data-add],#dlOverview,#dlDoneTab,#dlQuick input,#dlQuick button');
   if(k==='detail')return el.id==='dlTaskTitle'&&$('dlDetailCard').hidden;
   if(k==='assess')return false;
   if(k==='opps')return ['dlPursue','dlPass'].includes(el.id)&&!opportunity;
   if(k==='action')return el===target;
   if(k==='done')return ['dlDoneTab','dlOverview'].includes(el.id);
   if(k==='debrief')return el.id==='dlDebrief'&&$('dlDebriefCard').hidden;
   return false;
  };
  app.querySelectorAll('button,input').forEach(el=>{el.disabled=!allowed(el);el.classList.toggle('dl-target-control',el===target)});
  guide.hidden=k==='capture'||k==='assess';
  guide.textContent= k==='overview'?(showingDone?'Click Overview to go back to the list.':overviewChecked?'Click ✓ to uncheck.':'Click the circle to complete.') :
   k==='capture'?'You can scroll, check/uncheck, add a task, or switch to Done. The example email is not a live inbox.' :
   k==='detail'?($('dlDetailCard').hidden?'Click the task title to open details.':$('dlEditForm').hidden?(sourceHint?'In the real app, this opens the original email in Gmail.':'Try Edit, Open source, or Close.'):'The real editor includes due date, next action, urgency, notes and links.') :
   k==='assess'?'Notice the next-action and due dates, which are tracked separately.' :
   k==='opps'?(opportunity==='pursue'?'The fellowship is now highlighted in Today, with its original deadline.':opportunity==='pass'?'Passed. The opportunity no longer appears in the list.':'Click Pursue to add the fellowship to Today, or Pass to dismiss it.') :
   k==='action'?(actionPhase===0?'1. Hover over the arrow, then click Snooze.':actionPhase===1?'2. Click the circle to complete the task.':actionPhase===2?'3. Hover, then click Dismiss.':showingDone?'Complete! The task is saved in Done.':'4. Click Done to view the task history.') :
   k==='done'?(showingDone?'Scroll down to see past completed tasks, grouped by the day you finished them.':'Click Done at the bottom of the app.') :
   k==='notify'?'The actual app uses macOS notifications. This is a fictional recreation; hover or tap to see sample actions.' :
   $('dlDebriefCard').hidden?'Click Debriefs at the bottom-right of the app.':($('dlDebriefForm').hidden?'Click + Add debrief to open the form.':'Fill out a sample debrief, then confirm the details and Save. Scroll within the form for more fields.');
  const stage=scene.querySelector('.dl-scene');
  const float=!!target&&['overview','detail','assess','opps','action','done','debrief'].includes(k);
  guide.classList.toggle('dl-guide-float',float);
  if(float){if(guide.parentElement!==sticky)sticky.append(guide);}else {if(guide.parentElement!==copy)copy.append(guide);guide.style.visibility='visible';guide.style.removeProperty('left');guide.style.removeProperty('top');}
  scheduleAnnotation();
 }
 function positionGuide(){
  if(!guide.classList.contains('dl-guide-float'))return;
  const target=targetControl(),stage=scene.querySelector('.dl-scene'),r=stage.getBoundingClientRect(),t=target?.getBoundingClientRect();
  if(!t||t.width<=0||t.bottom<r.top||t.top>r.bottom){guide.style.visibility='hidden';return}
  guide.style.visibility='visible';
  const w=guide.offsetWidth,h=guide.offsetHeight,centre=(t.left+t.right)/2-r.left;
  let left=Math.max(8,Math.min(r.width-w-8,centre-w*.25)),top=t.top-r.top-h-12,above=true;
  if((step()==='debrief'&&target.id==='dlNewNote'&&t.bottom-r.top+12+h<r.height-8)||top<8){top=Math.min(r.height-h-8,t.bottom-r.top+12);above=false}
  const host=sticky.getBoundingClientRect();guide.style.left=(left+r.left-host.left)+'px';guide.style.top=(top+r.top-host.top)+'px';guide.style.setProperty('--guide-tip',Math.max(11,Math.min(w-11,centre-left))+'px');guide.classList.toggle('dl-guide-below',!above);
 }
 function focusElement(){
  const k=step();
  if(k==='overview'||k==='capture')return showingDone?$('dlDoneList'):k==='capture'?$('dlFollow'):dates();
  if(k==='detail')return $('dlDetailCard').hidden?$('dlFollow'):$('dlDetailCard');
  if(k==='action')return actionPhase<3?$('dlFollow'):showingDone?$('dlDoneList'):app.querySelector('.dl-tabs');
  if(k==='opps'&&opportunity==='pursue')return app.querySelector('.dl-pursued-task')||$('dlOpps');
  if(k==='done')return showingDone?$('dlDoneList'):app.querySelector('.dl-tabs');
  if(k==='notify')return $('dlNotice').hidden?$('dlToday'):$('dlNotice');
  if(k==='debrief')return $('dlDebriefCard').hidden?$('dlOpps'):$('dlDebriefCard');
  return $(steps[active].dataset.focus);
 }
 function annotate(){
  if(root.hidden)return;positionGuide();const stage=svg.getBoundingClientRect(),el=focusElement(),t=el?.getBoundingClientRect(),viewport=scene.querySelector('.dl-scene').getBoundingClientRect();
  if(!t||!t.width||!t.height||!stage.width){box.setAttribute('width',0);path.setAttribute('d','');point.setAttribute('r','0');return}
  const left=Math.max(viewport.left+2,t.left-3)-stage.left,top=Math.max(viewport.top+2,t.top-3)-stage.top,right=Math.min(viewport.right-2,t.right+3)-stage.left,bottom=Math.min(viewport.bottom-2,t.bottom+3)-stage.top;
  if(right<=left||bottom<=top){box.setAttribute('width',0);path.setAttribute('d','');point.setAttribute('r','0');return}
  box.setAttribute('x',left);box.setAttribute('y',top);box.setAttribute('width',right-left);box.setAttribute('height',bottom-top);
  if(mobile.matches){path.setAttribute('d','');point.setAttribute('r','0');return}
  const number=activeText.querySelector('.dl-num')?.getBoundingClientRect(),card=copy.getBoundingClientRect(),screen=scene.getBoundingClientRect(),rightSide=sticky.classList.contains('dl-text-right');if(!number)return;
  const sx=(rightSide?number.left-4:number.right+4)-stage.left,sy=(number.top+number.height/2)-stage.top,ey=top+Math.min(32,(bottom-top)/2),ex=rightSide?right:left,bend=(rightSide?(screen.right+card.left)/2:(screen.left+card.right)/2)-stage.left;
  path.setAttribute('d',`M${sx} ${sy} H${bend} V${ey} H${ex}`);point.setAttribute('cx',sx);point.setAttribute('cy',sy);point.setAttribute('r','3.5');
 }
 function scheduleAnnotation(){cancelAnimationFrame(timer);timer=requestAnimationFrame(annotate)}
 function activate(i,force=false){
  if(i<0||i>=steps.length)return;
  active=i;steps.forEach((s,j)=>s.classList.toggle('active',i===j));
  app.innerHTML=originalApp;app.classList.remove('is-done');$('dlDetailCard').innerHTML=originalDetail;showingDone=false;snooze=0;actionPhase=0;dismissed=[];opportunity='';overviewChecked=false;sourceHint=false;app.querySelectorAll('#dlDates .dl-task').forEach((r,n)=>r.dataset.initialOrder=String(n+1));
  const k=step();sticky.classList.toggle('dl-text-right',['assess','opps','notify','debrief'].includes(k));scene.dataset.mode=k;$('dlSceneLabel').textContent=labels[k];$('dlStepCount').textContent=(i+1)+' / '+steps.length;
  $('dlPrev').disabled=i===0;$('dlNext').disabled=i===steps.length-1;$('dlNext').textContent=i===steps.length-1?'Finished ✓':'Next →';
  activeText.replaceChildren(...[...steps[i].children].map(n=>n.cloneNode(true)));
  $('dlCapture').hidden=k!=='capture';$('dlDetailCard').hidden=true;$('dlDetailBackdrop').hidden=true;$('dlNotice').hidden=k!=='notify';$('dlDebriefCard').hidden=true;$('dlDebriefBackdrop').hidden=true;$('dlDebriefForm').hidden=true;$('dlDebriefEvents').replaceChildren();
  dates().addEventListener('scroll',scheduleAnnotation,{passive:true});completed();updateControls();announce(instructions[k]);
  scheduleAnnotation();
 }
 let slideAnimations=[],slideTimer=0;
 function navigate(i){
  if(i<0||i>=steps.length)return;
  const forward=i>active,oldLeft=scene.getBoundingClientRect().left,keepY=window.scrollY;
  slideAnimations.forEach(a=>a.cancel());clearTimeout(slideTimer);sticky.classList.remove('dl-transitioning');
  activate(i);
  if(window.scrollY!==keepY)window.scrollTo({top:keepY,behavior:'instant'});
  if(reduced.matches)return;
  const newLeft=scene.getBoundingClientRect().left,delta=mobile.matches?0:oldLeft-newLeft,shift=forward?12:-12;
  sticky.classList.add('dl-transitioning');
  slideAnimations=[
    scene.animate([{transform:'translateX('+(delta||shift)+'px)',opacity:delta?0.96:0.84},{transform:'translateX(0)',opacity:1}],{duration:420,easing:'cubic-bezier(.21,.73,.24,1)',fill:'none'}),
    copy.animate([{opacity:0,transform:'translateX('+(delta?Math.sign(-delta)*18:shift)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:300,delay:145,easing:'cubic-bezier(.2,.72,.25,1)',fill:'backwards'})
  ];
  slideTimer=setTimeout(()=>{sticky.classList.remove('dl-transitioning');scheduleAnnotation()},455);
 }
 $('dlPrev').onclick=()=>navigate(active-1);$('dlNext').onclick=()=>navigate(active+1);
 addEventListener('resize',scheduleAnnotation);addEventListener('scroll',scheduleAnnotation,{passive:true});
 new ResizeObserver(scheduleAnnotation).observe(sticky);new ResizeObserver(scheduleAnnotation).observe(app);
 mobile.addEventListener('change',scheduleAnnotation);activate(0,true);
})();
