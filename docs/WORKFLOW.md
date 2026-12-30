# Từ ý tưởng đến MP4

## 1. Chọn câu chuyện

Chọn một tình huống, một biến cố và một kết thúc. Ví dụ trong [Ngôi sao đi lạc](../episodes/sao-nho.json), Cáo gặp ngôi sao rơi, Thỏ đề nghị cùng nhảy và cả hai đưa ngôi sao về trời. Mỗi câu kể nên gắn với hành động có thể nhìn thấy. Với video giải thích, kiểm tra kiến thức trước khi dựng.

## 2. Chọn tài sản và tạo tập

Chạy `npm run catalog` để tra tên có sẵn, hoặc mở [tập giới thiệu](http://127.0.0.1:4173/?episode=episodes/thu-vien.json) khi server đang chạy. Tạo file mới bằng `npm run new -- qua-sinh-nhat`. Sửa `episodes/qua-sinh-nhat.json` theo [cú pháp tập phim](EPISODE_FORMAT.md).

Đặt tên nhân vật ổn định trong cast và khai báo đạo cụ ở props. Chọn một bối cảnh chung, sau đó viết từng cảnh bằng seconds, caption, actors và props. Dùng `"transition":"match"` ở cảnh sau để nối chuyển động trong cùng bối cảnh. Xem [hướng dẫn phối động tác](BALANCED.md). Thêm camera và focus sau khi đã có hành động chính.

Nếu có giọng đọc, nghe trước để chia thời gian theo lời. Đặt đường dẫn như `"audio":"audio/qua-sinh-nhat.wav"` ở cấp tập. Có thể dùng một file đã trộn giọng và hiệu ứng. Để trống nếu chỉ xuất hình.

## 3. Kiểm tra trước khi xuất

```powershell
npm run check -- qua-sinh-nhat
npm run board -- qua-sinh-nhat
```

Lệnh check báo trường lỗi theo chỉ số bắt đầu từ 0. Chẳng hạn `shots[1].actors.cam.action` là động tác của cam ở cảnh thứ hai. Mở `dist/qua-sinh-nhat-board.png` và kiểm tra chủ thể, chữ, khoảng trống, màu và điểm chuyển cảnh. Mỗi cảnh chỉ lấy một khung ở giữa.

Chạy `npm run dev`, chọn tập trên [trang xem thử](http://127.0.0.1:4173), tải lại sau mỗi lần sửa. Tua qua các đoạn chạy, nhảy và cận cảnh để phát hiện lúc nhân vật lọt khỏi khung hoặc che nhau. Giữ nhân vật chính ở giữa, tránh để chi tiết quan trọng sát mép phải và đáy video.

## 4. Xuất và duyệt

Chạy `npm run render -- qua-sinh-nhat` rồi xem `dist/qua-sinh-nhat.mp4` trên điện thoại. Kiểm tra cả đầu và cuối file tiếng khi có âm thanh. Mỗi lần render ghi lại MP4 theo tên tập. Muốn giữ bản trước, chọn đường dẫn khác bằng biến môi trường OUTPUT.

## Khi cần mở rộng thư viện

- `engine/episode.js` tổng hợp danh mục, kiểm tra dữ liệu và tính thời gian theo giây. Trang `library.html` dùng cùng engine với bản xuất MP4.
- `engine/characters.js` tạo nhân vật, `engine/props.js` tạo đạo cụ, `engine/shapes.js` chứa hình khối dùng chung.
- `engine/actions.js` chứa các động tác. `engine/motion.js` đặt lại tư thế theo thời gian tuyệt đối để tua thuận và ngược nhất quán.
- `engine/world.js` tạo bối cảnh và đèn, `engine/director.js` ghép cảnh, `engine/camera.js` đặt máy quay và `engine/effects.js` dựng hiệu ứng.
- `main.js` xử lý xem thử, `render.mjs` tạo ảnh tổng hợp và MP4. `legacy.js` chỉ phục vụ tập cũ.

Khi thêm tài sản hoặc hành động, cập nhật danh mục và phần dựng tương ứng, chạy `npm test`, sau đó thử một cảnh mẫu. Với tập dùng thư viện hiện tại, chỉ cần viết JSON.

