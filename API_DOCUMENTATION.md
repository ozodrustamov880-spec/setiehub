# SITE HUB — TO'LIQ REST API VA INTEGRATSIYA HUJJATLARI

## 1. Umumiy Ma'lumot
SiteHub platformasi tayyor veb-saytlarni xarid qilish, dasturchilar tomonidan sotuvga qo'yish va to'lovlarni amalga oshirish uchun mo'ljallangan to'liq backend tizimiga ega.

- **Base URL (Lokal/Dev)**: `http://localhost:3000` yoki Cloud Run App URL
- **CORS**: Barcha domenlarga, jumladan `https://sitehubozodbek.netlify.app/` ga to'liq ochiq
- **Autentifikatsiya formati**: `Authorization: Bearer <JWT_TOKEN>`

---

## 2. API Yo'nalishlari va Endpointlar

### 🔑 Autentifikatsiya (`/api/auth`)
| Metod | Endpoint | Tavsif | Ruxsat |
|---|---|---|---|
| `POST` | `/api/auth/register` | Yangi foydalanuvchi ro'yxatdan o'tkazish | Ochiq |
| `POST` | `/api/auth/login` | Tizimga kirish va JWT token olish | Ochiq |
| `GET` | `/api/auth/me` | Joriy tizimga kirgan foydalanuvchi ma'lumotlari | Token kerak |
| `PUT` | `/api/auth/profile` | Profil ma'lumotlarini yangilash | Token kerak |
| `POST` | `/api/auth/forgot-password` | Parolni tiklash so'rovi | Ochiq |
| `POST` | `/api/auth/logout` | Sessiyani tugatish | Ochiq |

#### Ro'yxatdan o'tish Body namunasi:
```json
{
  "email": "user@example.com",
  "password": "secretpassword",
  "full_name": "Alisher Navoiy",
  "role": "developer", // yoki "client"
  "phone": "+998901234567"
}
```

---

### 🌐 Loyihalar va Saytlar (`/api/projects` va `/api/sites`)
*(Netlify frontend bilan 100% moslik uchun ikkala endpoint ham ishlaydi)*

| Metod | Endpoint | Tavsif |
|---|---|---|
| `GET` | `/api/projects` (yoki `/api/sites`) | Saytlar ro'yxatini olish (qidiruv, filtr, saralash) |
| `GET` | `/api/projects/:id` | Bitta loyihani ID yoki slug bo'yicha olish |
| `POST` | `/api/projects` | Yangi loyiha qo'shish (Developer yoki Admin) |
| `PUT` | `/api/projects/:id` | Loyihani tahrirlash (Loyiha egasi yoki Admin) |
| `DELETE`| `/api/projects/:id` | Loyihani o'chirish |

#### Query Parametrlari:
- `category`: masalan `restaurant`, `shop`, `landing`
- `search`: qidiruv so'zi
- `sort`: `price_asc`, `price_desc`, `rating`, `sales`
- `status`: `APPROVED`, `PENDING`

---

### 📦 Buyurtmalar Tizimi (`/api/orders`)
| Metod | Endpoint | Tavsif |
|---|---|---|
| `POST` | `/api/orders` | Yangi buyurtma berish (Komissiya avtomatik hisoblanadi) |
| `GET` | `/api/orders` | Buyurtmalar ro'yxati (Mijoz, Dasturchi yoki Admin) |
| `GET` | `/api/orders/:id` | Buyurtma tafsilotlari |
| `PATCH`| `/api/orders/:id/status` | Buyurtma holatini yangilash (`PENDING`, `ACCEPTED`, `IN_PROGRESS`, `COMPLETED`, `DELIVERED`, `CANCELLED`) |

---

### 💳 To'lov Tizimi (`/api/payments`)
| Metod | Endpoint | Tavsif |
|---|---|---|
| `POST` | `/api/payments/create` | To'lov sessiyasini yaratish (Click, Payme, Visa) |
| `POST` | `/api/payments/verify` | To'lovni tekshirish va buyurtmani tasdiqlash |
| `POST` | `/api/payments/click/prepare` | Click rasmiy integratsiya (Prepare bosqichi) |
| `POST` | `/api/payments/click/complete` | Click rasmiy integratsiya (Complete bosqichi) |
| `POST` | `/api/payments/payme` | Payme JSON-RPC 2.0 Webhook protokoli |

---

### 💬 Chat va Xabarlar (`/api/messages`)
| Metod | Endpoint | Tavsif |
|---|---|---|
| `GET` | `/api/messages?order_id=...` | Buyurtmachi va dasturchi o'rtasidagi yozishmalar |
| `POST` | `/api/messages` | Yangi xabar yuborish |
| `PATCH`| `/api/messages/:id/read` | Xabarni o'qildi deb belgilash |

---

### 🔔 Bildirishnomalar (`/api/notifications`)
| Metod | Endpoint | Tavsif |
|---|---|---|
| `GET` | `/api/notifications` | O'qilmagan va barcha bildirishnomalar |
| `PATCH`| `/api/notifications/:id/read` | Bildirishnomani o'qildi deb belgilash |
| `PATCH`| `/api/notifications/read-all` | Barchasini o'qildi qilish |

---

### 👑 Super Admin Boshqaruv Paneli (`/api/admin`)
*Faqat Super Administrator (`ozodrustamov880@gmail.com`) uchun*
| Metod | Endpoint | Tavsif |
|---|---|---|
| `GET` | `/api/admin/stats` | Umumiy aylanma, komissiya, buyurtmalar statistikasi |
| `GET` | `/api/admin/users` | Barcha foydalanuvchilar ro'yxati |
| `PATCH`| `/api/admin/users/:id/role` | Foydalanuvchi rolini o'zgartirish |
| `PATCH`| `/api/admin/users/:id/status`| Foydalanuvchini bloklash / blokdan chiqarish |
| `GET` | `/api/admin/projects` | Barcha loyihalar (Moderatsiya uchun) |
| `PATCH`| `/api/admin/projects/:id/status` | Loyihani tasdiqlash (`APPROVED`) yoki rad etish (`REJECTED`) |
| `GET` | `/api/admin/payouts` | Dasturchilarning pul yechish so'rovlari |
| `POST` | `/api/admin/payouts/:id/approve` | Pul o'tkazmasini tasdiqlash |
| `GET` | `/api/admin/complaints` | Shikoyatlar ro'yxati |
| `PATCH`| `/api/admin/complaints/:id/resolve` | Shikoyatni hal qilish |
