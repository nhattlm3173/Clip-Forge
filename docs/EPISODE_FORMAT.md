# Cú pháp tập phim

Mẫu đầy đủ có trong [sao-nho.json](../episodes/sao-nho.json) và [thu-vien.json](../episodes/thu-vien.json). Đọc danh mục hiện hành bằng `npm run catalog`. Mỗi phần tử trong `shots` tạo một cú máy.

```json
{
  "title": "Quả bóng ở đâu?",
  "fps": 24,
  "scene": "meadow",
  "cast": {"meo": {"type":"cat", "color":"#ef9c44", "scale":0.9}},
  "props": {"bong": "ball"},
  "shots": [
    {
      "seconds": 3,
      "caption": "Bóng lăn nhanh quá!",
      "camera": "follow",
      "focus": "meo",
      "actors": {"meo":{"action":"run","mood":"wow","at":[-1.6,0,0],"to":[0.6,0,0],"yaw":50}},
      "props": {"bong":{"at":[-0.55,0.5,0.4],"to":[1.65,0.5,0.4],"motion":"roll"}}
    },
    {
      "seconds": 2,
      "camera":"close",
      "actors":{"meo":"think"},
      "caption":"Mèo chợt nghĩ ra một cách."
    }
  ]
}
```

## Cấp tập

- `title` bắt buộc, hiện tối đa 2,5 giây đầu cảnh mở. `fps` mặc định 24, nhận số nguyên 1–60. `scene` mặc định là meadow.
- `audio` là đường dẫn tương đối từ gốc project, ví dụ `audio/voice.wav`. Có thể bỏ qua. File ngắn được đệm im lặng và file dài bị cắt ở cuối tập. Bản xem trước trên web không phát tiếng.
- `cast` và `props` gán một ID riêng cho từng nhân vật hoặc đạo cụ. ID bắt đầu bằng chữ cái tiếng Anh, có thể thêm số, dấu gạch ngang và gạch dưới. Dùng chuỗi tên mẫu hoặc object có `type`, `scale` (0.05–6), `color` (#RRGGBB). Màu tác động lên phần chính của mẫu.
- `shots` là mảng theo thứ tự thời gian. Engine tự cộng `seconds` để tính thời lượng và mốc chuyển cảnh.

## Cấp cảnh

| Trường | Cách dùng |
|---|---|
| seconds | Số giây từ một khung hình đến 600. Ở 24 fps nên dùng bội số 0,25 giây cho dễ căn. |
| caption | Văn bản ngắn. Có thể bỏ trống. |
| scene | Đổi bối cảnh riêng cho cảnh này. Dùng meadow, night, studio hoặc lab. |
| actors, props | Chỉ các ID ở đây xuất hiện. Cần ít nhất một đối tượng. Dùng transition match để nối vị trí từ cảnh trước. |
| camera | auto căn khung theo nhóm. wide là mặc định khi không khai báo camera ở cấp cảnh hoặc cấp tập. Xem đủ 14 góc máy trong hướng dẫn bên dưới. |
| focus | ID có trong cảnh. Khi đặt, camera hướng theo đối tượng. close và follow tự chọn đối tượng đầu nếu thiếu focus. |

## Tư thế, tọa độ và chuyển động

Viết tắt `"cam":"wave"` trong actors tương đương `"cam":{"action":"wave"}`. Trong props, chuỗi viết tắt chỉ motion. Các thuộc tính dùng chung gồm những trường sau.

- `at` và `to` là [x,y,z] lúc bắt đầu và kết thúc. Trục x hướng phải, y hướng lên, z hướng về người xem. Khi không khai báo to, đối tượng ở yên tại at trong khi thực hiện động tác. Mặc định sắp từ trái sang phải, cách nhau 2 đơn vị trong từng nhóm. Dùng at cho đạo cụ để tránh chồng lên người.
- Ở wide, tâm khung x=0, hai mép khoảng ±2,7. Mặt sàn y=0. Gốc nhân vật, tree và flower ở chân. Đạo cụ khác có gốc ở tâm. Đặt ball tại y=0,5, gift tại y=0,44 khi scale=1. Nhân vật cao khoảng 3 đơn vị.
- `yaw` tính bằng độ, dương quay sang phải. Nếu không cung cấp yaw, động tác di chuyển ngang tự xoay 51 độ theo hướng đi. `scale` ghi đè kích thước cho riêng cảnh. `speed` từ 0.05 đến 10, mặc định 1, điều chỉnh tần số động tác lặp.
- Xem [cách phối 63 động tác, 14 góc máy và hiệu ứng](BALANCED.md) hoặc chạy `npm run catalog` để tra các giá trị được hỗ trợ. Các trường camera, effect, transition có thể đặt ở cấp tập và ghi đè cho từng cảnh.
- Nhân vật gồm fox, bunny, bear, panda, cat, robot. Đạo cụ gồm star, ball, apple, gift, cloud, tree, flower, rocket, gear, crystal, moon.

Xem [định dạng riêng của tập bánh răng](LEGACY.md) nếu sửa gear-demo.
