// ==============================================================================
// NETLIFY'DAGI APP.JS UCHUN TAYYOR ULASH KODI
// ==============================================================================
// Ushbu kodni Netlify loyihangizdagi `app.js` fayliga qo'shsangiz,
// Netlify frontendi backend bilan 100% bog'lanadi va yangi qo'shilgan
// barcha saytlar backend bazasida doimiy saqlanadi!
// ==============================================================================

// 1. Constructor ichida apiBaseUrl ni belgilang:
// (O'z backend domeningizni yozing, masalan Render yoki Cloud Run manzili)
// this.apiBaseUrl = 'https://YOUR-BACKEND-URL.com';

// 2. saveSite funksiyasini quyidagiga almashtiring:
async function saveSiteWithBackend(siteData) {
    // Brauzer xotirasiga saqlash
    const sites = JSON.parse(localStorage.getItem(STORAGE_KEYS.SITES)) || INITIAL_SITES;
    const index = sites.findIndex(s => s.id === siteData.id);
    if (index > -1) {
        sites[index] = { ...sites[index], ...siteData };
    } else {
        sites.unshift(siteData);
    }
    localStorage.setItem(STORAGE_KEYS.SITES, JSON.stringify(sites));

    // Backend bazasiga saqlash (Yo'qolib qolmasligi uchun)
    try {
        const response = await fetch(`${this.apiBaseUrl}/api/projects`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(siteData)
        });
        const result = await response.json();
        console.log('Backendga muvaffaqiyatli saqlandi:', result);
    } catch (error) {
        console.warn('Backendga yuborishda xatolik:', error.message);
    }

    return siteData;
}
