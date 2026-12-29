// Nút menu trên điện thoại và nút phóng to ảnh, dùng chung cho mọi trang
(() => {
const $=s=>document.querySelector(s)
const menu=$('#menu')
function toggle(open){
 $('#nav').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
}
document.addEventListener('click',e=>toggle(menu.contains(e.target)&&!$('#nav').classList.contains('open')))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){toggle(false);menu.focus()}})
if($('#zoom'))$('#zoom').onclick=()=>$('dialog').showModal()
})();
// Tiêu đề và hình hiện dần khi cuộn tới, mỗi thứ một lần. Thứ đang nằm trong màn hình lúc mở trang thì để yên.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const xem = new IntersectionObserver(ds => ds.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('da'); e.target.classList.remove('cho'); xem.unobserve(e.target); }), {rootMargin: '99999px 0px -8% 0px'});
  document.querySelectorAll('.section>h2,.section>div>h2,.title,.journey,.cuoc,#partner .actions,figure,.goi,.mau_app .khung,.so_lon p').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('cho'); xem.observe(e); } });
}
