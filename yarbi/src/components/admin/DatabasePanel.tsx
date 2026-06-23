import { useState } from 'react';
import { FiDatabase, FiCheck, FiRefreshCw, FiAlertCircle, FiCopy, FiCloud, FiLink } from 'react-icons/fi';
import { useStore } from '../../store/useStore';
import toast from 'react-hot-toast';

export default function DatabasePanel() {
  const { products, categories, orders, storeId, isOnline, lastSync, publishToCloud, loadFromCloud, getShareLink } = useStore();
  const [isPublishing, setIsPublishing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // نشر على السحابة
  const handlePublish = async () => {
    setIsPublishing(true);
    await publishToCloud();
    toast.success('تم نشر المتجر على السحابة! ✅');
    setIsPublishing(false);
  };

  // نسخ الرابط
  const handleCopyLink = () => {
    const link = getShareLink();
    navigator.clipboard.writeText(link).then(() => {
      setIsCopied(true);
      toast.success('تم نسخ الرابط! شاركه على واتساب ✅');
      setTimeout(() => setIsCopied(false), 3000);
    }).catch(() => {
      prompt('انسخ هذا الرابط:', link);
    });
  };

  // تحميل من رابط
  const handleLoadFromLink = async () => {
    const id = prompt('أدخل معرف المتجر:');
    if (id) {
      const success = await loadFromCloud(id);
      if (success) {
        toast.success('تم تحميل المتجر! ✅');
      } else {
        toast.error('لم يتم العثور على متجر بهذا المعرف');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <FiDatabase className="w-6 h-6 text-pink-600" />
          قاعدة البيانات السحابية
        </h2>
        <p className="text-sm text-gray-500 mt-1">انشر متجرك وشاركه مع الجميع</p>
      </div>

      {/* حالة الاتصال */}
      <div className={`p-4 rounded-xl flex items-center gap-3 ${isOnline ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isOnline ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'}`}>
          {isOnline ? <FiCheck className="w-6 h-6" /> : <FiCloud className="w-6 h-6" />}
        </div>
        <div>
          <p className={`font-bold text-lg ${isOnline ? 'text-green-800' : 'text-yellow-800'}`}>
            {isOnline ? '✅ متصل بالسحابة' : '⚠️ اضغط "نشر" للاتصال'}
          </p>
          <p className={`text-sm ${isOnline ? 'text-green-600' : 'text-yellow-600'}`}>
            {isOnline ? `آخر مزامنة: ${lastSync}` : 'اضغط الزر أدناه لتفعيل'}
          </p>
        </div>
      </div>

      {/* إحصائيات */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-l from-pink-500 to-rose-500 p-4 rounded-xl text-white text-center">
          <p className="text-3xl font-bold">{products.length}</p>
          <p className="text-sm opacity-80">منتج</p>
        </div>
        <div className="bg-gradient-to-l from-purple-500 to-indigo-500 p-4 rounded-xl text-white text-center">
          <p className="text-3xl font-bold">{categories.length}</p>
          <p className="text-sm opacity-80">قسم</p>
        </div>
        <div className="bg-gradient-to-l from-blue-500 to-cyan-500 p-4 rounded-xl text-white text-center">
          <p className="text-3xl font-bold">{orders.length}</p>
          <p className="text-sm opacity-80">طلب</p>
        </div>
      </div>

      {/* ===== زر النشر ===== */}
      <div className="bg-gradient-to-l from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200">
        <h3 className="font-bold text-green-800 mb-2 text-lg">🚀 انشر متجرك الآن</h3>
        <p className="text-sm text-green-700 mb-4">
          اضغط هذا الزر لرفع جميع منتجاتك على الإنترنت
        </p>

        <button
          onClick={handlePublish}
          disabled={isPublishing}
          className="w-full flex items-center justify-center gap-3 px-6 py-5 bg-gradient-to-l from-green-500 to-emerald-600 text-white rounded-xl font-bold text-xl hover:shadow-xl disabled:opacity-50 transition-all active:scale-95"
        >
          {isPublishing ? (
            <FiRefreshCw className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <span className="text-2xl">☁️</span>
              نشر المتجر الآن
            </>
          )}
        </button>
      </div>

      {/* ===== رابط المشاركة ===== */}
      <div className="bg-white rounded-2xl p-6 border-2 border-blue-200 shadow-sm">
        <h3 className="font-bold text-blue-800 mb-2 text-lg flex items-center gap-2">
          <FiLink className="w-5 h-5" />
          شارك هذا الرابط
        </h3>
        <p className="text-sm text-blue-700 mb-4">
          أي شخص يفتح هذا الرابط سيرى جميع منتجاتك!
        </p>

        {/* عرض الرابط */}
        <div className="bg-gray-50 p-3 rounded-xl mb-4">
          <p className="text-xs font-mono text-gray-600 break-all" dir="ltr">
            {getShareLink()}
          </p>
        </div>

        <button
          onClick={handleCopyLink}
          className={`w-full flex items-center justify-center gap-3 px-6 py-5 rounded-xl font-bold text-xl transition-all ${
            isCopied 
              ? 'bg-green-500 text-white' 
              : 'bg-gradient-to-l from-blue-500 to-indigo-600 text-white hover:shadow-xl active:scale-95'
          }`}
        >
          {isCopied ? (
            <>
              <FiCheck className="w-6 h-6" />
              تم النسخ! ✅
            </>
          ) : (
            <>
              <FiCopy className="w-6 h-6" />
              انسخ رابط المتجر
            </>
          )}
        </button>

        <p className="mt-3 text-xs text-gray-500 text-center">
          معرف متجرك: <strong>{storeId}</strong>
        </p>
      </div>

      {/* ===== تحميل متجر آخر ===== */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FiRefreshCw className="w-5 h-5 text-purple-600" />
          تحميل متجر من رابط
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          إذا شخص شارك معك رابط متجره، يمكنك تحميل بياناته
        </p>
        <button
          onClick={handleLoadFromLink}
          className="w-full py-3 bg-purple-100 text-purple-700 rounded-xl font-bold hover:bg-purple-200 transition-colors"
        >
          تحميل متجر من معرف
        </button>
      </div>

      {/* ===== شرح ===== */}
      <div className="bg-yellow-50 rounded-2xl p-6 border border-yellow-200">
        <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
          <FiAlertCircle className="w-5 h-5" />
          كيفية الاستخدام
        </h4>
        <div className="space-y-3 text-sm text-yellow-700">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">1</span>
            <span>أضف منتجاتك من <strong>لوحة التحكم</strong></span>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">2</span>
            <span>اضغط <strong>"نشر المتجر الآن"</strong> ☁️</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">3</span>
            <span>اضغط <strong>"انسخ رابط المتجر"</strong> 🔗</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">4</span>
            <span>شارك الرابط على <strong>واتساب/فيسبوك</strong> 📱</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">5</span>
            <span><strong>✅ أي شخص يفتح الرابط = يرى منتجاتك!</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
