# Phối chuyển động cho video 3D

Chạy `npm run dev` và mở [thư viện động tác](http://127.0.0.1:4173/library.html). Chọn nhân vật, tìm động tác bằng tiếng Việt, điều chỉnh tốc độ và xem trước. Nút **Nối động tác** đưa động tác đang chọn vào chuỗi, sau đó chọn động tác tiếp theo. Bấm tên có dấu × để bỏ một bước. Nút **Sao chép** lấy JSON cho một cảnh. Khai báo cast và props như gợi ý bên dưới mã.

Một tập mẫu sử dụng 6 góc quay và hiệu ứng nằm trong [hop-qua.json](../episodes/hop-qua.json). Chạy `npm run catalog -- action` để tra tên động tác. Thay action bằng gesture, mood, motion, scene, camera, effect hoặc transition để tra nhóm khác.

## Một cảnh có nhiều nhịp

```json
{
  "seconds": 4,
  "caption": "Cáo nghe thấy tiếng động sau lưng.",
  "camera": "chase",
  "actors": {
    "cam": {
      "action": ["listen", {"action":"run_scared","weight":2}, "hide"],
      "at": [-2,0,0],
      "to": [2,0,0],
      "intensity": 0.95
    }
  }
}
```

Cáo lắng nghe 1 giây, chạy 2 giây rồi trốn 1 giây. Khi bỏ weight, các bước chia đều thời gian. Nếu chuỗi có bước di chuyển, chỉ những bước này được chia quãng đường theo trọng số. Nếu cả chuỗi đứng yên mà có to, nhân vật trượt dần theo đường đã chỉ định. Engine chuyển tư thế trong tối đa 0,23 giây đầu mỗi bước. Để người xem kịp nhận ra động tác, nên chừa khoảng 0,6 giây trở lên cho mỗi bước.

### Danh mục theo mục đích

| Mục đích | Tên động tác |
|---|---|
| Di chuyển | walk, run, run_scared, sneak, march, tiptoe, limp, skip, fly, slide, jump, hop, leap |
| Đối thoại | wave, point, talk, nod, shake, salute, listen, shrug, explain, whisper, shout, clap, plead, bow |
| Phản ứng | think, surprise, laugh, cry, shiver, angry_stomp, dizzy, proud, sigh, panic, cheer, celebrate |
| Tương tác | reach, carry, present, shield, push, pull, lift, toss, catch, kick, punch, dodge, hide |
| Sinh hoạt | idle, look_around, look_up, stretch, dance, sleep, yawn, wake, crouch, spin, faint |

### Ghép song song

- `{"action":"walk","gesture":"wave","mirror":true}` đi bộ và vẫy tay phía bên kia. Các cử chỉ ghép được gồm wave, point, talk, nod, shake, think, reach, salute, look_around, look_up, listen, shrug, explain, whisper, shout, clap, carry, present, plead, shield và stretch.
- `gesture` thay các phần tư thế mà cử chỉ điều khiển trong toàn cảnh. Muốn nhân vật đi rồi mới vẫy thì dùng mảng action. Để vẫy trong lúc đi, dùng gesture. Nếu ghép hai động tác cùng điều khiển miệng hay cánh tay, cử chỉ sẽ được ưu tiên trên phần đó.
- `mood` nhận normal, happy, sad, wow, angry, sleepy, scared, curious, shy và determined. `lookAt` nhận ID khác đang có trong khung. Hướng đầu tự giới hạn, khi hai người đối diện nên xoay thêm yaw khoảng ±25 độ.
- `intensity` từ 0 đến 1.5 thay biên độ tư thế. Mức 0.65–0.9 cho cảnh nhẹ và 1–1.2 cho phản ứng mạnh. `speed` tác động nhịp lặp. Với động tác đơn như spin, kick, lift, toss, hãy đổi seconds hoặc weight để điều chỉnh thời gian.
- `run_scared` tăng tốc, ngoái đầu và tạo bụi khi không có hiệu ứng khác. Dùng chase để máy quay rung nhẹ theo nhịp chạy. leap là một cú bật dài, jump và hop có thể lặp.

## Tay, đạo cụ và hướng nhìn

```json
{
  "seconds": 3,
  "camera": "auto",
  "actors": {
    "cam":{"action":["carry","present"],"yaw":25},
    "bong":{"action":["surprise","clap"],"lookAt":"qua","yaw":-25}
  },
  "props":{"qua":{"heldBy":"cam","scale":0.6}}
}
```

Đăng ký qua là gift ở cấp tập. heldBy đặt tâm đồ vật gần trung điểm hai bàn tay. Mỗi nhân vật cầm một vật, không dùng at hoặc to trên vật đang cầm. Engine tự tạo tư thế ôm khi đi. Nếu chọn gesture thủ công, ưu tiên carry hoặc present để tránh đặt tay lệch vật. Thử scale 0.45–0.7 cho quả táo, hộp quà và quả bóng.

- `sync` là ID diễn viên trong cảnh. Dùng để đồng bộ tỉ lệ quãng đường của đạo cụ với người chạy. Đạo cụ vẫn cần at và to riêng. Xem cảnh thứ ba trong hop-qua.
- `motion` nhận still đứng yên, float lơ lửng, spin xoay phẳng, twirl xoay dọc, bounce nảy, roll lăn ngang, pulse co giãn, arc tung theo cung, drop rơi nhanh dần, wobble lắc nhẹ dần, pop bật lớn, shake rung và swing đung đưa.
- Khi tung vật, chia ba nhịp với heldBy ở tay người ném, motion arc giữa hai điểm rồi heldBy ở tay người nhận. Đặt tọa độ cất và hạ gần bàn tay. Không có mô phỏng va chạm hoặc tự bắt vật. talk dùng nhịp miệng mô phỏng và chưa khớp âm vị giọng đọc.

## Camera, chuyển cảnh và hiệu ứng

| Góc máy | Tình huống |
|---|---|
| auto | Tự căn khung bao quanh nhóm hoặc ID focus. Hữu ích khi có nhiều người. |
| wide, medium, close | Toàn cảnh, trung cảnh, cận. |
| push, pull | Tiến gần hoặc lùi dần. |
| follow, chase | Theo chủ thể hoặc rượt đuổi có rung nhẹ. |
| orbit, reveal | Xoay quanh chủ thể hoặc mở từ cận ra toàn. |
| low, high | Góc thấp hoặc nhìn từ trên xuống. |
| portrait, impact | Nhấn nét mặt hoặc zoom nhanh kèm rung ngắn đầu cảnh. |

Dùng focus là ID có trong cảnh. Các góc bám chủ thể lấy đối tượng đầu tiên khi không có focus. Với góc cận, chỉ đưa người cần quay vào cảnh. Dùng auto hoặc wide cho các pha tung đồ vật cần thấy cả người gửi lẫn người nhận.

- `transition` đặt ở cảnh đi vào. cut cắt thẳng. match cần cùng scene, kế thừa điểm cuối, yaw và scale nếu không chỉ định. Tư thế, đạo cụ chung và camera chuyển trong tối đa 0,36 giây. Khai báo lại ID cần giữ, cùng lookAt nếu muốn duy trì hướng mắt. fade tối dần ở cuối cảnh trước rồi sáng lại, flash dùng ánh sáng ngắn.
- `effect` chọn một trong none, rain, snow, fireflies, confetti, sparkles, leaves, dust, petals. Có thể đặt mặc định camera, effect và transition ở cấp tập. Mỗi cảnh có thể ghi đè.
- Chạy `npm run board -- ten-tap` để xem từng khung giữa. Tua trang xem thử qua đầu và cuối cảnh, nhất là khi đổi focus, chuyển từ cầm sang tung, hoặc dùng camera gần. Xem lại MP4 khi có giọng đọc để kiểm tra nhịp.
