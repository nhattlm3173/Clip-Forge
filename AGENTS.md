# Tạo tập hoạt hình từ thư viện

Tạo `episodes/<ten-tap>.json` bằng `npm run new -- ten-tap`. Với yêu cầu làm tập thông thường, chỉ sửa JSON. Xem mẫu [Hộp quà biết chạy](episodes/hop-qua.json). Tập gear-demo là định dạng cũ.

## Tập về Nhật

Chạy `npm run new -- ten-tap nhat`. Chỉ cần sửa JSON. Tra nhóm bằng `npm run catalog -- nhat`, lấy tên trong nhóm bằng `npm run catalog -- nhat desk`, hoặc xem một cảnh bằng `npm run catalog -- nhat typing_code`. Có 10 nhóm riêng cho cast `nhat`. Xem [mẫu](episodes/nhat-tang-ca.json) và [hướng dẫn](docs/NHAT.md) khi cần.

- Ví dụ `{"seconds":4,"camera":"work","actors":{"nhat":{"action":"typing_code","gesture":"adjust_glasses","reaction":"boss_appears","reactAt":0.54}}}`. Chọn tối đa một cử chỉ và một phản ứng. Để thời gian cho nhân vật khựng lại trước câu chốt.
- Nhóm desk tự dựng bàn, chair tự dựng ghế. Giữ `"setup":"desk"` nếu cắt sang cận mặt khi vẫn ở bàn. Tách cảnh đi và ngồi. Nhóm travel cần at, to. Điện thoại, cốc, bánh có sẵn trong động tác tương ứng.
- Với tập khác, dùng mẫu bên dưới.

```json
{
  "title":"Chuyến giao quà", "camera":"auto", "scene":"meadow",
  "cast":{"cam":"fox","bo":"bear"}, "props":{"qua":"gift"},
  "shots":[
    {"seconds":4,"caption":"Cáo chạy đến nhà Gấu.","camera":"chase",
     "actors":{"cam":{"action":["look_around","run"],"at":[-2,0,0],"to":[0,0,0]}},
     "props":{"qua":{"heldBy":"cam","scale":0.6}}},
    {"seconds":3,"caption":"“Quà của cậu đây!”","effect":"petals",
     "actors":{"cam":"present","bo":{"action":["surprise","clap"],"lookAt":"cam"}},
     "props":{"qua":{"heldBy":"cam","scale":0.6}}}
  ]
}
```

- Dùng `npm run catalog` lấy danh mục hoặc `npm run catalog -- action` lấy riêng động tác. Không tự đặt tên ngoài danh mục. Tên file ASCII chữ thường và dấu gạch ngang. Viết phụ đề tiếng Việt tự nhiên.
- Mỗi cảnh chỉ hiện ID có trong actors và props. Một người tự đứng giữa, hai người đứng trái/phải. Gốc ở bàn chân, x dương về phải. Khi muốn di chuyển dùng at, to là [x,y,z]. Đạo cụ thường cần y khoảng 0.5. Dùng heldBy để tự bám hai tay, hoặc sync để đi theo nhịp của một nhân vật với at, to riêng.
- Viết ngắn `"cam":"wave"` hoặc `"cam":["listen","panic","hide"]`. Chia thời gian theo tỉ lệ bằng `"action":["listen",{"action":"run_scared","weight":2}]`. Chỉ đoạn di chuyển đi từ at đến to nếu có động tác di chuyển. Dùng `gesture` ghép cử chỉ đồng thời, `mirror` đổi bên, `speed` chỉnh nhịp, `intensity` chỉnh biên độ, `mood` đổi nét mặt.
- Dùng auto cho nhóm, portrait cho phản ứng, chase cho chạy, orbit cho giới thiệu. Đặt focus bằng ID trong cảnh. Dùng transition match để kế thừa vị trí, nối tư thế và camera trong cùng bối cảnh, fade khi đổi nơi. Mặc định cut. Đọc [hướng dẫn](docs/BALANCED.md) khi cần.
- Cộng seconds đúng thời lượng. Mỗi cảnh 2–5 giây thường chỉ cần 1–3 động tác. Chỉ khai báo audio nếu có file thật. Chạy `npm run check -- ten-tap` rồi `npm run board -- ten-tap`. Xem ảnh dist/ten-tap-board.png, sửa nếu chữ hoặc nhân vật bị che. Nếu cần video, chạy `npm run render -- ten-tap` và trả file MP4. Tránh dùng OUTPUT trỏ đến tập khác.
