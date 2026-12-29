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
