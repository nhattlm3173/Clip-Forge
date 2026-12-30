# Làm tập về Nhật bằng JSON

## Thử tạo hình Nhật v2

Tập `nhat-v2-thu` có năm cảnh để xem mặt, ngón tay, động tác nghe điện thoại, dáng đi và cử chỉ ôm mặt. Chọn model thử bằng `RENDER_RIG=nhat-v2` khi xuất video. Trên PowerShell, chạy các lệnh sau.

```powershell
$env:RENDER_RIG = 'nhat-v2'
npm run render -- nhat-v2-thu
Remove-Item Env:RENDER_RIG
```

Model thử dùng phần thân trên từ `assets/nhat-v2.glb` và dáng đi của bộ xương Nhật trong engine. Câu thoại mẫu dùng giọng Hải Đăng của VieNeu-TTS chạy cục bộ. Có thể dựng lại GLB từ `tools/build-nhat-v2.py` bằng Blender 4.5.

Chạy `npm run dev` để mở [thư viện](http://127.0.0.1:4173/library.html?action=typing_code). Tìm bằng tiếng Việt có dấu hoặc không dấu, chọn động tác, kéo thanh tua, chọn phản ứng, rồi sao chép JSON của cảnh. Xem [Một dòng thôi](../episodes/nhat-tang-ca.json) để tham khảo nhịp dựng 35,3 giây.

## Quy trình ngắn cho model nhỏ

```powershell
npm run new -- nhat-di-hop nhat
npm run catalog -- nhat
npm run catalog -- nhat desk
npm run catalog -- nhat typing_code
```

Lệnh đầu tạo tập mẫu. Ba lệnh sau lần lượt in mục lục, danh mục của một nhóm và một cảnh JSON dùng được ngay. Chỉ tra các nhóm cần cho kịch bản. Thay nội dung trong `episodes/nhat-di-hop.json`. Các trường sau có thể dùng cùng nhau.

```json
{
  "title":"Nhật họp đột xuất","scene":"apartment","fps":30,
  "cast":{"nhat":"nhat"},
  "shots":[
    {"seconds":4,"camera":"work",
     "actors":{"nhat":{"action":"typing_code","gesture":"adjust_glasses","mood":"exhausted","reaction":"boss_appears","reactAt":0.55}}},
    {"seconds":2.7,"camera":"portrait","notice":"SẾP    ·    17:59\nHọp nhanh năm phút nhé.",
     "actors":{"nhat":{"setup":"desk","action":"slow_blink"}}},
    {"seconds":2.6,"camera":"portrait","transition":"match","caption":"“Dạ. Năm phút múi giờ nào anh?”",
     "actors":{"nhat":{"setup":"desk","action":"forced_grin"}}}
  ]
}
```

## 182 động tác mới cho Nhật

| Nhóm tra cứu | Số lượng | Ví dụ | Máy quay gợi ý |
|---|---:|---|---|
| desk | 32 | [typing_code](http://127.0.0.1:4173/library.html?action=typing_code), debug, tab_switch, keyboard_rage | work, hands |
| reaction | 36 | [boss_appears](http://127.0.0.1:4173/library.html?action=boss_appears), blank_stare, eye_roll, smile_fades | portrait |
| gesture | 24 | [adjust_glasses](http://127.0.0.1:4173/library.html?action=adjust_glasses), check_watch, facepalm | close |
| talk | 22 | [explain_bug](http://127.0.0.1:4173/library.html?action=explain_bug), your_turn, refuse | medium |
| phone | 16 | [answer_call](http://127.0.0.1:4173/library.html?action=answer_call), call_talk, hang_up, selfie | close |
| coffee | 8 | [sip_coffee](http://127.0.0.1:4173/library.html?action=sip_coffee), hot_coffee, coffee_empty | close |
| lunch | 6 | [bite_bread](http://127.0.0.1:4173/library.html?action=bite_bread), chew, food_pause | close |
| chair | 12 | [sit_down](http://127.0.0.1:4173/library.html?action=sit_down), leg_bounce, stand_up | seated |
| body | 16 | [stumble](http://127.0.0.1:4173/library.html?action=stumble), weight_shift, squat_rise | follow |
| travel | 10 | [walk_coffee](http://127.0.0.1:4173/library.html?action=walk_coffee), walk_tired, walk_late | follow |

Tổng toàn dự án là 251 action, gồm 69 động tác từ trước. Các danh sách gesture và reaction là những cách dùng lại action. Chỉ nhân vật loại `nhat` hỗ trợ các nhóm mới.

## Cách phối

- **Nhịp diễn** dùng `action` cho hành động chính, `gesture` cho cử chỉ đồng thời và `reaction` cho phản ứng đến sau. Ví dụ `reactAt: 0.6` trong cảnh 4 giây bắt đầu ở giây 2,4. Mặc định 0,52. Phản ứng ưu tiên các kênh nét mặt nó điều khiển. Cho một phản ứng khoảng 1–2 giây. Đặt câu chốt ở cảnh sau.
- **Tay và chân** chọn một đạo cụ mỗi lần. Điện thoại, cốc, bánh mì, ghế, laptop, phím và chuột nằm sẵn trong nhóm tương ứng. Tránh ghép hai động tác cần cùng một tay, ví dụ chỉnh kính lúc nâng cốc. Dùng `mirror` để đổi bên. Tránh gắn thêm `heldBy` khi tay đang bận.
- **Bàn và ghế** dùng `work` để thấy cả người và bàn, `hands` để quay bàn phím, `portrait` cho câu chốt và `seated` cho toàn thân ngồi. Nhóm desk tự chọn `setup: "desk"`. Nhóm chair dùng `"chair"`. Với phản ứng đơn lẻ, đặt setup tương ứng để giữ đồ đạc trong cảnh mới. Tách cảnh di chuyển ra riêng.
- **Di chuyển** ví dụ `{"action":"walk_tired","at":[-2.8,0,-1],"to":[0,0,0]}` trong 3 giây. Bỏ yaw để mặt hướng theo đường đi. Đổi thời lượng hoặc quãng đường để chỉnh tốc độ đi. Nối các động tác tương thích bằng `["answer_call","call_listen","hang_up"]` trong 7–9 giây.
- **Biến thể** dùng số nguyên `take` từ 0 đến 99 để đổi pha thở, chớp mắt và nhịp lặp như gõ phím. Dùng `speed` cho nhịp lặp, `intensity` cho biên độ biểu cảm và thân người. Động tác tiếp xúc có vị trí đích riêng. Thử mỗi thông số quanh 1 trước.
- **Lời thoại** đặt mốc theo thời lượng các cảnh rồi làm theo [quy trình lồng tiếng](#lồng-tiếng-với-vieneu-tts).

## Lồng tiếng với VieNeu-TTS

Từ kịch bản, ghi người nói, câu đọc và thời điểm bắt đầu cho từng lượt thoại. `caption` và `notice` hiển thị chữ. Để nghe được thông báo, tạo thêm một đoạn thoại cho mỗi lượt AI hoặc hệ thống xuất hiện.

1. Tạo từng câu thành một tệp WAV riêng và dùng cùng một giọng cho mỗi vai xuyên suốt tập. Nhật dùng Hải Đăng, AI A dùng Mai Anh, AI B dùng Thiện Minh và hệ thống dùng Phạm Tuyên trong tập mẫu. [VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS) · [AI nào duyệt trước?](../episodes/nhat-ai-cho-ai.json)
2. Cộng `seconds` của các cảnh trước để xác định mốc bắt đầu cảnh hiện tại. Đặt mỗi câu vào cảnh có phụ đề hoặc thông báo tương ứng. Chừa một nhịp ngắn sau tiếng báo và để câu nói kết thúc trước khi cắt cảnh. Giữ khoảng im lặng nếu câu chốt cần một nhịp nhìn hoặc phản ứng.
3. Trộn các câu thoại và hiệu ứng vào một WAV dài bằng tập, chẳng hạn PCM mono 48 kHz. Lưu vào `audio/` và khai báo đường dẫn ở cấp tập, ví dụ `"audio":"audio/nhat-ai-cho-ai.wav"`. Kiểm tra âm lượng, câu bị cắt và mốc phát trước khi xuất.

Ví dụ tạo hai đoạn thoại. Có thể viết từ viết tắt theo cách muốn giọng đọc phát âm, đồng thời giữ chữ gốc trong phụ đề hoặc thông báo.

```python
from vieneu import Vieneu

tts = Vieneu(mode="v3turbo", backend="onnx")
tts.save(tts.infer("Thôi. Tự bấm cho nhanh.", voice="Hải Đăng"), "nhat.wav")
tts.save(tts.infer("Code ổn. Đợi ây ai bê duyệt.", voice="Mai Anh"), "ai-a.wav")
tts.close()
```

### Khẩu hình

- Với WAV thoại sạch của nhân vật, đặt `"voice":"auto"` trong `actors.nhat` ở các cảnh Nhật nói. Engine lấy biên độ kênh đầu của WAV trong khoảng thời gian của cảnh.
- Với WAV đã trộn lời thoại, giọng ngoài khung hoặc hiệu ứng, dùng `"voice":[0,0.6,0.15,0.75,0]` ở các cảnh Nhật nói. Các giá trị từ 0 đến 1 chia đều theo thời lượng cảnh. Lấy biên độ từ bản thoại riêng của Nhật và điền 0 vào các đoạn nghỉ. Khi AI hoặc hệ thống nói, để cảnh đó không có kênh `voice` cho Nhật.

Khẩu hình bám độ mở miệng theo âm lượng từng đoạn thoại. Trang xem thử hiển thị hình. MP4 xuất ra sẽ có cả hình và tiếng.

Tập mẫu dài 30,1 giây. Ba lượt thoại của Nhật bắt đầu ở 0,14 s, 18,42 s và 26,92 s. Khoảng 25,50–26,70 s yên lặng trước câu chốt. [Kịch bản và khẩu hình](../episodes/nhat-ai-cho-ai.json) · [WAV đã trộn](../audio/nhat-ai-cho-ai.wav)

## Kiểm tra và xuất

```powershell
npm run check -- nhat-di-hop
npm run board -- nhat-di-hop
```

Xem `dist/nhat-di-hop-board.png` và tua qua các điểm chạm, đổi chân hoặc chuyển cảnh. Dùng `npm run render -- nhat-di-hop` để tạo MP4. Trên Windows có Chrome hỗ trợ WebGL, có thể đặt `$env:RENDER_GPU='1'` trước khi xuất để chụp bằng ba trang song song. Xóa biến bằng `Remove-Item Env:RENDER_GPU` để trở về chế độ mặc định.
