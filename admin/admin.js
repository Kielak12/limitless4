
// ===== Admin panel logic =====
const API_BASE = "/api/quotes";

function b64(s){return btoa(unescape(encodeURIComponent(s)))}

// Session helpers
const sessKey = "lw_admin_auth";
function saveAuth(u,p){ sessionStorage.setItem(sessKey, JSON.stringify({u,p})) }
function getAuth(){ try{ return JSON.parse(sessionStorage.getItem(sessKey)||"null"); }catch{ return null } }
function clearAuth(){ sessionStorage.removeItem(sessKey) }

function authHeader(){
  const a = getAuth();
  if(!a) return {};
  return { "Authorization": `Basic ${b64(`${a.u}:${a.p}`)}` };
}

const loginCard = document.querySelector('#login-card');
const panel = document.querySelector('#panel');
const loginForm = document.querySelector('#admin-login-form');
const loginStatus = document.querySelector('#admin-login-status');
const tableBody = document.querySelector('#quotes-table tbody');
const countBadge = document.querySelector('#count-badge');

function showLogin(){ loginCard.style.display = ""; panel.style.display = "none"; }
function showPanel(){ loginCard.style.display = "none"; panel.style.display = ""; }

async function tryFetchQuotes(){
  const resp = await fetch(API_BASE, { headers: { ...authHeader() } });
  if(resp.status === 401) return null;
  if(!resp.ok) throw new Error("Błąd pobierania");
  return await resp.json();
}

async function loadQuotes(){
  try{
    const data = await tryFetchQuotes();
    if(!data){
      showLogin();
      return;
    }
    showPanel();
    renderTable(data.items||[]);
  }catch(err){
    console.error(err);
    loginStatus.textContent = "Nie udało się pobrać danych.";
    showLogin();
  }
}

function renderTable(items){
  countBadge.textContent = String(items.length);
  tableBody.innerHTML = items.map(row => {
    const msg = (row.message||"").replace(/\n/g,'<br>');
    const date = new Date(row.created_at).toLocaleString();
    const id = row.id;
    return `<tr>
      <td>${id}</td>
      <td>${date}</td>
      <td>${row.name||""}</td>
      <td><a href="mailto:${row.email||""}">${row.email||""}</a></td>
      <td>${row.phone||""}</td>
      <td>${row.company||""}</td>
      <td>${row.website||""}</td>
      <td>${row.plan||""}</td>
      <td style="min-width:280px">${msg}</td>
      <td><button class="btn btn-small btn-danger" data-del="${id}">Usuń</button></td>
    </tr>`
  }).join("");
}

document.addEventListener('click', async (e)=>{
  const el = e.target.closest('[data-del]');
  if(!el) return;
  const id = el.getAttribute('data-del');
  if(!confirm(`Usunąć wniosek #${id}?`)) return;
  const resp = await fetch(`${API_BASE}/${id}`, { method:'DELETE', headers: { ...authHeader() }});
  if(resp.ok){ loadQuotes(); } else { alert("Nie udało się usunąć."); }
});

document.querySelector('#refresh-btn')?.addEventListener('click', loadQuotes);
document.querySelector('#logout-btn')?.addEventListener('click', ()=>{ clearAuth(); showLogin(); });

loginForm?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const u = document.querySelector('#admin-user').value.trim();
  const p = document.querySelector('#admin-pass').value.trim();
  loginStatus.textContent = "Logowanie…";
  saveAuth(u,p);
  const ok = await tryFetchQuotes();
  if(ok){ loginStatus.textContent = ""; loadQuotes(); }
  else{ clearAuth(); loginStatus.textContent = "Błędny login/hasło (podaj 123 / 123)."; }
});

// Init
loadQuotes();
