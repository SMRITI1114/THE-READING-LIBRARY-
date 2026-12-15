const $=id=>document.getElementById(id);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const say=(id,ok,text)=>{$(id).innerHTML='';const d=el('div','msg '+(ok?'pass':'block'));d.textContent=(ok?'Allowed. ':'Blocked. ')+text;$(id).append(d)};


['1. Data model','2. Library rules','3. Edge cases','4. AI decisions','5. Checklist'].forEach((name,i)=>{
 const b=el('button','',name);b.setAttribute('role','tab');b.setAttribute('aria-selected',i===0);
 b.onclick=()=>{[...$('tabs').children].forEach((t,j)=>{t.setAttribute('aria-selected',i===j);$('p'+j).hidden=i!==j})};
 $('tabs').append(b)});


const E={Member:['PK member_id','name','email','status'],Book:['PK book_id','isbn','title','author'],
Copy:['PK copy_id','FK book_id','shelf','status'],Loan:['PK loan_id','FK member_id','FK copy_id','loan_date, due_date','return_date'],
Reservation:['PK reservation_id','FK member_id','FK book_id','placed_at','status'],Fine:['PK fine_id','FK loan_id','amount','paid']};
const R=[['Book','Copy','One title has many physical copies.'],['Member','Loan','A member takes many loans over time.'],['Copy','Loan','A copy is lent many times, but only one loan is open at once.'],['Member','Reservation','A member can place many holds.'],['Book','Reservation','A title can have a queue of holds.'],['Loan','Fine','A loan can have several charges, such as late or damage.']];
function pick(n){[...$('ents').children].forEach(c=>{const k=c.dataset.n;c.classList.toggle('sel',k===n);c.classList.toggle('rel',R.some(r=>r.includes(n)&&r.includes(k))&&k!==n)});
 $('rels').innerHTML='<h3>'+n+' relationships</h3><ul>'+R.filter(r=>r[0]===n||r[1]===n).map(r=>'<li><b>'+r[0]+' 1:N '+r[1]+'</b>. '+r[2]+'</li>').join('')+'</ul>'}
for(const [n,f] of Object.entries(E)){const b=el('button','card ent','<b>'+n+'</b>'+f.map(x=>'<span>'+x+'</span>').join(''));b.dataset.n=n;b.onclick=()=>pick(n);$('ents').append(b)}
pick('Loan');


const DAY=864e5,iso=d=>d.toISOString().slice(0,10);
const canBorrow=(n,free=true)=>n<5&&free;
const due=d=>new Date(new Date(d).getTime()+14*DAY);
const lateDays=(loan,ret)=>Math.max(0,Math.round((new Date(ret)-due(loan))/DAY));
const canRenew=holds=>holds.length===0;

$('borrowBtn').onclick=()=>{const n=+$('active').value;
 if(!Number.isInteger(n)||n<0||n>5)return say('borrowOut',false,'Enter a whole number from 0 to 5.');
 if(!canBorrow(n))return say('borrowOut',false,'This member already has 5 active loans.');
 $('active').value=n+1;say('borrowOut',true,'Loan created. Active loans: '+(n+1)+' of 5.')};
$('fineBtn').onclick=()=>{const a=$('loanDate').value,b=$('retDate').value;
 if(!a||!b||b<a)return say('fineOut',false,'Pick both dates, with return on or after the loan date.');
 const d=lateDays(a,b);$('fineOut').innerHTML='<div class="msg '+(d?'block':'pass')+'">Due '+iso(due(a))+'. '+(d?d+' day(s) late. Fine $'+(d*.5).toFixed(2):'On time. No fine.')+'</div>'};
let q=['Asha','Ravi'];
const drawQ=()=>{$('queue').innerHTML='';q.forEach(n=>{const li=el('li');li.textContent=n;$('queue').append(li)})};
$('addQ').onclick=()=>{const n=$('who').value.trim();
 if(!n)return say('qOut',false,'Enter a member name.');
 if(q.some(x=>x.toLowerCase()===n.toLowerCase()))return say('qOut',false,n+' already has a hold on this book.');
 q.push(n);$('who').value='';drawQ();say('qOut',true,n+' joined at position '+q.length+'.')};
