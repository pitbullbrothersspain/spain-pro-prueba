
const $=s=>document.querySelector(s);
let users=JSON.parse(localStorage.getItem('pro-users')||'null');
async function loadUsers(){ if(!users){ users=await (await fetch('usuarios-sanitizados.json')).json(); save(); } renderUsers(); }
function save(){localStorage.setItem('pro-users',JSON.stringify(users)); document.dispatchEvent(new CustomEvent('pro-data'));}
function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function renderUsers(q=''){ const el=$('#pro-users'); if(!el||!users)return;
 el.innerHTML=users.filter(u=>JSON.stringify(u).toLowerCase().includes(q.toLowerCase())).map((u,i)=>`<div class="pro-card"><b>${esc(u.nombre)}</b> · ${esc(u.modalidad)} · ${esc(u.grupo)} · ${esc(u.faixa)} ${esc(u.grau)} · ${u.porcentaje??'—'}% · ${esc(u.estado)}
 <button onclick="proEdit(${i})">Editar</button><button onclick="proAttend(${i})">Asistencia + progreso</button></div>`).join('');
 $('#pro-count').textContent=users.length+' usuarios'; renderGrada(); }
window.proEdit=i=>{const u=users[i]; const n=prompt('Nombre',u.nombre); if(n===null)return; u.nombre=n;
 u.modalidad=prompt('Modalidad',u.modalidad)||u.modalidad; u.faixa=prompt('Faixa',u.faixa)||u.faixa;
 u.porcentaje=Math.min(100,Math.max(0,+prompt('Porcentaje',u.porcentaje||0)||0)); save(); renderUsers();};
window.proAttend=i=>{const u=users[i]; const step={Blanco:100/52,Azul:100/52,Morado:100/39,'Marrón':100/26}[u.faixa]||2;
 u.porcentaje=Math.min(100,Math.round(((u.porcentaje||0)+step)*10)/10); u.hoy=true; save(); renderUsers(); alert(u.nombre+': '+u.porcentaje+'% y en Quién viene hoy');};
function renderGrada(){const g=$('#pro-grada'); if(!g||!users)return; const hoy=users.filter(u=>u.hoy);
 g.innerHTML=(hoy.length?hoy:users.slice(0,12)).map(u=>`<div class="pro-seat ${u.hoy?'on':''}">🥋<br>${esc(u.nombre.split(' ')[0])}<br>${u.porcentaje??'—'}%</div>`).join('');
 $('#pro-hoy-count').textContent=hoy.length+' apuntados hoy';}
window.proAdd=()=>{const n=$('#pro-new').value.trim(); if(!n)return;
 users.unshift({nombre:n,modalidad:'Jiu-Jitsu',grupo:'Adultos',faixa:'Blanco',grau:0,porcentaje:0,estado:'activo',activo:true});
 $('#pro-new').value=''; save(); renderUsers();};
window.proTheme=t=>{document.body.dataset.proTheme=t;localStorage.setItem('pro-theme',t);$('#pro-theme-name').textContent=t==='pro'?'PRO':'SPAIN';};
document.addEventListener('DOMContentLoaded',()=>{
 document.body.dataset.proTheme=localStorage.getItem('pro-theme')||'pro';
 // quitar baldosas Reserva de clase y rótulo amarillo Ver horario (no pantallas)
 document.querySelectorAll('button,.tile').forEach(e=>{const t=e.textContent.trim();
   if(t.includes('Reserva de clase')||t==='Ver horario') e.style.display='none';});
 const head=document.createElement('div'); head.id='pro-head';
 head.innerHTML=`<img src="img/logo-pitbull-ancho.png" alt="Pitbull Brothers"><b id="pro-theme-name">${document.body.dataset.proTheme==='pro'?'PRO':'SPAIN'}</b>`;
 document.body.prepend(head);
 const hero=document.createElement('img'); hero.id='pro-hero'; hero.src='img/foto-tatami.jpg'; hero.alt='Pitbull Brothers Spain';
 head.after(hero);
 const bar=document.createElement('div'); bar.id='pro-bar';
 bar.innerHTML=`<button onclick="proTheme('spain')">Spain</button><button onclick="proTheme('pro')">Pro</button>
 <button onclick="document.getElementById('pro-panel').scrollIntoView()">Quién viene hoy · Usuarios</button>`;
 hero.after(bar);
 const p=document.createElement('section'); p.id='pro-panel';
 p.innerHTML=`<h2>Quién viene hoy</h2><p id="pro-hoy-count"></p><div id="pro-grada" class="pro-grada"></div>
 <h2>Usuarios</h2><p id="pro-count"></p><input placeholder="Buscar" oninput="renderUsers(this.value)">
 <input id="pro-new" placeholder="Nuevo usuario"><button onclick="proAdd()">Agregar usuario</button><div id="pro-users"></div>`;
 bar.after(p);
 const f=document.createElement('footer'); f.id='pro-foot';
 f.innerHTML=`<img src="icon-192.png"><br>Pitbull Brothers Spain<br>610 32 48 86 · Carrer de Balmes 58, Reus<br>Inicio · Vista TV · Contrato · Aviso legal · Privacidad · Cookies · Cambiar tema<br>Powered by Sistema Pitbull Brothers`;
 document.body.append(f);
 loadUsers(); setInterval(()=>{renderGrada();},5000);
 document.addEventListener('click',e=>{ if(/reservar|apunt|check/i.test(e.target.textContent||'')) setTimeout(renderGrada,300); });
});
