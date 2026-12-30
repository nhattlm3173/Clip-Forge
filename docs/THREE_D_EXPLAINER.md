# Thiết kế video giải thích bằng 3D

Clip tham khảo người dùng gửi là video giải thích ngắn: đặt câu hỏi ngay đầu, cho thấy vật thể, cắt sang cận cảnh bộ phận bên trong, dùng nhân vật và hình minh họa để làm rõ cơ chế, rồi kết bằng một ý dễ nhớ. Project mẫu áp dụng **cấu trúc kể chuyện tổng quát đó** với kịch bản, nhân vật và thiết kế riêng, hoàn toàn bằng 3D.

## Cảnh 3D nên có

1. **Hero shot:** toàn bộ vật thể và nhân vật trong cùng khung để người xem biết mình đang xem gì.
2. **Cutaway hoặc exploded view:** tách vỏ, ẩn một phần mesh hoặc cho camera đi vào bên trong để giải thích cấu tạo.
3. **Macro shot:** phóng to chỗ xảy ra tác động. Giảm tốc chuyển động nếu chi tiết nhanh.
4. **Cause → effect:** tô sáng một bộ phận, cho nó chuyển động, rồi tô sáng bộ phận bị tác động.
5. **Recap shot:** trở lại toàn cảnh và chốt một câu.

Three.js phù hợp khi cần quay lại một vật thể dưới nhiều góc, xoay cơ cấu chính xác hoặc làm nhiều tập dùng cùng model. Với đối tượng thật, model nên được dựng/rig trong Blender rồi đưa vào Three.js; code sẽ điều khiển camera, ánh sáng, các animation clip và timeline.

## Quy tắc để video dễ xem trên điện thoại

- Mỗi cảnh chỉ nhấn một thông tin chính.
- Giữ chi tiết được giải thích ở vùng giữa khung hình.
- Dùng ánh sáng, màu hoặc thay đổi camera để dẫn mắt; tránh quá nhiều bộ phận cùng chuyển động.
- Xem lại ở kích thước điện thoại. Phụ đề đủ lớn và tránh sát mép dưới.
- Thu lời kể trước khi khóa nhịp dựng và thời điểm chuyển cảnh.

## Giới hạn của bản mẫu

Robot và bánh răng là model 3D tạo bằng hình học cơ bản. Động tác chỉ gồm xoay và di chuyển một số nhóm mesh; chưa có facial rig, đồng bộ môi, mô phỏng vật lý hoặc lời đọc. Để làm series có nhân vật nói và biểu cảm, bước nâng cấp là model `.glb` có rig, clip biểu cảm và dữ liệu khẩu hình theo lời kể.
