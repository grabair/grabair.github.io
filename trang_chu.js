// Trang chủ: sáu món của hệ thống và bốn bước của một đơn hàng
(() => {
const $=s=>document.querySelector(s)
// ảnh, kiểu đặt ảnh, tên, mô tả, những gì đội làm, tình trạng, liên kết
const solutions=[
 ['trung_tam','','Drone giao hàng','Drone bay chặng từ trung tâm tới tủ gần khách. Giới hạn đang thử là 2,5 kg mỗi kiện và 5 km mỗi chặng.',
  ['Thiết kế drone chở và thả kiện hàng','Bộ điều khiển và linh kiện phổ biến, dễ thay','Cách nối drone của hãng khác vào cùng hệ thống'],'Drone đã bay thử trong sân. Chưa chở hàng và chưa nối với phần mềm.','du-an.html#bay-thu','Xem video bay thử'],
 ['noc_trung_tam','','Trung tâm có chỗ sạc','Shipper mang hàng tới đây. Nhân viên cân hàng, gắn lên drone. Drone đỗ ở trung tâm thì được sạc để chờ chuyến sau.',
  ['Quy trình cân và gắn hàng lên drone','Đủ pin cho cả chuyến mới cho cất cánh','Drone tự về trung tâm gần nhất khi có sự cố'],'Việc sạc và cất cánh đã chạy trong phần mềm mô phỏng. Bãi đáp và chỗ sạc thật chưa dựng.','ban-do.html','Xem các trung tâm trên bản đồ'],
 ['tu','','Tủ nhận hàng','Tủ đặt gần chỗ khách ở. Drone đáp xuống nóc tủ, thả hàng vào ngăn đã giữ cho đơn, khách có 2 tiếng để ra lấy.',
  ['Mẫu tủ nhiều ngăn và mạch mở khoá','Bãi đáp ngay trên nóc tủ','Ngăn được giữ từ lúc khách đặt đơn'],'Phần mềm giữ ngăn đã chạy. Tủ mẫu đang làm.','cach-giao.html','Xem lúc hàng xuống tủ'],
 ['ban_do_bay','','Phần mềm điều hành bay','Phần mềm chọn trung tâm và drone cho từng đơn, tìm đường tránh vùng cấm và theo dõi pin. Giữa chuyến có thay đổi thì tìm đường khác hoặc cho drone quay về.',
  ['Thuật toán chọn drone và tìm đường tránh vùng cấm','Xử lý mất sóng, yếu pin, bị chặn đường','Dữ liệu đơn hàng, chuyến bay nằm ở máy chủ của đội'],'Đã chạy trọn một đơn với drone ảo. Mã nguồn để mở.','du-an.html','Xem màn hình điều phối'],
 ['ung_dung_trong','vua cam','Kết nối ứng dụng','Ứng dụng giao nhận hỏi thử, đặt đơn và nhận tin qua cổng kết nối. Khách không phải cài thêm ứng dụng nào.',
  ['Trả lời số phút và tủ còn chỗ trước khi khách đặt','Báo về ứng dụng mỗi khi đơn đổi trạng thái','Mỗi lần gọi đều kèm chữ ký để chống giả mạo'],'Đã chạy với một ứng dụng mẫu do đội viết.','doi-tac.html','Xem cách kết nối'],
 ['phieu_qr','vua sang','Mở tủ bằng mã QR','Hàng vào tủ thì khách nhận mã QR ngay trong ứng dụng. Khách đưa mã vào máy quét ở tủ thì ngăn có hàng mở ra.',
  ['Mã dùng một lần, hết giờ là hết hạn','Nhắc khách và cho xin thêm giờ lấy hàng','Quy trình thu hồi hàng không ai lấy'],'Đã chạy trong phần mềm. Chưa nối với khoá tủ thật.','cach-giao.html','Xem cách nhận hàng']
]
const mon=document.querySelectorAll('.mon button')
function xem(i){
 mon.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 const [image,kieu,title,body,tu_lam,tinh_trang,di,chu]=solutions[i],pic=$('#solutionPic')
 pic.src='hinh/'+image+'.webp';pic.alt=title;pic.className=kieu
 $('#solutionTitle').textContent=title
 $('#solutionText').textContent=body
 $('#tu_lam').replaceChildren(...tu_lam.map(v=>Object.assign(document.createElement('li'),{textContent:v})))
 $('#tinh_trang').textContent=tinh_trang
 $('#solutionLink').href=di;$('#solutionLink span').textContent=chu
}
mon.forEach((b,i)=>b.onclick=()=>xem(i))
xem(0)
addEventListener('load',()=>solutions.forEach(([t])=>{new Image().src='hinh/'+t+'.webp'}))   // tải sẵn để bấm là có ảnh ngay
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
 $('#stepTitle').textContent=full?'Shipper giao thẳng':title
 $('#stepText').textContent=full?'GrabAir báo tủ hết chỗ trước khi khách bấm đặt. Ứng dụng chuyển sang cho shipper giao tận nơi, không có chuyến bay nào được tạo.':body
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
})();
