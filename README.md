# 🌿 CampusCalm

**Your 24/7 Mental Health Companion for University Life**

CampusCalm là ứng dụng hỗ trợ sức khỏe tinh thần dành riêng cho sinh viên đại học tại Việt Nam. Ứng dụng cung cấp chatbot AI thông minh, theo dõi tâm trạng, cộng đồng hỗ trợ và các công cụ chăm sóc sức khỏe tinh thần toàn diện.

---

## 📋 Mục lục

- [Tính năng chính](#-tính-năng-chính)
- [Tech Stack](#-tech-stack)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cài đặt](#-cài-đặt)
- [Chạy ứng dụng](#-chạy-ứng-dụng)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [API Documentation](#-api-documentation)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Tính năng chính

### 🤖 AI Chatbot "Calm"
- Trò chuyện với AI chatbot thông minh, đồng cảm bằng tiếng Việt
- Hỗ trợ cả OpenAI GPT-4 và Claude AI
- Phát hiện khủng hoảng tự động và cung cấp hotline hỗ trợ
- Lưu lịch sử trò chuyện và context

### 📊 Mood Tracking
- Theo dõi tâm trạng hàng ngày với 5 mức độ
- Ghi chú và phân tích xu hướng tâm trạng
- Biểu đồ trực quan hóa sức khỏe tinh thần
- Gợi ý hoạt động dựa trên tâm trạng

### 👥 Community Support
- Diễn đàn chia sẻ câu chuyện ẩn danh
- Bình luận và tương tác hỗ trợ lẫn nhau
- Các nhóm chủ đề: học tập, stress, relationships, v.v.
- Kiểm duyệt nội dung an toàn

### 📅 Self-Care Calendar
- Lên lịch các hoạt động chăm sóc bản thân
- Nhắc nhở meditation, exercise, journaling
- Theo dõi thói quen hàng ngày
- Tích hợp với mood tracking

### 📚 Mental Health Content
- Bài viết về sức khỏe tinh thần
- Hướng dẫn meditation và mindfulness
- Tips quản lý stress và anxiety
- Tài nguyên hỗ trợ chuyên nghiệp

---

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 3
- **State Management**: React Hooks
- **HTTP Client**: Fetch API

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: SQLAlchemy
- **Authentication**: JWT (OAuth2)
- **AI Integration**: OpenAI API, Claude API

---

## 💻 Yêu cầu hệ thống

### Phần mềm cần thiết:
- **Node.js**: v18.0.0 trở lên
- **Python**: 3.8 trở lên
- **npm**: v9.0.0 trở lên
- **pip**: Latest version

---

## 📦 Cài đặt

### 1. Clone Repository (nếu cần)

```bash
git clone <your-repository-url>
cd TECHSEED25
```

### 2. Cài đặt Backend

```bash
# Di chuyển vào thư mục backend
cd backend

# Tạo virtual environment (khuyến nghị)
python -m venv venv

# Kích hoạt virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt
```

### 3. Cài đặt Frontend

```bash
# Di chuyển vào thư mục web
cd ../web

# Cài đặt dependencies
# QUAN TRỌNG: Phải set NODE_ENV=development để cài đủ devDependencies

# Windows:
cmd /c "set NODE_ENV=development && npm install"

# Mac/Linux:
NODE_ENV=development npm install
```

**⚠️ Lưu ý quan trọng về NODE_ENV:**
- Nếu `NODE_ENV=production`, npm sẽ bỏ qua devDependencies (Tailwind CSS, TypeScript, etc.)
- Luôn dùng `NODE_ENV=development` khi cài đặt và chạy dev server

### 4. Cấu hình Environment Variables (Optional)

Tạo file `.env` trong thư mục `backend` nếu muốn sử dụng AI features:

```env
# AI API Keys (optional for basic testing)
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-claude-api-key

# Database (mặc định dùng SQLite)
DATABASE_URL=sqlite:///./campuscalm.db

# JWT Secret (auto-generated nếu không set)
SECRET_KEY=your-secret-key-here
```

---

## 🚀 Chạy ứng dụng

### Cách 1: Chạy cả Backend và Frontend

#### Bước 1: Chạy Backend Server

Mở terminal thứ nhất:

```bash
# Di chuyển vào thư mục backend
cd backend

# Kích hoạt virtual environment (nếu chưa)
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate

# Chạy server
python -m uvicorn app.main:app --reload
```

✅ Backend sẽ chạy tại: **http://localhost:8000**

- API Docs (Swagger): http://localhost:8000/docs
- Health Check: http://localhost:8000/health
- Root endpoint: http://localhost:8000

#### Bước 2: Chạy Frontend Server

Mở terminal thứ hai:

```bash
# Di chuyển vào thư mục web
cd web

# Chạy dev server với NODE_ENV=development
# Windows:
cmd /c "set NODE_ENV=development && npm run dev"

# Mac/Linux:
NODE_ENV=development npm run dev
```

✅ Frontend sẽ chạy tại: **http://localhost:3000** (hoặc port khác nếu 3000 đã bị chiếm)

Next.js sẽ tự động chọn port khả dụng (3001, 3002, 54112, etc.)

#### Bước 3: Mở ứng dụng

Truy cập địa chỉ frontend trong trình duyệt (xem port trong terminal output):

```
http://localhost:3000
```

### Cách 2: Chạy riêng lẻ

#### Chỉ chạy Backend:

```bash
cd backend
venv\Scripts\activate
python -m uvicorn app.main:app --reload
```

Truy cập API docs tại: http://localhost:8000/docs

#### Chỉ chạy Frontend:

```bash
cd web
cmd /c "set NODE_ENV=development && npm run dev"
```

**Lưu ý**: Frontend cần Backend để hoạt động đầy đủ (authentication, data, v.v.)

---

## 🎯 Sử dụng ứng dụng

### Đăng ký tài khoản mới

1. Truy cập frontend (http://localhost:3000)
2. Click "Đăng ký ngay" hoặc đợi redirect tự động
3. Nhập thông tin:
   - Tên của bạn
   - Email
   - Mật khẩu (tối thiểu 6 ký tự)
   - Xác nhận mật khẩu
4. Click "Đăng ký"

### Onboarding

Sau khi đăng ký, bạn sẽ đi qua quá trình onboarding:
- Giới thiệu về CampusCalm
- Nhập thông tin cá nhân (tên, trường, năm học)
- Chọn các thách thức đang gặp phải
- Chọn mục tiêu sử dụng app
- Thiết lập thông báo (optional)

### Dashboard

Sau onboarding, bạn có thể truy cập:
- **Chat**: Trò chuyện với Calm AI
- **Mood**: Ghi lại tâm trạng hàng ngày
- **Community**: Tham gia cộng đồng hỗ trợ
- **Calendar**: Lên lịch self-care activities
- **Content**: Đọc bài viết về mental health
- **Profile**: Quản lý thông tin cá nhân

---

## 📁 Cấu trúc dự án

```
TECHSEED25/
├── backend/                    # FastAPI Backend
│   ├── app/
│   │   ├── api/               # API Routes
│   │   │   ├── __init__.py
│   │   │   ├── auth.py       # Authentication (register, login)
│   │   │   ├── mood.py       # Mood tracking
│   │   │   ├── chat.py       # AI chatbot
│   │   │   ├── community.py  # Community posts
│   │   │   ├── calendar.py   # Calendar events
│   │   │   └── content.py    # Mental health content
│   │   ├── core/             # Core configurations
│   │   │   ├── config.py     # App settings
│   │   │   ├── database.py   # Database setup
│   │   │   └── security.py   # JWT & security
│   │   ├── models/           # SQLAlchemy models
│   │   │   └── user.py       # User, Mood, Post, etc.
│   │   ├── services/         # Business logic
│   │   │   ├── ai_service.py       # AI chatbot logic
│   │   │   └── crisis_detector.py  # Crisis detection
│   │   └── main.py           # FastAPI app entry point
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables (optional)
│   └── campuscalm.db         # SQLite database (auto-generated)
│
├── web/                       # Next.js Frontend
│   ├── app/                   # App Router pages
│   │   ├── auth/             # Authentication
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── onboarding/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── chat/page.tsx
│   │   ├── mood/page.tsx
│   │   ├── community/page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── content/page.tsx
│   │   ├── profile/page.tsx
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Home/Splash screen
│   │   └── globals.css       # Global styles
│   ├── components/           # Reusable UI components
│   │   ├── BottomNav.tsx
│   │   ├── ChatBubble.tsx
│   │   ├── MoodSelector.tsx
│   │   ├── PostCard.tsx
│   │   └── ...
│   ├── lib/                  # Utilities
│   │   └── api.ts            # API client & types
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── postcss.config.mjs
│   └── next.config.mjs
│
└── README.md                  # This file
```

---

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "student@university.edu.vn",
  "password": "securepassword123",
  "full_name": "Nguyễn Văn A"
}
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "student@university.edu.vn",
    "full_name": "Nguyễn Văn A"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/x-www-form-urlencoded

username=student@university.edu.vn&password=securepassword123
```

### Mood Tracking

#### Create Mood Entry
```http
POST /api/mood
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "mood_level": 4,
  "note": "Cảm thấy tốt sau buổi tập yoga!",
  "activities": ["exercise", "meditation"]
}
```

#### Get Mood History
```http
GET /api/mood/history?days=7
Authorization: Bearer {access_token}
```

### AI Chat

#### Send Message to Calm
```http
POST /api/chat
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "message": "Mình đang stress về deadline, làm sao để bớt căng thẳng?"
}
```

**Response**:
```json
{
  "response": "Mình hiểu cảm giác stress về deadline lắm. Một vài cách giúp bạn bớt căng thẳng...",
  "crisis_detected": false
}
```

### Community

#### Get Posts
```http
GET /api/community/posts?category=stress&limit=20
Authorization: Bearer {access_token}
```

#### Create Post
```http
POST /api/community/posts
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "title": "Chia sẻ cách vượt qua kỳ thi",
  "content": "Mình vừa trải qua kỳ thi căng thẳng...",
  "category": "study",
  "is_anonymous": true
}
```

### Full API Documentation

Khi backend đang chạy, truy cập:

📚 **Swagger UI**: http://localhost:8000/docs
- Interactive API documentation
- Test endpoints directly
- View request/response schemas

📘 **ReDoc**: http://localhost:8000/redoc
- Alternative API documentation
- Better for reading

---

## 🔧 Troubleshooting

### ❌ Lỗi 1: "Failed to fetch" khi đăng ký/đăng nhập

**Triệu chứng**:
- Console hiển thị "Failed to fetch" hoặc CORS error
- Network tab shows CORS error

**Nguyên nhân**: Backend CORS không cho phép kết nối từ frontend port

**Giải pháp**:

1. Kiểm tra backend đang chạy tại http://localhost:8000
2. Kiểm tra frontend đang chạy ở port nào (vd: 54112)
3. Mở `backend/app/main.py` và thêm port của frontend vào CORS origins:

```python
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:54112",      # Thêm port của frontend
    "http://127.0.0.1:54112",
]
```

4. Restart backend server

---

### ❌ Lỗi 2: CSS không load - "Module parse failed"

**Triệu chứng**:
```
Module parse failed: Unexpected character '@'
> @tailwind base;
```

**Nguyên nhân**: `NODE_ENV=production` khiến npm bỏ qua devDependencies (Tailwind, PostCSS)

**Giải pháp**:

```bash
# Xóa cache và reinstall
cd web
rm -rf .next node_modules package-lock.json

