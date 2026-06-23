// Firebase Configuration - مجاني تماماً
// هذا الملف يوفر اتصال بقاعدة بيانات Firebase المجانية

const FIREBASE_URL = 'https://bh-cosmetics-default-rtdb.europe-west1.firebasedatabase.app';

// حفظ البيانات
export const saveData = async (storeId: string, data: any): Promise<boolean> => {
  try {
    const response = await fetch(`${FIREBASE_URL}/stores/${storeId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.ok;
  } catch (error) {
    console.error('Save error:', error);
    // في حالة فشل الإنترنت، نحفظ محلياً
    localStorage.setItem(`store-${storeId}`, JSON.stringify(data));
    return false;
  }
};

// تحميل البيانات
export const loadData = async (storeId: string): Promise<any | null> => {
  try {
    const response = await fetch(`${FIREBASE_URL}/stores/${storeId}.json`);
    if (response.ok) {
      const data = await response.json();
      if (data) {
        // حفظ نسخة محلية
        localStorage.setItem(`store-${storeId}`, JSON.stringify(data));
        return data;
      }
    }
  } catch (error) {
    console.error('Load error:', error);
  }
  
  // محاولة تحميل من النسخة المحلية
  const local = localStorage.getItem(`store-${storeId}`);
  return local ? JSON.parse(local) : null;
};

// إنشاء معرف متجر فريد
export const generateStoreId = (): string => {
  let id = localStorage.getItem('store-id');
  if (!id) {
    id = 'bh-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    localStorage.setItem('store-id', id);
  }
  return id;
};
