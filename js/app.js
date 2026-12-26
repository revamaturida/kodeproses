/* Kode Proses & Slip Gaji - Thava Garment Studio. Seluruh logika aplikasi ada di file ini. */
(()=>{
const $=s=>document.querySelector(s);
// Logo untuk PDF dan Excel dibaca dari folder assets saat halaman dibuka.
// Bila gagal dibaca (misalnya file dibuka langsung tanpa hosting), dipakai logo cadangan dari js/logo.js.
let LOGO_W=(window.KP_LOGO&&window.KP_LOGO.w)||'',LOGO_AR=(window.KP_LOGO&&window.KP_LOGO.ar)||4.01;
fetch('assets/logo-putih.png').then(r=>r.blob()).then(b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)}))
 .then(u=>{const im=new Image();im.onload=()=>{LOGO_AR=im.naturalWidth/im.naturalHeight;LOGO_W=u};im.src=u}).catch(()=>{});
let SIG=(window.KP_LOGO&&window.KP_LOGO.t)||'',SIG_AR=(window.KP_LOGO&&window.KP_LOGO.tar)||0.656;
fetch('assets/ttd.png').then(r=>r.blob()).then(b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)}))
 .then(u=>{const im=new Image();im.onload=()=>{SIG_AR=im.naturalWidth/im.naturalHeight;SIG=u};im.src=u}).catch(()=>{});
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(n,v)}k.flat().filter(c=>c!=null&&c!==false).forEach(c=>e.append(c instanceof Node?c:document.createTextNode(c)));return e};
const N=v=>{v=parseFloat(String(v).replace(',','.'));return isFinite(v)?v:0};
const F=(v,d=0)=>isFinite(v)?v.toLocaleString('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d}):'–';
const KEY='kode-proses-v1';
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.sheets)return x}catch(e){}return null};
const DL={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
const CO0={n:'THAVA GARMENT STUDIO',a:'Dsn. Bojong Eureun no. B.19 RT.02/RT.06 Cibeusi - Jatinangor'};
let S=load()||{sheets:[],slips:[],co:CO0},cur=location.hash.slice(1),art=null,ready=false,ro=false,dirty=false,busy=false,note='',q='';S.slips=S.slips||[];S.co=S.co||{n:'THAVA GARMENT STUDIO',a:'Dsn. Bojong Eureun no. B.19 RT.02/RT.06 Cibeusi - Jatinangor'};let view=/^#slip/.test(location.hash)?'slip':'kode',sel=(location.hash.match(/^#slip-(\w+)/)||[])[1],sq='',fFrom='',fTo='',fPre='all';
if(!S.sheets.some(s=>s.id===cur))cur=(S.sheets[0]||{}).id;
const sh=()=>S.sheets.find(s=>s.id===cur);
const calc=(s,r)=>{const det=N(r.g)/5+0.15,t8=28800/det;return{harga:s.target?s.target/t8:NaN,det,t8,tj:t8/8}};
let tm,pend=false;
const flush=()=>{clearTimeout(tm);if(!pend)return;pend=false;try{localStorage.setItem(KEY,JSON.stringify(S));dirty=false;note=''}catch(e){note='Browser menolak menyimpan data. Gunakan Cadangkan.'}upd()};
const persist=()=>{pend=true;clearTimeout(tm);tm=setTimeout(flush,300)};
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});

function stats(){const s=sh(),tile=(l,v,sub)=>h('div',{class:'stat'},h('span',{},l),h('b',{title:v},v),sub?h('em',{},sub):null);
 if(view==='slip'){const f=fsl(),n=f.length,tot=sumSlips(f),ds=f.map(x=>x.tgl).filter(Boolean).sort();
  const rg=fFrom||fTo?(fFrom?fmtS(fFrom):'awal')+' – '+(fTo?fmtS(fTo):'sekarang'):rangeTxt(ds[0],ds[ds.length-1]);
  return h('div',{class:'stats',id:'stats'},tile('Jumlah slip',String(n),'karyawan'),tile('Total gaji',R(tot),'slip yang tampil'),tile('Rentang tanggal',rg||'-',ds.length?new Set(ds).size+' tanggal gajian':''))}
 return h('div',{class:'stats',id:'stats'},tile('Jumlah sheet',String(S.sheets.length),'kode dan daftar'),tile('Total proses',String(S.sheets.reduce((a,x)=>a+x.rows.length,0)),'di semua sheet'),tile('Sheet aktif',s?s.name:'-',s?s.rows.length+' proses':''),tile('Target per hari',s&&s.type==='proses'?R(N(s.target)):'-',s&&s.type==='proses'?'dasar hitung harga':'sheet daftar'))}
function upd(){const st=$('#st');if(!st)return;
 st.className=dirty?'d':'';
  st.textContent=note||(dirty?'Menyimpan…':'Tersimpan otomatis di browser ini');
 document.querySelectorAll('.tab[data-id] i').forEach(i=>{const s=S.sheets.find(x=>x.id===i.parentNode.dataset.id);if(s)i.textContent=s.rows.length});
 const sx=$('#stats');if(sx)sx.replaceWith(stats());const s=sh(),sub=$('#sub');if(view==='slip'){if(sub)sub.textContent=S.slips.length+' slip gaji'}else if(s&&sub){const d=dupCount(s);sub.textContent=s.rows.length+(s.type==='proses'?' proses':' baris')+' di sheet ini'+(d?', '+d+' kode ganda':'')}}
const touch=()=>{dirty=true;note='';upd();persist()};
const dupCount=s=>{const m={};s.rows.forEach(r=>{const k=r.k.trim().toLowerCase();if(k)m[k]=(m[k]||0)+1});return Object.values(m).filter(c=>c>1).length};

function render(){const s=sh(),app=$('#app');app.replaceChildren();
 app.append(h('header',{},h('div',{},h('small',{class:'eyebrow'},S.co.n||'Garment studio'),h('h1',{},view==='slip'?'Slip gaji':'Kode proses'),h('p',{id:'sub'})),
  h('div',{class:'act'},h('span',{id:'st'}),view==='slip'?null:h('button',{onclick:exp},'Unduh Excel'),h('button',{onclick:backup},'Cadangkan'),h('button',{onclick:restore},'Pulihkan'),h('button',{id:'inst',class:'pri',style:deferredPrompt?'':'display:none',onclick:installApp},'Pasang aplikasi'),h('button',{onclick:logout},'Keluar'))));
 app.append(h('div',{class:'views'},h('button',{class:'vw'+(view==='kode'?' on':''),onclick:()=>{view='kode';location.hash=cur||'';render()}},'Kode proses'),h('button',{class:'vw'+(view==='slip'?' on':''),onclick:()=>{view='slip';location.hash='slip'+(sel?'-'+sel:'');render()}},'Slip gaji')));app.append(stats());if(view==='slip'){slipView(app);upd();return}
 app.append(h('nav',{class:'tabs'},S.sheets.map(x=>h('button',{class:'tab'+(x.id===cur?' on':''),'data-id':x.id,onclick:()=>{cur=x.id;q='';location.hash=x.id;render()}},x.name,h('i',{},x.rows.length))),h('button',{class:'tab add',onclick:newSheet},'+ Sheet')),h('div',{class:'ruler','aria-hidden':'true'}));
 if(!s){app.append(h('div',{class:'panel'},h('p',{class:'empty'},'Belum ada sheet. Klik “+ Sheet” untuk membuat yang pertama.')));upd();return}
 const P=s.type==='proses',ph=P?['Kode','Nama proses','Pembulatan harga baru','Pembulatan harga','Original detik']:['Kode','Keterangan proses','Harga'];
 const go=()=>addRow(s,ins),ky=e=>{if(e.key==='Enter')go()};
 const ins=ph.map((p,i)=>h('input',{placeholder:p,'aria-label':p,inputmode:i>1?'decimal':null,onkeydown:ky}));
 const cols=P?['Kode','Nama proses','Harga','Pembulatan harga baru','Pembulatan harga','Original detik','Jumlah detik','Target 8 jam','Target per jam','']:['Kode','Keterangan proses','Harga',''];
 const tb=h('tbody'),tf=P?null:h('tfoot',{},h('tr',{},h('td',{colspan:2,style:'text-align:left'},'Total'),h('td',{id:'tot'}),h('td')));
 tb.addEventListener('input',e=>{const t=e.target,tr=t.closest('tr'),r=s.rows[+tr.dataset.i];r[t.dataset.f]=t.value;touch();if(P)fill(tr,s,r);else total(s);if(t.dataset.f==='k')dups(s,tb);filter(s,tb)});
 tb.addEventListener('click',e=>{const b=e.target.closest('.x');if(!b)return;s.rows.splice(+b.closest('tr').dataset.i,1);touch();rows(s,tb)});
 app.append(h('div',{class:'panel'},
  h('div',{class:'bar'},h('input',{type:'search',placeholder:'Cari kode atau nama proses','aria-label':'Cari',value:q,oninput:e=>{q=e.target.value.toLowerCase();filter(s,tb)}}),
   P?h('label',{class:'tg'},'Target per hari (Rp)',h('input',{type:'number',inputmode:'numeric',value:s.target,oninput:e=>{s.target=N(e.target.value);touch();tb.querySelectorAll('tr').forEach(tr=>fill(tr,s,s.rows[+tr.dataset.i]))}})):null,
   h('span',{class:'sp'}),h('button',{onclick:renameSheet},'Ubah nama'),h('button',{class:'warn',onclick:delSheet},'Hapus sheet')),
  h('div',{class:'add'},ins,h('button',{class:'pri',onclick:go},'Tambah')),
  h('div',{class:'wrap'},h('table',{},h('thead',{},h('tr',{},cols.map((c,i)=>h('th',{class:(P?i>1&&i<9:i==2)?'r':''},c)))),tb,tf))));
 rows(s,tb);upd()}