# Cài lại với NODE_ENV=development
# Windows:
cmd /c "set NODE_ENV=development && npm install"

# Mac/Linux:
NODE_ENV=development npm install

# Chạy dev server
cmd /c "set NODE_ENV=development && npm run dev"
```

---

### ❌ Lỗi 3: Backend không start - Module not found

**Triệu chứng**:
```
ModuleNotFoundError: No module named 'fastapi'
```

**Giải pháp**:

```bash
cd backend

# Kích hoạt virtual environment
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate

# Kiểm tra venv đã active (terminal sẽ có (venv) prefix)

# Cài lại dependencies
pip install -r requirements.txt
```

---

### ❌ Lỗi 4: Port already in use

**Triệu chứng**:
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Giải pháp**:

**Frontend**: Next.js tự động chọn port khác (3001, 3002...)

**Backend**: Đổi port thủ công:
```bash
python -m uvicorn app.main:app --reload --port 8001
```

Hoặc kill process đang dùng port:
```bash
# Windows:
netstat -ano | findstr :8000
taskkill /PID <process_id> /F

# Mac/Linux:
lsof -ti:8000 | xargs kill -9
```

---

### ❌ Lỗi 5: Database locked

**Triệu chứng**:
```
sqlite3.OperationalError: database is locked
```

**Giải pháp**:

```bash
cd backend

