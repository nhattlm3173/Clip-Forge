# ClipForge · Hoạt hình 3D dọc

Mỗi tập là một file JSON trong `episodes/`. Three.js dựng hình, Playwright chụp khung hình và FFmpeg ghép MP4 H.264 ở 1080 × 1920. Project dùng Node.js, Chrome và Windows x64. Chạy `npm ci` khi cài máy mới.

## Thử động tác và phối cảnh

Mở [thư viện 3D](http://127.0.0.1:4173/library.html) sau khi chạy `npm run dev`. Thử 251 động tác, nối thành chuỗi, thêm cử chỉ, đạo cụ, biểu cảm, hiệu ứng và camera. Sao chép JSON vào shots của tập mới.

- [Nhật · Dev quèn lương 5 củ](http://127.0.0.1:4173/?episode=episodes/1759.json) diễn bằng ánh mắt, dáng đi và sáu động tác với điện thoại. [Xem kịch bản](episodes/1759.json) hoặc [thử cảnh đứng hình](http://127.0.0.1:4173/library.html?action=deadpan).
- [Hộp quà biết chạy](http://127.0.0.1:4173/?episode=episodes/hop-qua.json) minh họa cách chạy rượt đuổi, đồng bộ đạo cụ, nối cảnh và cầm quà.
- [Hướng dẫn phối chuyển động](docs/BALANCED.md) có danh mục theo tình huống và ví dụ JSON.
- [Chỉ dẫn dành cho model nhỏ](AGENTS.md) tóm tắt quy trình tạo tập. Dùng `npm run catalog -- action` để chỉ xem tên động tác.

## Dùng Nhật cho tập mới

Chạy `npm run new -- ten-tap nhat`. [Hướng dẫn viết tập bằng JSON](docs/NHAT.md) có 10 nhóm riêng cho Nhật và cách phối cử chỉ, nét mặt, lời thoại. Thử [gõ code tại bàn](http://127.0.0.1:4173/library.html?action=typing_code) hoặc xem [Một dòng thôi](http://127.0.0.1:4173/?episode=episodes/nhat-tang-ca.json) và [kịch bản](episodes/nhat-tang-ca.json).

## Sáu động tác trong tập ngày lương

Chọn nhóm **Nhật · Dev** trong thư viện. Mỗi động tác trong nhóm tự chọn Nhật, phòng trọ và góc máy. Khi viết JSON, khai báo `"cast":{"nhat":"nhat"}` và `"scene":"apartment"`. Điện thoại có sẵn trong sáu động tác này. Để tay rảnh khi đi, dùng `walk` với `at` và `to`.

| Động tác | Nhịp diễn | Thời lượng gợi ý |
|---|---|---|
| `check_phone` | Nâng máy, đọc tin | 2,4 giây |
| `payday` | Khẽ cười khi đọc tin vui | 1,8 giây |
| `double_take` | Khựng lại rồi cúi sát để đọc lại | 1,9 giây |
| `side_eye` | Liếc ngang rồi mới quay đầu | 1,9 giây |
| `deadpan` | Nhìn vào máy quay, hạ điện thoại, giữ mặt tỉnh | 3,2 giây |
| `fake_smile` | Ngừng một nhịp rồi cười gượng | 2,5 giây |

Ví dụ hai cảnh nối tiếp trong `shots`. Dùng `notice` để hiện thông báo ngắn ở trên, `caption` cho câu chốt ở dưới. Khi đổi nội dung và thời lượng, bỏ trường `audio` của tập cũ hoặc thay bằng tệp khớp với nhịp mới.

```json
[
  {"seconds":3.2,"camera":"portrait","actors":{"nhat":"deadpan"},"notice":"SẾP    ·    17:59\nEm rảnh 5 phút không?"},
  {"seconds":2.5,"camera":"portrait","transition":"match","actors":{"nhat":"fake_smile"},"caption":"Lần trước là 5 phút tới 10 giờ đêm."}
]
```

## Xem và tạo tập

Chạy `npm run dev`, mở [trang xem thử](http://127.0.0.1:4173) rồi chọn tập ở đầu trang. Tua để dừng ở một thời điểm. Tải lại trang sau khi sửa JSON. Bản xem trước chỉ có hình và phụ đề. Nếu có file âm thanh, bản MP4 sẽ ghép âm thanh đó.

Trong cửa sổ PowerShell thứ hai ở thư mục project, tạo tập và mở file vừa tạo để sửa.

```powershell
npm run new -- mon-qua
npm run catalog
```

Sau khi sửa `episodes/mon-qua.json`, chạy lần lượt các lệnh sau.

```powershell
npm run check -- mon-qua
npm run board -- mon-qua
npm run render -- mon-qua
```

Ảnh tổng hợp lưu ở `dist/mon-qua-board.png`, mỗi cảnh lấy một khung hình ở giữa. Video lưu ở `dist/mon-qua.mp4`. Chạy lại sẽ thay kết quả cùng tên. Lệnh `new` bảo vệ file JSON đã có.

## Giao việc cho model nhỏ

Đọc [chỉ dẫn ngắn cho model](AGENTS.md). Có thể dùng nguyên yêu cầu dưới đây và đổi chủ đề.

> Tạo tập mon-qua dài khoảng 18 giây, kể chuyện Cáo và Thỏ tặng nhau cùng một món quà. Chỉ dùng thư viện sẵn có. Kiểm tra JSON, tạo ảnh tổng hợp, xem và sửa bố cục rồi xuất MP4.

- [Ngôi sao đi lạc](episodes/sao-nho.json) là tập mặc định. [Gặp gỡ cả đội](episodes/thu-vien.json) dùng cả sáu nhân vật.
- [Cách làm từng tập](docs/WORKFLOW.md) và [cú pháp JSON](docs/EPISODE_FORMAT.md) mô tả các tùy chọn.
- [Tập bánh răng](episodes/gear-demo.json) dùng riêng `legacy.js` và [định dạng cũ](docs/LEGACY.md). Chạy `npm run render -- gear-demo` để xuất lại.
- `npm test` kiểm tra timeline, nhân vật và đạo cụ. `npm run check` kiểm tra tất cả các tập.
- Có thể đặt `CHROME_PATH` cho Chrome hoặc Edge, `FPS` cho tốc độ xuất, `OUTPUT` cho đường dẫn MP4, `KEEP_FRAMES=1` để giữ thư mục ảnh. Nếu không truyền tên tập, lệnh xuất dùng `EPISODE` hoặc mặc định `sao-nho`.