function rows(s,tb,flash){tb.replaceChildren();const P=s.type==='proses';
 s.rows.forEach((r,i)=>{const cell=(f,n)=>h('td',{class:n?'n':''},h('input',{'data-f':f,value:r[f]??'','aria-label':f,inputmode:n?'decimal':null}));
  const tr=h('tr',{'data-i':i},cell('k'),cell('n'),...(P?[h('td',{class:'c'}),cell('e',1),cell('f',1),cell('g',1),h('td',{class:'c'}),h('td',{class:'c'}),h('td',{class:'c'})]:[cell('h',1)]),h('td',{},h('button',{class:'x',title:'Hapus baris','aria-label':'Hapus baris'},'×')));
  if(P)fill(tr,s,r);tb.append(tr)});
 if(!P)total(s);dups(s,tb);filter(s,tb);upd();
 if(flash){const l=tb.lastElementChild;if(l){l.classList.add('fl');l.scrollIntoView({block:'nearest'})}}}
function fill(tr,s,r){const c=calc(s,r),t=tr.querySelectorAll('td.c');t[0].textContent=F(c.harga,0);t[1].textContent=F(c.det,2);t[2].textContent=F(c.t8,1);t[3].textContent=F(c.tj,1)}
function total(s){const t=$('#tot');if(t)t.textContent='Rp '+F(s.rows.reduce((a,r)=>a+N(r.h),0))}
function dups(s,tb){const m={};s.rows.forEach(r=>{const k=r.k.trim().toLowerCase();if(k)m[k]=(m[k]||0)+1});
 tb.querySelectorAll('tr').forEach(tr=>{const k=s.rows[+tr.dataset.i].k.trim().toLowerCase(),d=k&&m[k]>1;tr.classList.toggle('dup',!!d);tr.title=d?'Kode ini muncul lebih dari sekali di sheet ini':''});upd()}
function filter(s,tb){tb.querySelectorAll('tr').forEach(tr=>{const r=s.rows[+tr.dataset.i];tr.hidden=!!q&&!(r.k+' '+r.n).toLowerCase().includes(q)})}
function addRow(s,ins){const v=ins.map(i=>i.value.trim());if(!v[0]&&!v[1]){ins[0].focus();return}
 const r=s.type==='proses'?{k:v[0],n:v[1],e:v[2],f:v[3]||v[2],g:v[4]}:{k:v[0],n:v[1],h:v[2]};
 s.rows.push(r);q='';$('.bar input[type=search]').value='';touch();rows(s,$('tbody'),true);ins.forEach(i=>i.value='');ins[0].focus()}

function ask(title,fields,ok,msg){return new Promise(res=>{const d=h('dialog');
 d.append(h('h2',{},title),msg?h('p',{},msg):null,...fields.map(f=>h('label',{},f.l,f.opts?h('select',{name:f.n},f.opts.map(o=>h('option',{value:o[0]},o[1]))):h('input',{name:f.n,type:f.t||'text',value:f.v??''}))),
  h('div',{class:'row'},h('button',{onclick:()=>d.close()},'Batal'),h('button',{class:'pri',onclick:()=>{const o={};d.querySelectorAll('[name]').forEach(x=>o[x.name]=x.value);d.dataset.ok=1;d.close();res(o)}},ok)));
 d.addEventListener('close',()=>{if(!d.dataset.ok)res(null);d.remove()});document.body.append(d);d.showModal()})}
function newSheet(){
 const pr=S.sheets.find(x=>x.type==='proses');let type='proses';
 const d=h('dialog',{class:'nsd'}),err=h('p',{class:'lerr2',role:'alert'});
 const nm=h('input',{placeholder:'Contoh: ROK, SERAGAM, KAOS','aria-label':'Nama sheet'});
 const tg=h('input',{type:'number',inputmode:'numeric',value:pr?pr.target:0,'aria-label':'Target per hari'}),tgl=h('label',{},'Target per hari (Rp)',tg);
 const opt=(k,title,sub,cols)=>{const b=h('button',{type:'button',class:'tp',role:'radio',onclick:()=>{type=k;paint()}},h('b',{},title),h('small',{},sub),h('span',{class:'cols'},cols.map(x=>h('i',{},x))));b.dataset.k=k;return b};
 const A=opt('proses','Proses lengkap','Seperti sheet KODE PROSES. Harga dihitung otomatis dari target per hari dan original detik.',['Kode','Nama proses','Harga','Pembulatan harga baru','Pembulatan harga','Original detik','Jumlah detik','Target 8 jam','Target per jam']);
 const B=opt('daftar','Daftar sederhana','Seperti sheet FINISHING. Harga diisi sendiri dan ada total di bagian bawah.',['Kode','Keterangan proses','Harga']);
 const paint=()=>{[A,B].forEach(b=>b.setAttribute('aria-checked',String(b.dataset.k===type)));tgl.style.display=type==='proses'?'':'none'};
 const go=()=>{const name=nm.value.trim();if(!name){err.textContent='Nama sheet harus diisi.';nm.focus();return}
  const s={id:'s'+Date.now().toString(36),name,type,rows:[]};if(type==='proses')s.target=N(tg.value);
  S.sheets.push(s);cur=s.id;location.hash=s.id;d.close();touch();render()};
 nm.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
 d.append(h('h2',{},'Sheet baru'),h('label',{},'Nama sheet',nm),h('p',{class:'tplab'},'Pilih tampilan sheet'),h('div',{class:'tps',role:'radiogroup','aria-label':'Tampilan sheet'},A,B),tgl,err,
  h('div',{class:'row'},h('button',{type:'button',onclick:()=>d.close()},'Batal'),h('button',{type:'button',class:'pri',onclick:go},'Buat sheet')));
 d.addEventListener('close',()=>d.remove());document.body.append(d);paint();d.showModal();nm.focus()}

async function renameSheet(){const s=sh(),o=await ask('Ubah nama sheet',[{n:'name',l:'Nama sheet',v:s.name}],'Simpan nama');if(!o||!o.name.trim())return;s.name=o.name.trim();touch();render()}
async function delSheet(){const s=sh(),o=await ask('Hapus sheet “'+s.name+'”?',[],'Hapus sheet',s.rows.length+' baris di sheet ini akan ikut terhapus.');if(!o)return;
 S.sheets=S.sheets.filter(x=>x!==s);cur=(S.sheets[0]||{}).id;location.hash=cur||'';touch();render()}

async function exp(){const dl=DL;if(!dl||!window.XLSX){note='Unduh tidak tersedia di tampilan ini';upd();return}
 const wb=XLSX.utils.book_new(),used=new Set();
 S.sheets.forEach(s=>{let a,w;
  if(s.type==='proses'){a=[['Kode','Nama proses','Harga','Pembulatan harga baru','Pembulatan harga','Original detik','Jumlah detik','Target 8 jam','Target per jam',null,'Target per hari']];
   s.rows.forEach((r,i)=>{const n=i+2,c=calc(s,r),x=(f,v)=>({t:'n',f,v:isFinite(v)?v:0});
    a.push([r.k,r.n,Object.assign(x('$K$2/H'+n,c.harga),{z:'#,##0'}),N(r.e),N(r.f),N(r.g),x('F'+n+'/5+0.15',c.det),x('28800/G'+n,c.t8),x('H'+n+'/8',c.tj)]);});
   if(!a[1])a.push([]);a[1][10]=N(s.target);w=[12,44,10,14,14,12,12,12,12,3,16]}
  else{const t=s.rows.reduce((z,r)=>z+N(r.h),0);a=[['Kode','Keterangan proses','Harga'],...s.rows.map(r=>[r.k,r.n,N(r.h)]),['Total','',{t:'n',f:'SUM(C2:C'+(s.rows.length+1)+')',v:t}]];w=[12,44,12]}
  const ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=w.map(x=>({wch:x}));
  let nm=s.name.replace(/[\\\/?*\[\]:]/g,'-').slice(0,31),k=2;while(used.has(nm.toLowerCase()))nm=nm.slice(0,28)+' '+k++;used.add(nm.toLowerCase());
  XLSX.utils.book_append_sheet(wb,ws,nm)});
 const data=XLSX.write(wb,{type:'array',bookType:'xlsx'});
 try{await dl.save({filename:'KODE_PROSES.xlsx',data})}catch(e){}}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=v=>(v<0?'-':'')+'Rp'+Math.abs(v).toLocaleString('id-ID',{maximumFractionDigits:2});
const norm=s=>String(s||'').trim().toLowerCase();
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayISO=()=>iso(new Date());
const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const fmtD=(s,o)=>{const d=pd(s);return d?d.toLocaleDateString('id-ID',o||{day:'numeric',month:'long',year:'numeric'}):''};
const fmtS=s=>fmtD(s,{day:'numeric',month:'short',year:'numeric'});
const fmtW=s=>fmtD(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const xd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):'-'};
const rangeTxt=(a,b)=>!a?'-':a===b?fmtS(a):(a.slice(0,4)===b.slice(0,4)?fmtD(a,{day:'numeric',month:'short'}):fmtS(a))+' – '+fmtS(b);
const addDays=(s,n)=>{const d=pd(s);if(!d)return '';d.setDate(d.getDate()+n);return iso(d)};
const perTxt=sl=>{const a=sl.pm||'',b=sl.ps||'';if(a&&b)return a<=b?rangeTxt(a,b):rangeTxt(b,a);if(a||b)return fmtS(a||b);return sl.periode||''};
const perLen=sl=>{const a=pd(sl.pm),b=pd(sl.ps);return a&&b?Math.round((b-a)/864e5)+1:0};
const blank=()=>({k:'',q:'',sh:'',p:''});
const inRange=x=>{const t=x.tgl||'';if(fFrom&&(!t||t<fFrom))return false;if(fTo&&(!t||t>fTo))return false;return true};
const fsl=()=>S.slips.filter(x=>inRange(x)&&(!sq||norm(x.nama).includes(sq)));
const byDate=(a,b)=>(b.tgl||'').localeCompare(a.tgl||'')||String(a.nama).localeCompare(String(b.nama));
const rl=()=>fFrom||fTo?(fFrom||'awal')+'_sd_'+(fTo||'akhir'):'SEMUA';
const sumSlips=l=>l.reduce((a,x)=>a+slipTot(x),0);
function setPre(p){fPre=p;const t=new Date(),T=iso(t);
 if(p==='all'){fFrom='';fTo=''}else if(p==='today'){fFrom=T;fTo=T}
 else if(p==='14'){const a=new Date(t);a.setDate(a.getDate()-13);fFrom=iso(a);fTo=T}
 else if(p==='month'){fFrom=iso(new Date(t.getFullYear(),t.getMonth(),1));fTo=iso(new Date(t.getFullYear(),t.getMonth()+1,0))}
 render()}
