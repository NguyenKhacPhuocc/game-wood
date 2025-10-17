# Wood Block Puzzle Game

Một game Wood Block Puzzle được xây dựng với Next.js Full-Stack, sử dụng lưới 9x9 và các khối gỗ đa dạng.

## Tính năng

- **Lưới 9x9**: Game board với 81 ô vuông
- **Khối gỗ đa dạng**: 12 loại khối khác nhau (vuông, I-shape, L-shape, T-shape, Z-shape, v.v.)
- **Drag & Drop**: Kéo thả khối gỗ vào lưới
- **Xóa hàng/cột**: Tự động xóa khi hàng hoặc cột được lấp đầy
- **Tính điểm**: Hệ thống điểm số với bonus
- **Game Over**: Kiểm tra điều kiện kết thúc game
- **Responsive**: Tương thích với mobile và desktop

## Cấu trúc dự án

```
game/
├── app/
│   ├── api/game/route.js    # API Route xử lý logic game
│   ├── globals.css          # CSS toàn cục
│   └── page.js              # Trang chính
├── components/
│   ├── GameBoard.js         # Component game chính
│   └── GameBoard.module.css # CSS cho GameBoard
├── utils/
│   └── shapes.js            # Định nghĩa các khối gỗ
├── package.json
├── next.config.js
└── README.md
```

## Cài đặt và chạy

1. Cài đặt dependencies:
```bash
npm install
```

2. Chạy development server:
```bash
npm run dev
```

3. Mở [http://localhost:3000](http://localhost:3000) để xem game.

## 🌐 Chạy trên mạng nội bộ

### Chạy development server cho mạng nội bộ:
```bash
npm run dev:network
```

### Chạy production server cho mạng nội bộ:
```bash
npm run build
npm run start:network
```

### Truy cập từ máy khác:
1. Tìm địa chỉ IP của máy chủ (chạy `ipconfig` trên Windows hoặc `ifconfig` trên Mac/Linux)
2. Từ máy khác trong cùng mạng, truy cập: `http://[IP_ADDRESS]:3000`
3. Ví dụ: `http://192.168.1.100:3000`

### Truy cập từ mobile:
- Kết nối cùng WiFi với máy chủ
- Mở trình duyệt mobile
- Truy cập: `http://[IP_ADDRESS]:3000`

## API Endpoints

### GET /api/game
Khởi tạo game mới
- **Response**: `{ grid, score, nextPieces, isGameOver }`

### POST /api/game
Đặt khối gỗ vào lưới
- **Body**: `{ grid, piece, row, col, score, nextPieces }`
- **Response**: `{ newGrid, scoreDelta, newScore, nextPieces, isGameOver }`

## Logic Game

### Kiểm tra đặt khối
- Không vượt quá biên lưới
- Không chồng lên ô đã có

### Xóa hàng/cột
- Tự động xóa khi hàng hoặc cột được lấp đầy
- Tính điểm: 9 điểm/hàng, 9 điểm/cột
- Bonus khi xóa cả hàng và cột

### Game Over
- Khi không có khối nào trong 3 khối tiếp theo có thể đặt được

## Khối gỗ có sẵn

- **SQUARE**: Khối vuông 2x2
- **I_HORIZONTAL**: Khối I ngang 1x3
- **I_VERTICAL**: Khối I dọc 3x1
- **L_SHAPE**: Khối L
- **L_SHAPE_REVERSE**: Khối L ngược
- **T_SHAPE**: Khối T
- **Z_SHAPE**: Khối Z
- **Z_SHAPE_REVERSE**: Khối Z ngược
- **SINGLE**: Khối đơn lẻ
- **LINE_2_H**: Khối 2x1 ngang
- **LINE_2_V**: Khối 1x2 dọc
- **LINE_3_H**: Khối 3x1 ngang
- **LINE_3_V**: Khối 1x3 dọc

## Công nghệ sử dụng

- **Next.js 14**: Framework React với App Router
- **React 18**: UI Library
- **CSS Modules**: Styling component
- **JavaScript ES6+**: Logic game
- **Responsive Design**: Mobile-first approach
