
/* ====== Basic interactivity (no external libs) ====== */
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

// Mobile nav toggle
const toggleBtn = $('.nav-toggle');
const navList = $('#nav-list');
if(toggleBtn){
  toggleBtn.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(open));
  });
  // Close on link click
  $$('#nav-list a').forEach(a => a.addEventListener('click', () => navList.classList.remove('open')));
}

// Sticky header shadow on scroll
const header = $('.site-header');
window.addEventListener('scroll', () => {
  const y = window.scrollY || 0;
  header.style.boxShadow = y > 4 ? '0 10px 30px rgba(0,0,0,.25)' : 'none';
});

// Reveal on scroll
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
},{threshold:.12});
$$('.reveal').forEach(el=>io.observe(el));

// Choose plan -> prefill hidden field and scroll to form
$$('.choose-plan').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const plan = btn.dataset.plan || '';
    const hidden = $('#selected-plan');
    if(hidden){ hidden.value = plan; }
    location.hash = '#kontakt';
    const name = $('#name');
    if(name){ name.focus(); }
  });
});

// ====== Lead form logic ======
// 1) Jeśli ustawisz FORMSPREE_ENDPOINT, wyśle przez fetch.
// 2) W przeciwnym razie zbuduje mailto do kontakt@limitless-web.pl.
const FORMSPREE_ENDPOINT = ""; // (unused) // <- Wstaw endpoint Formspree, np. "https://formspree.io/f/xyzabcd"
const form = $('#lead-form');
const statusEl = $('#form-status');

function serializeForm(form){
  const fd = new FormData(form);
  const data = {};
  for(const [k,v] of fd.entries()){ data[k] = v; }
  return data;
}


form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = "Wysyłanie...";
  const data = serializeForm(form);

  try{
    const resp = await fetch('/api/quotes', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });
    if(resp.ok){
      statusEl.textContent = "Dziękujemy! Odezwiemy się w 24h.";
      form.reset();
      const selPlan = document.querySelector('#selected-plan');
      if(selPlan) selPlan.value = "";
    } else {
      const txt = await resp.text();
      statusEl.textContent = "Ups, błąd zapisu. Spróbuj ponownie lub wyślij maila.";
      console.error('API error', txt);
    }
  }catch(err){
    statusEl.textContent = "Błąd sieci. Spróbuj ponownie.";
    console.error(err);
  }
});

// Back to top smooth click

$('.back-to-top')?.addEventListener('click', (e)=>{
  e.preventDefault();
  window.scrollTo({top: 0, behavior: 'smooth'});
});

// Replace footer year if needed
try{
  const y = window.SITE_YEAR || new Date().getFullYear();
  document.querySelector('.site-footer .footer-inner p').innerHTML = `© ${y} Limitless Web — wszystkie prawa zastrzeżone.`;
}catch{}
