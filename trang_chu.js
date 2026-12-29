// Trang chủ: ba dịch vụ cốt lõi và bốn bước của một đơn hàng
(() => {
const $=s=>document.querySelector(s)
const solutions=[
 ['tu','Trạm drone và tủ thông minh','Ở trung tâm, nhân viên cân hàng và gắn lên drone. Ở nơi nhận, hệ thống giữ sẵn một ngăn tủ cho đơn. Khách quét mã QR trong ứng dụng quen dùng để mở đúng ngăn.',
  ['Mẫu tủ nhiều ngăn và mạch mở khoá','Mã QR dùng một lần, hết giờ là hết hạn','Quy trình nhắc khách và thu hồi hàng'],'Phần mềm mở tủ đã chạy. Tủ mẫu đang làm.'],
 ['trung_tam','Drone giao hàng','Drone bay chặng từ trung tâm tới tủ gần khách. Phần mềm kiểm tra cân nặng và pin trước khi cho bay. Giới hạn đang thử là 2,5 kg mỗi kiện và 5 km mỗi chặng.',
  ['Thiết kế drone chở và thả kiện hàng','Bộ điều khiển và linh kiện phổ biến, dễ thay','Cách nối drone của hãng khác vào cùng hệ thống'],'Cổng nối drone đã chạy với drone ảo. Drone thật đang phát triển.'],
 ['dieu_phoi','Nền tảng điều hành bay','Phần mềm chọn trung tâm và drone, tìm đường bay tránh vùng cấm và theo dõi từng chuyến. Giữa chuyến có thay đổi, phần mềm tìm đường khác hoặc cho drone quay về.',
  ['Thuật toán chọn drone và tìm đường tránh vùng cấm','Cổng kết nối cho ứng dụng và cho drone','Dữ liệu đơn hàng, chuyến bay nằm ở máy chủ của đội'],'Đã chạy trọn một đơn với drone ảo. Mã nguồn để mở.']
]
let da_mo=false
const rail=document.querySelectorAll('.rail button')
rail.forEach((button,i)=>button.onclick=()=>{
 const open=button.getAttribute('aria-expanded')!=='true'
 rail.forEach(b=>b.setAttribute('aria-expanded',open&&b===button))
 $('#panel').hidden=!open
 if(!open)return
 const [image,title,body,tu_lam,tinh_trang]=solutions[i]
 $('#solutionPic').src='hinh/'+image+'.webp'
 $('#solutionPic').alt=title
 $('#solutionPic').style.objectFit=i===2?'contain':'cover'
 $('#solutionTitle').textContent=title
 $('#solutionText').textContent=body
 $('#tu_lam').replaceChildren(...tu_lam.map(v=>Object.assign(document.createElement('li'),{textContent:v})))
 $('#tinh_trang').textContent=tinh_trang
 $('#solutionLink').href=i===2?'du-an.html':'cach-giao.html'
 $('#solutionLink').firstChild.nodeValue=i===2?'Xem màn hình điều phối ':'Xem trong hành trình đơn hàng '
 if(da_mo&&$('#panel').getBoundingClientRect().bottom>innerHeight)$('#giai-phap').scrollIntoView()
 da_mo=true
})
addEventListener('load',()=>['trung_tam','dieu_phoi'].forEach(t=>{new Image().src='hinh/'+t+'.webp'}))   // tải sẵn để bấm là có ảnh ngay
const steps=[
 ['', $('#stepTitle').textContent,$('#stepText').textContent],
 ['trung_tam','Shipper đưa hàng tới trung tâm PTIT','Shipper của đối tác lấy hàng ở cửa hàng rồi chỉ chạy tới trung tâm gần đó. Tại đây kiện hàng được cân và gắn vào drone. Đủ pin cho cả chuyến thì drone mới cất cánh.'],
 ['bia','Drone bay tới tủ AEON Mall','Drone bay vòng qua vùng cấm và thả hàng xuống đúng ngăn đã giữ. Phần mềm theo dõi cả chuyến và báo trạng thái về ứng dụng đối tác.'],
 ['tu','Khách nhận mã QR để mở tủ','Khi hàng đã ở đúng ngăn, GrabAir trả mã QR về ứng dụng đối tác. Khách quét mã tại tủ. Trạng thái nhận hàng được gửi lại để đối tác hoàn tất đơn.']
]
const track=document.querySelectorAll('.track button')
let step=0
function go(n){
 const full=$('#condition').value==='full'
 step=full?0:n
 track.forEach((t,i)=>{t.setAttribute('aria-pressed',i===step);t.disabled=full&&i>0})
 const [image,title,body]=steps[step]
 $('#mock').hidden=step!==0
 $('#scenePic').hidden=!step
 if(image){$('#scenePic').src='hinh/'+image+'.webp';$('#scenePic').alt=title}
 $('#stepNo').textContent=full?'Kiểm tra tuyến':'0'+(step+1)+' / 04'
 $('#stepTitle').textContent=full?'Ứng dụng giữ phương án đường bộ':title
 $('#stepText').textContent=full?'GrabAir trả kết quả tủ hết chỗ trước khi khách xác nhận. Đối tác có thể tiếp tục giao bằng đường bộ. Không tạo chuyến bay hoặc giữ drone.':body
 const methods=document.querySelectorAll('.method')
 methods[0].classList.toggle('selected',full)
 methods[1].classList.toggle('selected',!full)
 methods[1].classList.toggle('unavailable',full)
 $('#eta').textContent=full?'Hết chỗ':'14 phút'
 $('#prev').disabled=!step
 $('#next').firstChild.nodeValue=full?'Thử khi tủ còn chỗ ':step===3?'Xem lại từ đầu ':'Bước tiếp theo '
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#scene').animate([{clipPath:'inset(0 14% 0 0)',opacity:.6},{clipPath:'inset(0)',opacity:1}],{duration:330,easing:'ease-out'})
}
track.forEach((b,i)=>b.onclick=()=>go(i))
$('#condition').onchange=()=>go(0)
$('#prev').onclick=()=>go(Math.max(0,step-1))
$('#next').onclick=()=>{
 if($('#condition').value==='full'){$('#condition').value='ok';go(0)}
 else go((step+1)%4)
}
rail[0].setAttribute('aria-expanded','false');rail[0].onclick.call(rail[0])                 // mở sẵn dịch vụ đầu tiên
})();