function fixSlips(){let bf=false;S.slips.forEach(x=>{if(!x.tgl){const n=parseInt(String(x.id).slice(1),36);if(n>1.6e12&&n<4e12){x.tgl=iso(new Date(n));bf=true}}});return bf}
const ownerN=()=>S.co.o||'Thania Destyrapuri, S.M.',ownerJ=()=>S.co.j||'Owner';
const isH=sl=>sl.jenis==='harian';
const cAmt=c=>(c.neg?-1:1)*N(c.r)*N(c.q);
const defCp=()=>[{n:'Gaji Pokok',r:'',q:'',u:'hari'},{n:'Lembur',r:'',q:'',u:'Jam'},{n:'Uang Makan',r:'10000',q:'',u:'hari',mk:true}];
const exOf=sl=>(sl.ex||[]).reduce((a,e)=>a+cAmt(e),0);
const subOf=sl=>isH(sl)?(sl.cp||[]).filter(c=>!c.mk).reduce((a,c)=>a+cAmt(c),0):sl.lines.reduce((a,l)=>a+lineOf(sl,l).amt,0)+exOf(sl);
const mkOf=sl=>isH(sl)?(sl.cp||[]).filter(c=>c.mk).reduce((a,c)=>a+cAmt(c),0):N(sl.mq)*N(sl.mh);
const mlab=sl=>(sl.ml==null||!String(sl.ml).trim())?'Uang makan':String(sl.ml).trim();
const findIn=(sid,k)=>{const s=S.sheets.find(x=>x.id===sid);if(!s)return null;const r=s.rows.find(r=>norm(r.k)===norm(k));return r?{s,r}:null};
const look=(sl,l)=>{if(!norm(l.k))return null;if(l.sh)return findIn(l.sh,l.k);return findIn(sl.src,l.k)||S.sheets.map(s=>findIn(s.id,l.k)).find(Boolean)||null};
const lineOf=(sl,l)=>{const m=look(sl,l),p=l.p!==''&&l.p!=null?N(l.p):(m?N(m.s.type==='proses'?m.r.e:m.r.h):0);return{m,p,amt:N(l.q)*p}};
const slipTot=sl=>subOf(sl)+mkOf(sl);
function newSlip(j){const last=S.slips[S.slips.length-1],p=S.sheets.find(x=>x.type==='proses'),hz=j==='harian';
 const s={id:'g'+Date.now().toString(36),nama:'',bagian:'',periode:'',pm:(last&&last.pm)||addDays(todayISO(),-13),ps:(last&&last.ps)||todayISO(),status:hz?'Harian':'Borongan',jenis:hz?'harian':'borongan',src:last?last.src:(p?p.id:''),lines:[],mq:hz?'0':'1',mh:'10000',hp:'',tgl:todayISO()};if(hz)s.cp=defCp();
 S.slips.push(s);sel=s.id;if(!inRange(s)){fPre='all';fFrom='';fTo=''}sq='';location.hash='slip-'+s.id;touch();render();const n=$('.paper .nm');if(n)n.focus()}