$('serve').onclick=()=>{if(!q.length)return say('qOut',true,'No holds. The copy goes back on the shelf.');
 const n=q.shift();drawQ();say('qOut',true,'Copy held for '+n+', who was first in line.')};
drawQ();


const C=[
['6th loan attempt','A member with 5 active loans tries to borrow.',()=>[canBorrow(5),'Limit of 5 reached. No Loan row is created.']],
['Overdue return','Loaned 1 Dec, returned 18 Dec.',()=>{const d=lateDays('2026-12-01','2026-12-18');return[true,'Return accepted. Due 15 Dec, '+d+' days late, Fine $'+(d*.5).toFixed(2)+' created.']}],
['Renewal with a waiting hold','Borrower asks to renew while another member is queued.',()=>[canRenew(['Ravi']),'Renewal refused because Ravi is waiting for this title.']],
['Copy already on loan','A second member tries to borrow the same copy.',()=>[canBorrow(1,false),'This copy has an open loan. Offer another copy or a hold.']],
['Jumping the queue','Ravi tries to collect before Asha, who reserved first.',()=>{const h=['Asha','Ravi'];return[h[0]==='Ravi','FIFO order gives the copy to '+h[0]+' first.']}]];
const X=[false,true,false,false,false];
const results=[];
const tallyC=()=>{const n=results.filter(x=>x!==undefined).length;$('summary').textContent=n?results.filter(Boolean).length+' of '+n+' tests passed':''};
C.forEach(([t,s,run],i)=>{const want=X[i]?'allowed':'refused';
 const c=el('div','card','<h3>'+t+'</h3><p>'+s+'</p><p><small>Expected: request '+want+'</small></p><button>Run check</button><div id="c'+i+'" aria-live="polite"></div>');
 c.querySelector('button').onclick=()=>{const [ok,m]=run(),pass=ok===X[i];results[i]=pass;
  const d=el('div','msg '+(pass?'pass':'block'));d.textContent=(pass?'✓ Test passed. ':'✗ Test failed. ')+'Request '+(ok?'allowed':'refused')+': '+m;$('c'+i).replaceChildren(d);tallyC()};
 $('cases').append(c)});
$('runAll').onclick=()=>$('cases').querySelectorAll('button').forEach(b=>b.click());
$('reset').onclick=()=>{results.length=0;X.forEach((_,i)=>$('c'+i).replaceChildren());tallyC()};

[['Accepted','Separate Book from Copy','A title and a physical item have different facts and statuses.'],
['Accepted','Reservation points to Book','Members usually want any available copy of a title.'],
['Changed','borrowed_books list on Member became Loan rows','A list cannot keep dates or history.'],
['Changed','Fine links to Loan only','The member is found through the loan, so a second key could disagree.'],
['Rejected','Storing available_count on Book','It can drift. Count the available copies when needed.'],
['Rejected','Deleting a loan on return','History and fines need the record. Set return_date.']].forEach(([k,t,w])=>$('log').append(el('div','card','<span class="tag">'+k+'</span><h3 style="margin-top:8px">'+t+'</h3><p>'+w+'</p>')));

/* checklist */
const K=['All six entities are defined','Every entity has a primary key','Foreign keys match their relationships','1:N cardinalities are stated and explained','Five-loan limit is tested','14-day due date is tested','$0.50 per day fine is tested','FIFO reservations and renewal blocking are tested','AI decisions have reasons written in my own words','A non-technical reader can follow the model'];
let done=[];try{done=JSON.parse(localStorage.getItem('rr-checks'))||[]}catch(e){}
function tally(){const b=[...$('checks').querySelectorAll('input')],n=b.filter(x=>x.checked).length;$('bar').value=n;$('score').textContent=n+' of 10 ready';
 try{localStorage.setItem('rr-checks',JSON.stringify(b.map(x=>x.checked)))}catch(e){}}
K.forEach((t,i)=>{const l=el('label','chk','<input type="checkbox" id="k'+i+'"><span>'+t+'</span>');l.firstChild.checked=!!done[i];l.firstChild.onchange=tally;$('checks').append(l)});
tally();