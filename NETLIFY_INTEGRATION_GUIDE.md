# Netlify Saytini Backendga Ulash Qo'llanmasi

Ushbu qo'llanma orqali `https://sitehubozodbek.netlify.app/` frontendini yaratilgan backend bilan 2 daqiqada to'liq bog'lashingiz mumkin.

---

## 1-QADAM: Backend Manzilini Tanlash

Sizda 2 xil variant bor:

### Variant A: Bepul Render.com orqali doimiy backend (Tavsiya etiladi)
1. **[render.com](https://render.com)** ga kiring (bepul).
2. **New +** -> **Web Service** ni bosing.
3. Ushbu backend kodini (GitHub orqali) ulab, **Deploy** tugmasini bosing.
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
4. Render sizga tayyor bepul manzil beradi (masalan: `https://sitehub-backend.onrender.com`).

### Variant B: AI Studio Cloud Run havolasi
AI Studio yuqori o'ng burchagidagi **"Share" / "Publish"** tugmasini bosing va ommaviy havoladan foydalaning.

---

## 2-QADAM: Netlify'dagi `app.js` Faylini Yangilash

Netlify loyihangizdagi `app.js` faylini ochib, quyidagi 2 ta joyini o'zgartiring:

### 1) `apiBaseUrl` ni sozlash:
Faylning `class SiteHubApp` ichidagi `constructor()` qismida:
```javascript
// Oldingi holat:
this.apiBaseUrl = window.location.origin;

// Yangi holat:
this.apiBaseUrl = 'https://YOUR-BACKEND-URL.com'; // Masalan Render yoki Cloud Run manzili
```

### 2) `saveSite` funksiyasini yangilash (Sayt qo'shganda backendga ketishi uchun):
`saveSite(siteData)` funksiyasini quyidagicha qiling:
```javascript
    async saveSite(siteData) {
        const sites = JSON.parse(localStorage.getItem(STORAGE_KEYS.SITES)) || INITIAL_SITES;
        const index = sites.findIndex(s => s.id === siteData.id);
        if (index > -1) {
            sites[index] = { ...sites[index], ...siteData };
        } else {
            sites.unshift(siteData);
        }
        localStorage.setItem(STORAGE_KEYS.SITES, JSON.stringify(sites));

        // BACKENDGA YUBORISH
        try {
            await fetch(`${this.apiBaseUrl}/api/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(siteData)
            });
        } catch (err) {
            console.warn('Backendga saqlashda xatolik:', err);
        }

        return siteData;
    }
```

---

## 3-QADAM: Netlify Redirects (Muqobil va eng oson yo'l)

Agar `app.js` kodini o'zgartirishni xohlamasangiz, Netlify loyihangiz bosh papkasida `_redirects` nomli fayl yarating (fayl kengaytmasi bo'lmasin):

```text
/api/*  https://YOUR-BACKEND-URL.com/api/:splat  200!
```

Shunda Netlify'dagi saytingiz avtomatik tarzda backend bilan to'liq ishlay boshlaydi!