function slipView(app){
 const fl0=fsl().sort(byDate);let sl=S.slips.find(x=>x.id===sel);if(!sl||(fl0.length&&!fl0.includes(sl)))sl=fl0[0]||sl||S.slips[0];sel=sl?sl.id:undefined;if(sl&&isH(sl)&&!sl.cp)sl.cp=defCp();
 const list=h('div',{class:'sl-list'}),paper=h('div'),dl=h('datalist',{id:'codes'});
 const paintList=()=>{const f=fsl().sort(byDate),kids=[];let last;
  f.forEach(x=>{const k=x.tgl||'';
   if(k!==last){last=k;kids.push(h('div',{class:'gh'},h('span',{},k?fmtW(k):'Tanpa tanggal'),h('b',{},R(sumSlips(f.filter(y=>(y.tgl||'')===k))))))}
   kids.push(h('button',{class:'sl-it'+(x===sl?' on':''),onclick:()=>{sel=x.id;location.hash='slip-'+x.id;render()}},h('i',{class:'av'},(x.nama||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()),h('span',{class:'nm2'},h('b',{},x.nama||'Tanpa nama'),h('small',{},[x.bagian,perTxt(x)].filter(Boolean).join(', '))),h('em',{},R(slipTot(x)))))});
  list.replaceChildren(...kids);
  $('#sum').textContent=f.length+' slip, total '+R(sumSlips(f))};
 const chip=(k,l)=>h('button',{class:'chip'+(fPre===k?' on':''),onclick:()=>setPre(k)},l);
 app.append(h('div',{class:'slips'},
  h('aside',{class:'panel side'},h('div',{class:'bar'},h('button',{class:'pri',onclick:()=>newSlip('borongan')},'+ Slip baru'),h('button',{title:'Slip gaji harian: gaji pokok, lembur, uang makan',onclick:()=>newSlip('harian')},'+ Slip harian'),h('button',{title:'Impor slip gaji harian dari file Excel (format SALARY HARIAN)',onclick:importHarian},'Impor'),h('span',{class:'sp'}),
    h('button',{title:'Unduh PDF semua slip yang tampil',onclick:()=>dlPdf(fsl().sort(byDate),rl())},'PDF'),h('button',{title:'Unduh Excel semua slip yang tampil',onclick:()=>dlXlsx(fsl().sort(byDate),rl())},'Excel'),h('button',{title:'Unduh rekap total gaji per tanggal',onclick:()=>dlRekap(fsl(),rl())},'Rekap')),
   h('div',{class:'flt'},h('div',{class:'chips'},chip('all','Semua'),chip('today','Hari ini'),chip('14','14 hari'),chip('month','Bulan ini')),
    h('div',{class:'rng'},h('label',{},'Dari tanggal',h('input',{type:'date',value:fFrom,onchange:e=>{fFrom=e.target.value;fPre='';render()}})),h('label',{},'Sampai tanggal',h('input',{type:'date',value:fTo,onchange:e=>{fTo=e.target.value;fPre='';render()}}))),
    h('small',{},'Tombol PDF, Excel, dan Rekap memakai slip yang tampil di daftar.')),
   h('div',{class:'bar'},h('input',{type:'search',placeholder:'Cari nama karyawan','aria-label':'Cari karyawan',value:sq,oninput:e=>{sq=norm(e.target.value);paintList()}})),h('p',{class:'sum',id:'sum'}),list),
  h('div',{},paper,dl)));
 if(!sl){paper.append(h('div',{class:'panel',style:'border-top:1px solid var(--line);border-radius:8px'},h('p',{class:'empty'},'Belum ada slip. Klik “+ Slip baru” untuk membuat slip gaji karyawan.')));paintList();return}
 const lab=(t,el)=>h('label',{class:'mt'},h('span',{},t),el);
 const bind=(o,f,cls,ph)=>h('input',{class:cls||'',value:o[f]==null?'':o[f],placeholder:ph||null,'aria-label':ph||f,oninput:e=>{o[f]=e.target.value;touch();paintAll()}});
 const tb=h('tbody'),gt=h('td',{class:'r'}),mj=h('td',{class:'n'}),mkIn={},sb=h('td',{class:'am'}),per=h('span'),oldNote=h('small',{class:'pnote'});
 const fillDl=l=>{const c=look(sl,l),s=S.sheets.find(x=>x.id===(l.sh||(c?c.s.id:sl.src)));dl.replaceChildren(...(s?s.rows:[]).map(r=>h('option',{value:r.k},r.n)))};
 const paintRow=tr=>{if(!tr._l)return;const l=tr._l,c=lineOf(sl,l),has=norm(l.k),ov=l.p!==''&&l.p!=null;
  tr.querySelector('select').value=l.sh||(c.m?c.m.s.id:sl.src);
  tr.querySelector('.kt').textContent=c.m?c.m.r.n:(has&&!ov?'Kode tidak ditemukan':'');
  const pr=tr.querySelector('.hp');pr.classList.toggle('ov',ov);if(document.activeElement!==pr)pr.value=ov?l.p:(c.p?String(c.p):'');
  tr.classList.toggle('bad',!!has&&!c.m&&!ov);tr.querySelector('.am').textContent=has||N(l.q)?R(c.amt):''};
 let paintH=()=>{},paintEx=()=>{};
 const paintAll=()=>{[...tb.children].forEach(paintRow);['mq','mh'].forEach(f=>{const i=mkIn[f];if(i&&document.activeElement!==i)i.value=sl[f]==null?'':sl[f]});if(document.activeElement!==mji)mji.value=R(N(sl.mq)*N(sl.mh));gt.textContent=R(slipTot(sl));sb.textContent=R(sl.lines.reduce((a,l)=>a+lineOf(sl,l).amt,0));per.textContent=sl.tgl?'Gajian '+fmtS(sl.tgl):perTxt(sl);oldNote.textContent=(sl.pm&&sl.ps&&sl.pm>sl.ps)?'Tanggal mulai setelah tanggal akhir. Periksa kembali.':(!sl.pm&&!sl.ps&&sl.periode?'Periode lama: '+sl.periode+' (isi tanggal untuk menggantinya)':'');paintH();paintEx();paintList()};
 let redraw;
 const addLine=()=>{qk.focus()};
 const mkRow=l=>{const tr=h('tr'),sel_=h('select',{'aria-label':'Sheet',onchange:e=>{l.sh=e.target.value;touch();paintAll()}},S.sheets.map(s=>h('option',{value:s.id},s.name)));
  tr._l=l;tr.append(h('td',{},sel_),
   h('td',{},h('input',{class:'kd',value:l.k,'aria-label':'Kode proses',list:'codes',placeholder:'Kode',onfocus:()=>fillDl(l),oninput:e=>{l.k=e.target.value;touch();paintAll()}})),
   h('td',{class:'kt'}),
   h('td',{class:'n'},h('input',{value:l.q,inputmode:'decimal','aria-label':'Qty',oninput:e=>{l.q=e.target.value;touch();paintAll()},onkeydown:e=>{if(e.key==='Enter')addLine()}})),
   h('td',{class:'n'},h('input',{class:'hp',inputmode:'decimal','aria-label':'Harga',oninput:e=>{l.p=e.target.value;touch();paintAll()}})),
   h('td',{class:'am'}),
   h('td',{},h('button',{class:'x',title:'Hapus baris','aria-label':'Hapus baris',onclick:()=>{sl.lines.splice(sl.lines.indexOf(l),1);touch();redraw()}},'×')));return tr};
 redraw=()=>{tb.replaceChildren(...sl.lines.map(mkRow),entRow);paintAll()};
 const mk=(f,lb)=>{const i=h('input',{value:sl[f],inputmode:'decimal','aria-label':lb,oninput:e=>{sl[f]=e.target.value;touch();paintAll()}});mkIn[f]=i;return h('td',{class:'n'},i)};
 const mji=h('input',{inputmode:'numeric','aria-label':'Jumlah uang makan',onfocus:e=>{e.target.value=String(Math.round(N(sl.mq)*N(sl.mh)))},onblur:()=>paintAll(),oninput:e=>{const v=N(String(e.target.value).replace(/[^\d,]/g,''));if(!N(sl.mq))sl.mq='1';sl.mh=String(v/N(sl.mq));touch();paintAll()}});mj.append(mji);
 const qLook=code=>norm(code)?(findIn(sl.src,code)||S.sheets.map(s=>findIn(s.id,code)).find(Boolean)||null):null;
 const fillQa=()=>{const s=S.sheets.find(x=>x.id===sl.src);dl.replaceChildren(...(s?s.rows:[]).map(r=>h('option',{value:r.k},r.n)))};
 const hintE='Ketik kode, Enter, isi qty, Enter',eDesc=h('td',{class:'kt ed'}),ePrice=h('td',{class:'am ep'}),eAmt=h('td',{class:'am'});
 const kv=()=>{const r=entRow.getBoundingClientRect(),m=160;if(r.bottom>innerHeight-m)scrollBy(0,r.bottom-(innerHeight-m));else if(r.top<90)scrollBy(0,r.top-90)};
 const eMsg=(cls,t)=>{eDesc.className='kt ed '+cls;eDesc.textContent=t};
 const ePaint=()=>{const code=qk.value.trim();ePrice.textContent='';eAmt.textContent='';
  if(!code){eMsg('',hintE);return}const m=qLook(code);
  if(!m){eMsg('bad','Kode “'+code+'” belum ditemukan');return}
  const c=lineOf(sl,{k:m.r.k,q:qq.value,sh:m.s.id,p:''});
  eMsg('go',m.r.n+(m.s.id!==sl.src?'  ('+m.s.name+')':''));ePrice.textContent=c.p.toLocaleString('id-ID',{maximumFractionDigits:2});if(N(qq.value)>0)eAmt.textContent=R(c.amt)};
 const eAdd=()=>{const code=qk.value.trim();if(!code){qk.focus();return}const m=qLook(code);
  if(!m){eMsg('bad','Kode “'+code+'” tidak ditemukan di sheet mana pun');qk.select();return}
  if(!(N(qq.value)>0)){eMsg('bad','Isi qty lebih dari 0');qq.focus();return}
  const dup=sl.lines.some(l=>norm(l.k)===norm(m.r.k)&&(l.sh||sl.src)===m.s.id),l={k:m.r.k,q:qq.value.trim(),sh:m.s.id,p:''},c=lineOf(sl,l);
  sl.lines.push(l);touch();redraw();
  qk.value='';qq.value='';ePrice.textContent='';eAmt.textContent='';eMsg('ok','✓ '+m.r.k+' ditambahkan, '+R(c.amt)+(dup?' (kode ini sudah ada di slip)':''));
  const nr=tb.children[tb.children.length-2];if(nr)nr.classList.add('fl');qk.focus();kv()};
 const qaSel=h('select',{'aria-label':'Sheet untuk proses baru',onchange:e=>{sl.src=e.target.value;touch();fillQa();ePaint()}},S.sheets.map(s=>h('option',{value:s.id},s.name)));qaSel.value=sl.src;
 const qk=h('input',{class:'kd qk',placeholder:'+ Kode','aria-label':'Kode proses baru',list:'codes',autocomplete:'off',spellcheck:'false',onfocus:fillQa,oninput:ePaint,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();if(qLook(qk.value))qq.focus();else eAdd()}}});
 const qq=h('input',{class:'qq',placeholder:'Qty',inputmode:'decimal','aria-label':'Qty proses baru',oninput:ePaint,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();eAdd()}}});
 const entRow=h('tr',{class:'ent'},h('td',{},qaSel),h('td',{},qk),eDesc,h('td',{class:'n'},qq),ePrice,eAmt,h('td',{},h('button',{class:'ok2',type:'button',title:'Tambah proses (Enter)','aria-label':'Tambah proses',onclick:eAdd},'+')));
 eMsg('',hintE);
 const jsel=h('select',{'aria-label':'Jenis gaji',onchange:e=>setJenis(e.target.value)},h('option',{value:'borongan'},'Borongan (per proses)'),h('option',{value:'harian'},'Harian (pokok, lembur, makan)'));jsel.value=isH(sl)?'harian':'borongan';
 const setJenis=j=>{sl.jenis=j;if(j==='harian'&&!sl.cp)sl.cp=defCp();const st=String(sl.status||'').trim();
  if(j==='harian'&&/^borongan$/i.test(st))sl.status='Harian';if(j==='borongan'&&/^harian$/i.test(st))sl.status='Borongan';touch();render()};
 const trSb=h('tr',{class:'sb'},h('td',{colspan:5,class:'lb'},'Subtotal proses'),sb,h('td'));
 const trMk=h('tr',{},h('td',{colspan:3,class:'lb'},h('input',{class:'ml',value:sl.ml==null?'Uang makan':sl.ml,'aria-label':'Nama biaya',oninput:e=>{sl.ml=e.target.value;touch()}})),mk('mq','Qty uang makan'),mk('mh','Harga uang makan'),mj,h('td'));
 const trTot=h('tr',{class:'tt'},h('td',{colspan:5,class:'lb'},'Total diterima'),gt,h('td'));
 const tfB=h('tfoot',{});let exRedraw;
 paintEx=()=>{[...tfB.children].forEach(tr=>{if(tr._e){const a=cAmt(tr._e);tr._am.textContent=N(tr._e.r)?R(a):''}})};
 const addEx=neg=>{if(!sl.ex)sl.ex=[];sl.ex.push({n:neg?'Kasbon':'',r:'',q:'1',neg});touch();exRedraw();const t=tfB.querySelectorAll('tr.ex'),l=t[t.length-1],f=l&&l.querySelector(neg?'input[aria-label="Nominal"]':'input.exn');if(f)f.focus()};
 const exAdd=h('tr',{class:'addx'},h('td',{colspan:7},h('button',{type:'button',onclick:()=>addEx(false)},'+ Tambah baris'),h('button',{type:'button',class:'warn',onclick:()=>addEx(true)},'+ Potongan (kasbon)'),h('span',{class:'hh'},'Contoh: Bonus, Kasbon, Potongan lain.')));
 const mkEx=e=>{const tr=h('tr',{class:'ex'+(e.neg?' neg':'')}),am=h('td',{class:'am'});tr._e=e;tr._am=am;
  const inp=(f,cls,aria,ph)=>h('input',{class:cls||'',value:e[f]==null?'':e[f],inputmode:(f==='r'||f==='q')?'decimal':null,'aria-label':aria,placeholder:ph||null,oninput:ev=>{e[f]=ev.target.value;touch();paintAll()}});
  tr.append(h('td',{colspan:3,class:'lb'},inp('n','ml exn','Keterangan','Keterangan (mis. Kasbon)')),h('td',{class:'n'},inp('q','','Qty')),h('td',{class:'n'},inp('r','','Nominal','Nominal')),am,
   h('td',{},h('button',{class:'x',title:'Hapus baris','aria-label':'Hapus baris',onclick:()=>{sl.ex.splice(sl.ex.indexOf(e),1);touch();exRedraw()}},'×')));return tr};
 exRedraw=()=>{tfB.replaceChildren(trSb,trMk,...(sl.ex||[]).map(mkEx),exAdd,trTot);paintAll()};
 const pBody=h('div',{class:'wrap'},h('table',{},h('thead',{},h('tr',{},['Sheet','Kode','Keterangan proses','Qty','Harga','Jumlah',''].map((c,i)=>h('th',{class:i>2&&i<6?'r':''},c)))),tb,
   tfB));
 const hRows=h('tbody'),hTot=h('td',{class:'r'});let hRedraw;
 const addC=neg=>{if(!sl.cp)sl.cp=[];sl.cp.push({n:neg?'Kasbon':'',r:'',q:'1',u:'',neg});touch();hRedraw();const t=hRows.children[hRows.children.length-2];const f=t&&t.querySelector(neg?'input[aria-label="Tarif"]':'input.hn');if(f)f.focus()};
 const hAddBtn=h('button',{type:'button',onclick:()=>addC(false)},'+ Tambah baris'),hAddNeg=h('button',{type:'button',class:'warn',onclick:()=>addC(true)},'+ Potongan (kasbon)');
 const hAddRow=h('tr',{class:'ent'},h('td',{colspan:7},hAddBtn,hAddNeg,h('span',{class:'hh'},'Contoh: Bonus, Kasbon, Potongan lain.')));
 const mkH=cc=>{const tr=h('tr',{class:cc.neg?'neg':''}),am=h('td',{class:'am'});tr._c=cc;tr._am=am;
  const inp=(f,cls,aria,ph)=>h('input',{class:cls||'',value:cc[f]==null?'':cc[f],inputmode:(f==='r'||f==='q')?'decimal':null,'aria-label':aria,placeholder:ph||null,oninput:e=>{cc[f]=e.target.value;touch();paintAll()}});
  const q=inp('q','hq','Qty');q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const nx=tr.nextElementSibling,t=nx&&nx.querySelector('.hq');if(t)t.focus();else hAddBtn.focus()}});
  tr.append(h('td',{},inp('n','hn','Keterangan','Keterangan')),h('td',{class:'n'},inp('r','','Tarif','Tarif')),h('td',{class:'xx'},'×'),h('td',{class:'n'},q),h('td',{},inp('u','hu','Satuan','satuan')),am,
   h('td',{},h('button',{class:'x',title:'Hapus baris','aria-label':'Hapus baris',onclick:()=>{sl.cp.splice(sl.cp.indexOf(cc),1);touch();hRedraw()}},'×')));return tr};
 hRedraw=()=>{hRows.replaceChildren(...(sl.cp||[]).map(mkH),hAddRow);paintAll()};
 paintH=()=>{[...hRows.children].forEach(tr=>{if(tr._c){const a=cAmt(tr._c);tr._am.textContent=N(tr._c.r)?R(a):''}});hTot.textContent=R(slipTot(sl))};
 const hBody=h('div',{class:'wrap'},h('table',{class:'hz'},h('thead',{},h('tr',{},['Keterangan','Tarif (Rp)','','Qty','Satuan','Jumlah',''].map((x,i)=>h('th',{class:i===1||i===3||i===5?'r':''},x)))),hRows,
  h('tfoot',{},h('tr',{class:'tt'},h('td',{colspan:5,class:'lb'},'Jumlah yang dibayar'),hTot,h('td')))));
 paper.append(h('div',{class:'paper'},
  h('div',{class:'pb'},bind(S.co,'n','co','Nama usaha'),bind(S.co,'a','ad','Alamat'),h('div',{class:'pt'},h('b',{},'SLIP GAJI KARYAWAN'),per)),
  h('div',{class:'meta'},lab('Nama',bind(sl,'nama','nm','Nama karyawan')),lab('Tanggal gajian',h('input',{type:'date',class:'tgl',value:sl.tgl||'','aria-label':'Tanggal gajian',oninput:e=>{sl.tgl=e.target.value;touch();paintAll()},onchange:()=>render()})),lab('Bagian',bind(sl,'bagian')),lab('Jenis gaji',jsel),lab('Status',bind(sl,'status')),h('div',{class:'mt wide'},h('span',{},'Periode kerja'),h('div',{class:'pair'},h('input',{type:'date',value:sl.pm||'','aria-label':'Periode kerja dari tanggal',oninput:e=>{sl.pm=e.target.value;touch();paintAll()}}),h('em',{},'s/d'),h('input',{type:'date',value:sl.ps||'','aria-label':'Periode kerja sampai tanggal',oninput:e=>{sl.ps=e.target.value;touch();paintAll()}})),oldNote)),
  (isH(sl)?hBody:pBody)),
  h('div',{class:'share'},h('label',{class:'tg'},'No. WhatsApp karyawan',h('input',{type:'tel',inputmode:'tel',placeholder:'0812xxxxxxxx',value:sl.hp||'',oninput:e=>{sl.hp=e.target.value;touch()}})),h('span',{class:'sp'}),
   h('button',{onclick:()=>dlPdf([sl],'')},'Unduh PDF'),h('button',{onclick:()=>dlXlsx([sl],'')},'Unduh Excel'),h('button',{class:'wa',onclick:()=>shareSlip(sl)},'Kirim ke WhatsApp')),
  h('p',{class:'hint',id:'wa'},'Di HP, tombol Kirim ke WhatsApp membuka pilihan kirim PDF langsung ke kontak. Di komputer, PDF diunduh lalu chat WhatsApp karyawan dibuka dan Anda tinggal melampirkan file.'),
  h('div',{class:'pact'},h('span',{class:'sp'}),
   h('button',{onclick:()=>{const c=JSON.parse(JSON.stringify(sl));c.id='g'+Date.now().toString(36);c.lines.forEach(l=>l.q='');(c.cp||[]).forEach(x=>x.q='');(c.ex||[]).forEach(x=>x.q='');const L2=perLen(c);if(L2){c.pm=addDays(c.pm,L2);c.ps=addDays(c.ps,L2);c.tgl=c.tgl?addDays(c.tgl,L2):todayISO()}else c.tgl=todayISO();fPre='all';fFrom='';fTo='';sq='';S.slips.push(c);sel=c.id;location.hash='slip-'+c.id;touch();render()}},'Duplikat'),
   h('button',{class:'warn',onclick:async()=>{const o=await ask('Hapus slip '+(sl.nama||'ini')+'?',[],'Hapus slip','Slip gaji ini akan dihapus.');if(!o)return;S.slips=S.slips.filter(x=>x!==sl);sel=undefined;location.hash='slip';touch();render()}},'Hapus slip')),
  h('p',{class:'hint'},isH(sl)?'Gaji harian: isi tarif dan jumlah hari atau jam. Jumlah = tarif × qty, dan jumlah yang dibayar = total semua baris (sama seperti file Excel gaji harian). Pakai “+ Potongan (kasbon)” untuk potongan. Atur Tanggal gajian untuk memisahkan slip per gajian.':'Harga diambil dari sheet sesuai kode. Ketik di kolom Harga untuk harga khusus (garis kuning). Tambah proses di baris krem paling bawah tabel: ketik kode, Enter, isi qty, Enter. Uang makan bisa diubah: nama, qty, harga, atau langsung jumlahnya. Untuk kasbon atau bonus, klik “+ Potongan (kasbon)” atau “+ Tambah baris” di bawah uang makan. Atur Tanggal gajian untuk memisahkan slip per gajian.'));
 redraw();hRedraw();exRedraw();paintList()}