# Dừng tất cả backend servers
# Xóa database cũ và tạo mới
rm campuscalm.db

# Restart backend - database sẽ được tạo lại
python -m uvicorn app.main:app --reload
```

---

### ⚠️ Lỗi 6: "Email already registered"

**Giải pháp**:
- Sử dụng email khác
- Hoặc đăng nhập với email đã có
- Hoặc xóa database để reset (mất hết data):
  ```bash
  cd backend
  rm campuscalm.db
  ```

---

## 🎨 Development Tips

### Hot Reload
- **Frontend**: Tự động reload khi sửa code (Fast Refresh)
- **Backend**: Auto-reload với `--reload` flag

### Debug
- **Frontend**: Mở Chrome DevTools (F12)
  - Console: Xem logs, errors
  - Network: Xem API requests
  - React DevTools: Inspect components

- **Backend**: Xem logs trong terminal
  - Request logs
  - Error tracebacks
  - Database queries

### Database Browser
Xem SQLite database:
- Download [DB Browser for SQLite](https://sqlitebrowser.org/)
- Mở file `backend/campuscalm.db`
- Xem tables, data, run SQL queries

### API Testing
- **Swagger UI**: http://localhost:8000/docs
  - Test API endpoints trực tiếp
  - Xem request/response format

- **Postman/Insomnia**: Import API collection
  - Save requests
  - Environment variables

---

## 📞 Crisis Support

Nếu bạn hoặc ai đó đang gặp khủng hoảng về sức khỏe tinh thần:

### 🆘 Đường dây nóng 24/7

**Tổng đài Sức khỏe Tâm thần Quốc gia**
- 📞 **1800 599 920** (Miễn phí, 24/7)

**Tổng đài Tư vấn Tâm lý Học đường**
- 📞 **1800 1567**

**Trung tâm Hỗ trợ Sức khỏe Tâm thần Cộng đồng**
- Liên hệ bệnh viện/trung tâm y tế địa phương

### 🏥 Cấp cứu
- Gọi **115** nếu có nguy hiểm tức thời

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

---

## 📄 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Anthropic for Claude AI
- Next.js team
- FastAPI team
- Mental health professionals who provided guidance

---

**Made with 💚 for Vietnamese University Students**

🌿 **CampusCalm** - Đồng hành cùng bạn trong hành trình chăm sóc sức khỏe tinh thần
