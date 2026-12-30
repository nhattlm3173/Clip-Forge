# Tập bánh răng theo định dạng cũ

`episodes/gear-demo.json` là tập mẫu. Các trường chính:

| Trường | Ý nghĩa |
|---|---|
| `title` | Tiêu đề hiển thị đầu video |
| `duration` | Tổng thời lượng, đơn vị giây |
| `fps` | Số frame/giây khi xuất |
| `audio` | Đường dẫn file giọng kể, để rỗng nếu chưa có |
| `shots` | Danh sách cảnh, thời điểm, phụ đề và camera |
| `tracks` | Các mốc số cho chuyển động của vật thể mẫu |

Một shot:

```json
{
  "from": 3,
  "to": 6.5,
  "caption": "Hãy nhìn chỗ các răng chạm nhau.",
  "camera": { "x": 0.42, "y": 1.55, "zoom": 1.5 },
  "highlight": true
}
```

`from` tính cả thời điểm bắt đầu; `to` là thời điểm chuyển sang shot kế tiếp. Các shot nên phủ kín từ giây 0 đến `duration`, không chồng nhau. Camera đang dùng ống kính trực giao: `x`, `y` là điểm nhìn trung tâm; `zoom` càng lớn thì ảnh càng cận.

Một track là các cặp `[thời điểm, giá trị]`, được nội suy mượt giữa các mốc:

```json
"robotArm": [[0, -0.1], [2.2, -1.1], [5, -0.2]]
```

Trong tập mẫu có `gearSpeed`, `robotArm`, `rigTurn`. Các track này gắn với đạo cụ hiện tại trong `legacy.js`; khi đổi sang đối tượng mới, thêm logic đọc track mới vào `renderAt(t)`.

## Thêm giọng kể

Đặt file của bạn, ví dụ `audio/voice.wav`, rồi đổi JSON thành:

```json
"audio": "audio/voice.wav"
```

Giữ file tiếng nói rõ, không bị cắt đầu/cuối. Script sẽ xuất video đúng `duration`; âm thanh ngắn hơn được đệm bằng im lặng. Nếu lời kể dài hơn, hãy chỉnh `duration` và các shot để không bị cắt.

## Xuất tập khác

Trong PowerShell:

```powershell
$env:EPISODE = 'episodes/ten-tap-moi.json'
$env:OUTPUT = 'dist/ten-tap-moi.mp4'
npm run render
```

Để xem thử tập khác trên web, mở `http://127.0.0.1:4173/?episode=episodes/ten-tap-moi.json`.