const DEN=[30,45,90],COP=[217,119,56],GR=[110,122,132],LN=[222,228,234],BG=[244,245,249],INK=[23,32,51];
const fname=sl=>('Slip_Gaji_'+(sl.nama||'karyawan')+'_'+(sl.tgl||perTxt(sl))).replace(/[^\w-]+/g,'_').replace(/_+$/,'');
function pdfDoc(list){const J=window.jspdf&&window.jspdf.jsPDF;if(!J)return null;
 const W=148,m=new J({unit:'mm'}),today=new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});m.setFontSize(7.5);let d=null;
 const ini=(S.co.n||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'TG';
 list.forEach(sl=>{
  const HZ=isH(sl),exs=HZ?[]:(sl.ex||[]).filter(e=>e.n||N(e.r)),L=HZ?(sl.cp||[]).filter(c=>c.n||N(c.r)||N(c.q)).map(c=>({c,h:7.4})):sl.lines.filter(l=>norm(l.k)||N(l.q)).map(l=>{const c=lineOf(sl,l),t=m.splitTextToSize(c.m?c.m.r.n:'',50);return{l,c,t,h:Math.max(1,t.length)*3.5+3.8}});
  m.setFontSize(7);const ad=m.splitTextToSize(S.co.a||'',128);m.setFontSize(7.5);
  const bh=Math.max(40,26+ad.length*3.3+11),ty=bh+38,yE=ty+8+L.reduce((a,r)=>a+r.h,0),bt=yE+(HZ?9:20+6*exs.length),sg=bt+26,H=Math.max(150,sg+52);
  if(!d){d=new J({unit:'mm',format:[W,H]});d.setLineHeightFactor(1.3)}else d.addPage([W,H]);
  d.setFillColor(...DEN);d.rect(0,0,W,bh,'F');d.setFillColor(...COP);d.rect(0,bh,W,1.4,'F');
  try{if(!LOGO_W)throw 0;d.addImage(LOGO_W,'PNG',10,7,56,56/LOGO_AR)}catch(e){d.setTextColor(255,255,255);d.setFont('helvetica','bold');d.setFontSize(14);d.text(d.splitTextToSize(S.co.n||'',128)[0],10,14)}
  d.setFont('helvetica','normal');d.setFontSize(7);d.setTextColor(201,211,230);d.text(ad,10,26.2);
  d.setLineDashPattern([1.2,1],0);d.setDrawColor(...COP);d.setLineWidth(.3);d.line(10,bh-10,W-10,bh-10);d.setLineDashPattern([],0);
  d.setFont('helvetica','bold');d.setFontSize(8);d.setTextColor(255,255,255);d.text('SLIP GAJI KARYAWAN',10,bh-4);d.text(sl.tgl?'Tanggal '+fmtD(sl.tgl):perTxt(sl).replace(/[–—]/g,'-'),W-10,bh-4,{align:'right'});
  d.setFillColor(...BG);d.roundedRect(10,bh+6,W-20,27,2.5,2.5,'F');
  [['NAMA',sl.nama,14,bh+12.5],['BAGIAN',sl.bagian,82,bh+12.5],['STATUS',sl.status,14,bh+24],['PERIODE',perTxt(sl).replace(/[–—]/g,'-'),82,bh+24]].forEach(([a,b,x,y])=>{
   d.setFont('helvetica','bold');d.setFontSize(6);d.setTextColor(...GR);d.text(a,x,y);
   d.setFont('helvetica','bold');d.setFontSize(9.5);d.setTextColor(...INK);d.text(d.splitTextToSize(String(b||'-'),56)[0],x,y+4.3)});
  d.setFont('helvetica','bold');d.setFontSize(7);d.setTextColor(...GR);
  if(HZ){d.text('KETERANGAN',12,ty+4.8);d.text('TARIF',88,ty+4.8,{align:'right'});d.text('QTY',114,ty+4.8,{align:'right'});d.text('JUMLAH',136,ty+4.8,{align:'right'})}else{d.text('KODE',12,ty+4.8);d.text('KETERANGAN PROSES',34,ty+4.8);d.text('QTY',96,ty+4.8,{align:'right'});d.text('HARGA',117,ty+4.8,{align:'right'});d.text('JUMLAH',136,ty+4.8,{align:'right'})}
  d.setDrawColor(...INK);d.setLineWidth(.4);d.line(10,ty+7,W-10,ty+7);
  let y=ty+8;d.setDrawColor(...LN);d.setLineWidth(.2);
  L.forEach((r,i)=>{if(i%2){d.setFillColor(250,251,253);d.rect(10,y,W-20,r.h,'F')}
   if(HZ){const a=cAmt(r.c);d.setFont('helvetica','bold');d.setFontSize(7.5);d.setTextColor(...INK);d.text(d.splitTextToSize(String(r.c.n||''),62)[0],12,y+4.8);
    d.setFont('helvetica','normal');d.text(R(N(r.c.r)),88,y+4.8,{align:'right'});d.text((String(r.c.q||'')+(r.c.u?' '+r.c.u:'')).trim(),114,y+4.8,{align:'right'});
    d.setFont('helvetica','bold');if(a<0)d.setTextColor(194,54,43);d.text(R(a),136,y+4.8,{align:'right'})}
   else{   d.setFont('helvetica','bold');d.setFontSize(7.5);d.setTextColor(...INK);d.text(String(r.l.k||'').toUpperCase(),12,y+4.8);
   d.setFont('helvetica','normal');d.text(r.t,34,y+4.8);d.text(String(r.l.q||''),96,y+4.8,{align:'right'});d.text(R(r.c.p),117,y+4.8,{align:'right'});
   d.setFont('helvetica','bold');d.text(R(r.c.amt),136,y+4.8,{align:'right'});}
   y+=r.h;d.line(10,y,W-10,y)});
  if(!HZ){const sub=L.reduce((a,r)=>a+r.c.amt,0),mk=N(sl.mq)*N(sl.mh);
  d.setFont('helvetica','normal');d.setFontSize(8);d.setTextColor(...GR);
  d.text('Subtotal proses',60,yE+7);d.setFont('helvetica','bold');d.setTextColor(...INK);d.text(R(sub),136,yE+7,{align:'right'});
  d.setFont('helvetica','normal');d.setTextColor(...GR);d.text(d.splitTextToSize(mlab(sl)+' ('+(sl.mq||0)+' × '+R(N(sl.mh))+')',54)[0],60,yE+13);d.text(R(mk),136,yE+13,{align:'right'});
   exs.forEach((e,i)=>{const a=cAmt(e),yy=yE+19+i*6;d.setFont('helvetica','normal');d.setFontSize(8);d.setTextColor(...GR);
    d.text(d.splitTextToSize((e.n||'Lainnya')+((e.q!==''&&N(e.q)!==1)?' ('+e.q+' × '+R(N(e.r))+')':''),54)[0],60,yy);
    d.setFont('helvetica','bold');if(a<0)d.setTextColor(194,54,43);else d.setTextColor(...INK);d.text(R(a),136,yy,{align:'right'})})}
  d.setFillColor(...DEN);d.roundedRect(10,bt,W-20,14,2.5,2.5,'F');
  d.setLineDashPattern([1.2,1],0);d.setDrawColor(...COP);d.setLineWidth(.35);d.roundedRect(11.6,bt+1.6,W-23.2,10.8,1.8,1.8,'S');d.setLineDashPattern([],0);
  d.setTextColor(255,255,255);d.setFont('helvetica','bold');d.setFontSize(8);d.text(HZ?'JUMLAH YANG DIBAYAR':'TOTAL DITERIMA',16,bt+8.6);d.setFontSize(13.5);d.text(R(slipTot(sl)),W-16,bt+9,{align:'right'});
  d.setFont('helvetica','normal');d.setFontSize(8);d.setTextColor(...GR);d.text('Diterima oleh,',10,sg);d.text('Hormat kami,',W-10,sg,{align:'right'});
  try{if(!SIG)throw 0;const sh=21,sw=sh*SIG_AR;d.addImage(SIG,'PNG',W-35-sw/2,sg+1.5,sw,sh)}catch(e){}
  d.setDrawColor(...GR);d.setLineWidth(.25);d.line(10,sg+23,60,sg+23);d.line(W-60,sg+23,W-10,sg+23);
  d.setFont('helvetica','bold');d.setFontSize(8);d.setTextColor(...INK);
  d.text(d.splitTextToSize(String(sl.nama||''),50)[0],35,sg+27.5,{align:'center'});
  d.text(d.splitTextToSize(S.co.n||'',50)[0],W-35,sg+27.5,{align:'center'});
  d.text(d.splitTextToSize(ownerN(),50)[0],W-35,sg+31.6,{align:'center'});
  d.setFont('helvetica','normal');d.setFontSize(7.5);d.setTextColor(...GR);d.text(ownerJ(),W-35,sg+35.4,{align:'center'});
  d.setFont('helvetica','normal');d.setFontSize(6.5);d.setTextColor(...GR);d.text('Terima kasih atas kerja keras Anda.',W/2,H-10,{align:'center'});d.text('Dicetak '+today,W/2,H-6,{align:'center'})});
 return d}
