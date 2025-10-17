# Hướng dẫn cấu hình mạng nội bộ

## 🚀 Cách chạy game trên mạng nội bộ

### 1. **Chạy development server với mạng nội bộ:**
```bash
npm run dev:network
```

### 2. **Chạy production server với mạng nội bộ:**
```bash
npm run build
npm run start:network
```

### 3. **Tìm địa chỉ IP của máy:**
- **Windows**: Mở Command Prompt và chạy `ipconfig`
- **Mac/Linux**: Mở Terminal và chạy `ifconfig` hoặc `ip addr`

### 4. **Truy cập từ máy khác:**
- Từ máy khác trong cùng mạng, mở trình duyệt
- Truy cập: `http://[IP_ADDRESS]:3000`
- Ví dụ: `http://192.168.1.100:3000`

## 🔧 Cấu hình bổ sung

### Tạo file `.env.local` (nếu cần):
```
HOSTNAME=0.0.0.0
PORT=3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Kiểm tra firewall:
- Đảm bảo port 3000 không bị chặn
- Windows: Kiểm tra Windows Firewall
- Mac: Kiểm tra System Preferences > Security & Privacy

## 📱 Truy cập từ mobile:
- Kết nối cùng WiFi với máy chủ
- Mở trình duyệt mobile
- Truy cập: `http://[IP_ADDRESS]:3000`

## 🎮 Game hoạt động:
- Drag & drop hoạt động tốt trên mobile
- Touch events được tối ưu
- Responsive design cho mọi thiết bị