async function putPdf(blob,name){const dl=DL;if(!dl){note='Unduh tidak tersedia di tampilan ini';upd();return false}try{await dl.save({filename:name,data:blob});return true}catch(e){return false}}
async function dlPdf(list,name){if(!list.length){note='Belum ada slip untuk diunduh';upd();return}
 const d=pdfDoc(list);if(!d){note='Pembuat PDF belum siap, coba lagi sebentar';upd();return}
 await putPdf(d.output('blob'),(list.length>1?'Slip_Gaji_'+name:fname(list[0]))+'.pdf')}
const waNo=v=>{let p=String(v||'').replace(/\D/g,'');if(p.startsWith('0'))p='62'+p.slice(1);else if(p.startsWith('8'))p='62'+p;return p};
const waMsg=sl=>'Halo '+(sl.nama||'')+', berikut slip gaji '+(sl.tgl?'tanggal '+fmtD(sl.tgl)+(perTxt(sl)?' (periode kerja '+perTxt(sl)+')':''):'periode '+perTxt(sl))+' dari '+(S.co.n||'')+'. Total gaji: '+R(slipTot(sl))+'. Terima kasih.';
async function shareSlip(sl){const d=pdfDoc([sl]);if(!d){note='Pembuat PDF belum siap, coba lagi sebentar';upd();return}
 const blob=d.output('blob'),name=fname(sl)+'.pdf',box=$('#wa');
 try{const f=new File([blob],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:waMsg(sl)});return}}catch(e){if(e&&e.name==='AbortError')return}
 if(!await putPdf(blob,name))return;const no=waNo(sl.hp);
 box.replaceChildren('PDF sudah diunduh. Berikutnya: ',h('a',{href:'https://wa.me/'+no+'?text='+encodeURIComponent(waMsg(sl)),target:'_blank',rel:'noopener'},no?'buka chat WhatsApp '+sl.hp:'buka WhatsApp'),', lalu lampirkan file PDF tadi.')}

const BLN={januari:1,jan:1,februari:2,feb:2,maret:3,mar:3,april:4,apr:4,mei:5,juni:6,jun:6,juli:7,jul:7,agustus:8,agu:8,agt:8,september:9,sep:9,sept:9,oktober:10,okt:10,november:11,nov:11,desember:12,des:12};
function parsePeriode(s){const m=/(\d{1,2})\s*([A-Za-z]+)?\s*[-–—]\s*(\d{1,2})\s*([A-Za-z]+)\s*(\d{4})/.exec(String(s||''));if(!m)return{};
 const m2=BLN[m[4].toLowerCase()],m1=m[2]?BLN[m[2].toLowerCase()]:m2;if(!m1||!m2)return{};
 const y2=+m[5],y1=m1>m2?y2-1:y2;return{pm:y1+'-'+pad(m1)+'-'+pad(+m[1]),ps:y2+'-'+pad(m2)+'-'+pad(+m[3])}}
function parseHarian(rows){const cell=(r,k)=>{const x=(rows[r]||[])[k];return x==null?'':x},tc=s=>s&&s===s.toUpperCase()?s.charAt(0)+s.slice(1).toLowerCase():s;
 const pr=parsePeriode(String(cell(1,0)||cell(0,0)||'')),out=[],p0=S.sheets.find(x=>x.type==='proses');let n=0;
 for(let r=0;r<rows.length;r++)for(const[lc,vc]of[[0,1],[7,8]]){
  if(norm(cell(r,lc))!=='nama')continue;const nama=String(cell(r,vc)).trim();if(!nama)continue;
  let bagian='';const cp=[];
  for(let k=r+1;k<rows.length&&k<r+14;k++){const lab=String(cell(k,lc)).trim(),low=lab.toLowerCase();
   if(low==='nama'||low.startsWith('jumlah yang dibayar'))break;
   if(low==='bagian'){bagian=String(cell(k,vc)).trim();continue}
   if(!lab||low==='periode')continue;
   const rate=cell(k,vc),x=String(cell(k,vc+1)).trim().toLowerCase(),qty=cell(k,vc+2),unit=String(cell(k,vc+3)).trim(),amt=cell(k,vc+4);
   if(x==='x')cp.push({n:tc(lab),r:rate===''?'':String(rate),q:qty===''?'':String(qty),u:unit,mk:/makan/i.test(lab)});
   else if(typeof amt==='number'&&amt!==0)cp.push({n:tc(lab),r:String(Math.abs(amt)),q:'1',u:'',neg:amt<0})}
  if(!cp.length)continue;
  out.push({id:'g'+(Date.now()+(n++)).toString(36),nama,bagian,jenis:'harian',status:'Harian',periode:'',pm:pr.pm||'',ps:pr.ps||'',tgl:todayISO(),src:p0?p0.id:'',lines:[],mq:'0',mh:'10000',hp:'',cp})}
 return out}
function importHarian(){const i=h('input',{type:'file',accept:'.xlsx,.xls',onchange:async e=>{const f=e.target.files[0];if(!f)return;
 try{if(!window.XLSX)throw new Error('pustaka Excel belum termuat, periksa koneksi internet');
  const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),nm=wb.SheetNames.find(x=>/salary|slip|harian/i.test(x))||wb.SheetNames[0];
  const rows=XLSX.utils.sheet_to_json(wb.Sheets[nm],{header:1,raw:true,defval:null}),all=parseHarian(rows);
  const out=all.filter(s=>!S.slips.some(x=>isH(x)&&norm(x.nama)===norm(s.nama)&&(x.pm||'')===(s.pm||'')&&(x.ps||'')===(s.ps||'')));
  if(!all.length){note='Tidak ada slip harian yang terbaca di file itu';upd();return}
  if(!out.length){note='Semua '+all.length+' slip di file itu sudah ada (nama dan periode sama)';upd();return}
  const per=all[0].pm&&all[0].ps?' Periode '+rangeTxt(all[0].pm,all[0].ps)+'.':'';
  const ok=await ask('Impor '+out.length+' slip harian?',[],'Impor',out.length+' slip dari sheet “'+nm+'”.'+per+(all.length>out.length?' '+(all.length-out.length)+' slip sudah ada dan dilewati.':'')+' Tarif, qty, dan potongan ikut diimpor; tanggal gajian diisi hari ini.');
  if(!ok)return;
  out.forEach(s=>S.slips.push(s));fPre='all';fFrom='';fTo='';sq='';sel=out[0].id;location.hash='slip-'+sel;touch();render()}
 catch(err){note='File tidak bisa dibaca: '+((err&&err.message)||'format tidak dikenali');upd()}}});i.click()}
const backup=()=>DL.save({filename:'cadangan-kode-proses-'+new Date().toISOString().slice(0,10)+'.json',data:new Blob([JSON.stringify(S)],{type:'application/json'})});
function restore(){const i=h('input',{type:'file',accept:'.json,application/json',onchange:async e=>{const f=e.target.files[0];if(!f)return;
 try{const x=JSON.parse(await f.text());if(!x.sheets)throw 0;const o=await ask('Pulihkan data?',[],'Pulihkan','Semua data saat ini diganti dengan isi file cadangan.');if(!o)return;
  S=x;S.slips=S.slips||[];S.co=S.co||{n:'',a:''};fixSlips();cur=(S.sheets[0]||{}).id;sel=undefined;touch();render()}catch(err){note='File cadangan tidak valid';upd()}}});i.click()}

const MONEY='"Rp"#,##0';
function slipSheet(wb,sl,used){
 let nm=(sl.nama||'Slip').replace(/[\\\/?*\[\]:]/g,'-').slice(0,31)||'Slip',k=2;while(used.has(nm.toLowerCase()))nm=nm.slice(0,28)+' '+k++;used.add(nm.toLowerCase());
 const ws=wb.addWorksheet(nm,{pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.5,right:.5,top:.6,bottom:.6,header:.3,footer:.3}},views:[{showGridLines:false}]});
 ws.columns=[{width:14},{width:46},{width:9},{width:15},{width:23}];
 const C='ABCDE',fill=c=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+c}}),thin=c=>({style:'thin',color:{argb:'FF'+c}}),box=c=>({top:thin(c),bottom:thin(c),left:thin(c),right:thin(c)}),W={argb:'FFFFFFFF'};
 const seg=(r,a,b,v,o={})=>{if(a!==b)ws.mergeCells(a+r+':'+b+r);const cs=C.slice(C.indexOf(a),C.indexOf(b)+1).split('').map(x=>ws.getCell(x+r));
  cs.forEach(c=>{if(o.fill)c.fill=fill(o.fill);if(o.b)c.border=o.b});
  const c=cs[0];c.value=v;c.font=Object.assign({name:'Calibri',size:11},o.f||{});c.alignment=o.al||{vertical:'middle'};if(o.nf)c.numFmt=o.nf;if(o.h)ws.getRow(r).height=o.h;return c};
 const mid={horizontal:'center',vertical:'middle'},rt={horizontal:'right',vertical:'middle'};
 seg(1,'A','E','',{fill:'1E2D5A',al:mid,h:60});
 try{if(!LOGO_W)throw 0;const id=wb.addImage({base64:LOGO_W,extension:'png'});ws.addImage(id,{tl:{col:0.1,row:0.2},ext:{width:192,height:Math.round(192/LOGO_AR)}})}catch(e){const c=ws.getCell('A1');c.value=S.co.n||'';c.font={name:'Calibri',bold:true,size:18,color:W}}
 seg(2,'A','E',S.co.a||'',{f:{size:9,color:{argb:'FFC9D3E6'}},fill:'1E2D5A',al:mid,h:18});
 seg(3,'A','C','SLIP GAJIH KARYAWAN',{f:{bold:true,size:13,color:W},fill:'D97738',al:{horizontal:'left',vertical:'middle',indent:1},h:26});
 seg(3,'D','E',sl.tgl?'Tanggal '+fmtD(sl.tgl):'',{f:{bold:true,size:11,color:W},fill:'D97738',al:{horizontal:'right',vertical:'middle',indent:1}});
 const lab={size:10,color:{argb:'FF667085'}},val={bold:true,size:12};
 [[5,'Nama',sl.nama,'Periode',perTxt(sl)],[6,'Bagian',sl.bagian,'Status',sl.status]].forEach(([r,a,b,c,d])=>{
  seg(r,'A','A',a,{f:lab,fill:'F4F5F9',h:22});seg(r,'B','B',b||'',{f:val,fill:'F4F5F9'});seg(r,'C','D',c,{f:lab,fill:'F4F5F9',al:rt});seg(r,'E','E',d||'',{f:val,fill:'F4F5F9',al:mid})});
 ws.getRow(7).height=8;
 const HZ=isH(sl),hdr={f:{bold:true,size:10,color:W},fill:'1E2D5A',al:mid,b:box('1E2D5A'),h:22};
 if(HZ){seg(8,'A','B','KETERANGAN',hdr);['QTY','TARIF','JUMLAH'].forEach((x,i)=>seg(8,'CDE'[i],'CDE'[i],x,hdr))}
 else['PROSES','KETERANGAN PROSES','QTY','HARGA','JUMLAH'].forEach((x,i)=>seg(8,C[i],C[i],x,hdr));
 let r0;const bd=box('DDE3EA');
 if(HZ){const CP=(sl.cp||[]).filter(c=>c.n||N(c.r)||N(c.q));if(!CP.length)CP.push({n:'',r:'',q:''});
  CP.forEach((cc,i)=>{const r=9+i,z=i%2?'FAFBFD':'FFFFFF',a=cAmt(cc);
   seg(r,'A','B',cc.n||'',{f:{bold:true},fill:z,b:bd,al:{vertical:'middle',indent:1}});
   seg(r,'C','C',(cc.q===''||cc.q==null)?null:N(cc.q),{fill:z,b:bd,al:mid,nf:cc.u?'#,##0.##" '+cc.u+'"':'#,##0.##'});
   seg(r,'D','D',N(cc.r),{fill:z,b:bd,al:rt,nf:MONEY});
   seg(r,'E','E',{formula:(cc.neg?'-':'')+'C'+r+'*D'+r,result:a},{f:a<0?{bold:true,color:{argb:'FFC2362B'}}:{bold:true},fill:z,b:bd,al:rt,nf:MONEY,h:22})});
  r0=9+CP.length-2;const tot=CP.reduce((s,cc)=>s+cAmt(cc),0);
  seg(r0+2,'A','D','JUMLAH YANG DIBAYAR',{f:{bold:true,size:12,color:W},fill:'1E2D5A',al:{horizontal:'left',vertical:'middle',indent:1},h:32});
  seg(r0+2,'E','E',{formula:'SUM(E9:E'+(r0+1)+')',result:tot},{f:{bold:true,size:14,color:W},fill:'1E2D5A',al:rt,nf:MONEY})}
 else{let L=sl.lines.filter(l=>norm(l.k)||N(l.q)).map(l=>({l,c:lineOf(sl,l)}));if(!L.length)L=[{l:{k:'',q:''},c:{m:null,p:0,amt:0}}];
 L.forEach((x,i)=>{const r=9+i,bd=box('DDE3EA'),z=i%2?'FAFBFD':'FFFFFF';
  seg(r,'A','A',String(x.l.k||'').toUpperCase(),{f:{bold:true},fill:z,b:bd,al:mid});
  seg(r,'B','B',x.c.m?x.c.m.r.n:'',{fill:z,b:bd,al:{vertical:'middle',wrapText:true}});
  seg(r,'C','C',x.l.q===''?null:N(x.l.q),{fill:z,b:bd,al:mid,nf:'#,##0.##'});
  seg(r,'D','D',x.c.p,{fill:z,b:bd,al:rt,nf:MONEY});
  seg(r,'E','E',{formula:'C'+r+'*D'+r,result:x.c.amt},{f:{bold:true},fill:z,b:bd,al:rt,nf:MONEY,h:20})});
 r0=9+L.length;const sub=L.reduce((a,x)=>a+x.c.amt,0),mk=N(sl.mq)*N(sl.mh),tot=sub+mk+exOf(sl),exs=(sl.ex||[]).filter(e=>e.n||N(e.r)),X=exs.length;
 seg(r0,'A','D','Subtotal proses',{f:{color:{argb:'FF667085'}},al:rt,h:22});
 seg(r0,'E','E',{formula:'SUM(E9:E'+(r0-1)+')',result:sub},{f:{bold:true},al:rt,nf:MONEY});
 seg(r0+1,'A','B',mlab(sl).toUpperCase(),{f:{bold:true},al:mid,b:bd,h:22});
 seg(r0+1,'C','C',N(sl.mq),{al:mid,b:bd,nf:'#,##0.##'});seg(r0+1,'D','D',N(sl.mh),{al:rt,b:bd,nf:MONEY});
 seg(r0+1,'E','E',{formula:'C'+(r0+1)+'*D'+(r0+1),result:mk},{f:{bold:true},al:rt,b:bd,nf:MONEY});
 exs.forEach((e,i)=>{const rr=r0+2+i,a=cAmt(e);seg(rr,'A','B',e.n||'',{f:{bold:true},al:mid,b:bd,h:22});seg(rr,'C','C',N(e.q),{al:mid,b:bd,nf:'#,##0.##'});seg(rr,'D','D',N(e.r),{al:rt,b:bd,nf:MONEY});
   seg(rr,'E','E',{formula:(e.neg?'-':'')+'C'+rr+'*D'+rr,result:a},{f:a<0?{bold:true,color:{argb:'FFC2362B'}}:{bold:true},al:rt,b:bd,nf:MONEY})});
  const rt2=r0+2+X;
  seg(rt2,'A','D','TOTAL DITERIMA',{f:{bold:true,size:12,color:W},fill:'1E2D5A',al:{horizontal:'left',vertical:'middle',indent:1},h:32});
  seg(rt2,'E','E',{formula:'SUM(E'+r0+':E'+(rt2-1)+')',result:tot},{f:{bold:true,size:14,color:W},fill:'1E2D5A',al:rt,nf:MONEY});
  r0+=X}
 seg(r0+4,'A','B','Diterima oleh,',{f:lab,al:mid});seg(r0+4,'D','E','Hormat kami,',{f:lab,al:mid});
 [r0+5,r0+6].forEach(r=>ws.getRow(r).height=30);
 try{if(!SIG)throw 0;const sid=wb.addImage({base64:SIG,extension:'png'}),hh=76,ww=Math.round(hh*SIG_AR);ws.addImage(sid,{tl:{col:3+(276-ww)/2/110,row:r0+4.05},ext:{width:ww,height:hh}})}catch(e){}
 const tp={top:thin('667085')};
 seg(r0+7,'A','B',sl.nama||'',{f:{bold:true},al:mid,b:tp});seg(r0+7,'D','E',S.co.n||'',{f:{bold:true},al:mid,b:tp});
 seg(r0+8,'D','E',ownerN(),{f:{bold:true},al:mid});seg(r0+9,'D','E',ownerJ(),{f:lab,al:mid});
 seg(r0+11,'A','E','Dicetak '+new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),{f:{italic:true,size:9,color:{argb:'FF98A2B3'}},al:mid})}
async function dlRekap(list,name){if(!list.length){note='Belum ada slip untuk direkap';upd();return}
 if(!window.ExcelJS){note='Pustaka Excel belum termuat. Periksa koneksi internet lalu coba lagi.';upd();return}
 try{const wb=new ExcelJS.Workbook();wb.creator=S.co.n||'Rekap gaji';
  const fill=c=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+c}}),th={style:'thin',color:{argb:'FFDDE3EA'}},bd={top:th,bottom:th,left:th,right:th},W={argb:'FFFFFFFF'},mid={horizontal:'center',vertical:'middle'};
  const hd=(ws,r,cols)=>cols.forEach((t,i)=>{const x=ws.getCell(r,i+1);x.value=t;x.font={bold:true,color:W,name:'Calibri'};x.fill=fill('1E2D5A');x.alignment=mid;x.border=bd});
  const L=list.slice().sort((a,b)=>(a.tgl||'9999').localeCompare(b.tgl||'9999')||String(a.nama).localeCompare(String(b.nama)));
  const ws=wb.addWorksheet('Rekap',{views:[{state:'frozen',ySplit:3}]});
  ws.columns=[{width:5},{width:16},{width:26},{width:14},{width:14},{width:24},{width:17},{width:15},{width:18}];
  ws.mergeCells('A1:I1');const t1=ws.getCell('A1');t1.value='REKAP GAJI KARYAWAN - '+(S.co.n||'');t1.font={bold:true,size:14,color:W,name:'Calibri'};t1.fill=fill('1E2D5A');t1.alignment=mid;ws.getRow(1).height=28;
  const ds=L.map(x=>x.tgl).filter(Boolean).sort();ws.mergeCells('A2:I2');const t2=ws.getCell('A2');t2.value='Tanggal gajian: '+(rangeTxt(ds[0],ds[ds.length-1])==='-'?'-':rangeTxt(ds[0],ds[ds.length-1]))+'   |   '+L.length+' slip';t2.font={italic:true,color:{argb:'FF667085'}};t2.alignment=mid;
  hd(ws,3,['No','Tanggal gajian','Nama','Bagian','Status','Periode','Gaji / proses','Uang makan','Total']);
  L.forEach((sl,i)=>{const r=4+i,sub=subOf(sl),mk=mkOf(sl);
   [i+1,xd(sl.tgl),sl.nama||'',sl.bagian||'',sl.status||'',perTxt(sl),sub,mk,{formula:'G'+r+'+H'+r,result:sub+mk}].forEach((v,j)=>{const x=ws.getCell(r,j+1);x.value=v;x.border=bd;x.alignment={vertical:'middle',horizontal:j===0||j===1?'center':(j>=6?'right':'left')};if(j===1)x.numFmt='dd mmm yyyy';if(j>=6)x.numFmt=MONEY;if(j===8)x.font={bold:true}})});
  const e=3+L.length,tr=e+1;ws.mergeCells('A'+tr+':F'+tr);
  [['A','TOTAL',null],['G',{formula:'SUM(G4:G'+e+')',result:L.reduce((a,sl)=>a+subOf(sl),0)}],['H',{formula:'SUM(H4:H'+e+')',result:L.reduce((a,sl)=>a+mkOf(sl),0)}],['I',{formula:'SUM(I4:I'+e+')',result:sumSlips(L)}]].forEach(([col,v])=>{const x=ws.getCell(col+tr);x.value=v;x.font={bold:true,color:W};x.fill=fill('1E2D5A');x.alignment={horizontal:col==='A'?'center':'right',vertical:'middle'};if(col!=='A')x.numFmt=MONEY});
  ws.getRow(tr).height=24;ws.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0};
  const w2=wb.addWorksheet('Per Tanggal');w2.columns=[{width:22},{width:14},{width:20}];hd(w2,1,['Tanggal gajian','Jumlah slip','Total gaji']);
  const keys=[...new Set(L.map(x=>x.tgl||''))];let r2=2;
  keys.forEach(k=>{const g=L.filter(x=>(x.tgl||'')===k),a=w2.getCell(r2,1),b=w2.getCell(r2,2),c2=w2.getCell(r2,3),rg=(col)=>'Rekap!$'+col+'$4:$'+col+'$'+e;
   a.value=k?xd(k):'Tanpa tanggal';if(k)a.numFmt='dddd, dd mmm yyyy';
   const crit=k?'A'+r2:'"-"';b.value={formula:'COUNTIF('+rg('B')+','+crit+')',result:g.length};c2.value={formula:'SUMIF('+rg('B')+','+crit+','+rg('I')+')',result:sumSlips(g)};c2.numFmt=MONEY;
   [a,b,c2].forEach(x=>{x.border=bd;x.alignment={vertical:'middle',horizontal:x===c2?'right':'left'}});r2++});
  [['A','TOTAL',null],['B',{formula:'SUM(B2:B'+(r2-1)+')',result:L.length}],['C',{formula:'SUM(C2:C'+(r2-1)+')',result:sumSlips(L)}]].forEach(([col,v])=>{const x=w2.getCell(col+r2);x.value=v;x.font={bold:true,color:W};x.fill=fill('1E2D5A');x.alignment={horizontal:col==='A'?'left':'right',vertical:'middle'};if(col==='C')x.numFmt=MONEY});
  const buf=await wb.xlsx.writeBuffer();
  await DL.save({filename:'Rekap_Gaji_'+name+'.xlsx',data:new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})})}
 catch(err){note='Gagal membuat rekap Excel';upd()}}
async function dlXlsx(list,name){if(!list.length){note='Belum ada slip untuk diunduh';upd();return}
 if(!window.ExcelJS){note='Pustaka Excel belum termuat. Periksa koneksi internet lalu coba lagi.';upd();return}
 try{const wb=new ExcelJS.Workbook(),used=new Set();wb.creator=S.co.n||'Slip gaji';list.forEach(sl=>slipSheet(wb,sl,used));
  const buf=await wb.xlsx.writeBuffer();
  await DL.save({filename:(list.length>1?'Slip_Gaji_'+name:fname(list[0]))+'.xlsx',data:new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})})}
 catch(e){note='Gagal membuat file Excel';upd()}}

const OK='kp-ok',b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(u,p){const d=window.KP_DATA,km=await crypto.subtle.importKey('raw',new TextEncoder().encode(u.trim().toLowerCase()+':'+p),'PBKDF2',false,['deriveKey']),
 key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(d.s),iterations:d.n,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(d.i)},key,b64(d.c))))}
function start(seed){const l=load();S=l||seed;S.slips=S.slips||[];S.co=S.co||CO0;const bf=fixSlips();if(!S.sheets.some(s=>s.id===cur))cur=(S.sheets[0]||{}).id;
 if(!l||bf)try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}render()}
function logout(){sessionStorage.removeItem(OK);loginView()}
function loginView(){const app=$('#app');app.replaceChildren();
 const u=h('input',{name:'username',autocomplete:'username',autocapitalize:'none',spellcheck:'false',placeholder:'Username','aria-label':'Username'}),
  p=h('input',{name:'password',type:'password',autocomplete:'current-password',placeholder:'Password','aria-label':'Password'}),
  err=h('p',{class:'lerr',role:'alert'}),btn=h('button',{class:'pri',type:'submit'},'Masuk');
 const go=async e=>{e.preventDefault();err.textContent='';
  if(!window.crypto||!crypto.subtle){err.textContent='Login memerlukan alamat https. Buka lewat alamat website, bukan dari file.';return}
  btn.disabled=true;btn.textContent='Memeriksa…';let seed;
  try{seed=await unlock(u.value,p.value)}catch(x){await new Promise(r=>setTimeout(r,600));err.textContent='Username atau password salah.';btn.disabled=false;btn.textContent='Masuk';p.value='';p.focus();return}
  sessionStorage.setItem(OK,'1');start(seed)};
 app.append(h('div',{class:'login'},h('form',{class:'lcard',onsubmit:go},h('div',{class:'llogo',role:'img','aria-label':'Thava Garment Studio'}),h('p',{},'Masuk untuk membuka kode proses dan slip gaji.'),u,p,err,btn)));u.focus()}
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;const b=document.getElementById('inst');if(b)b.style.display=''});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;const b=document.getElementById('inst');if(b)b.style.display='none'});
async function installApp(){if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null;const b=document.getElementById('inst');if(b)b.style.display='none'}
if(sessionStorage.getItem(OK)==='1'&&load())start(null);else loginView();
})();
