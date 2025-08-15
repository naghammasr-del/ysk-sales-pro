// مساعد لإدارة جلسات المسح
export const requestScan = async (db, onSuccess) => {
    if (!db) return;
    
    const scannerSessionRef = db.collection('scannerSessions').doc('fixed');
    
    try {
        // إرسال طلب المسح
        await scannerSessionRef.update({
            status: 'scanRequested',
            requestedAt: new Date()
        });

        // إعداد مستمع للتغييرات
        const unsubscribe = scannerSessionRef.onSnapshot((doc) => {
            const data = doc.data();
            if (data && data.status === 'scanned' && data.scannedValue) {
                // استدعاء callback مع القيمة الممسوحة
                onSuccess(data.scannedValue);
                
                // إعادة تعيين حالة الماسح
                scannerSessionRef.update({
                    status: 'ready',
                    scannedValue: null
                });
                
                // إيقاف الاستماع بعد استلام القيمة
                unsubscribe();
            }
        });

        // إرجاع دالة لإيقاف الاستماع في حالة الحاجة لإلغاء العملية
        return unsubscribe;
    } catch (error) {
        console.error('Error requesting scan:', error);
        throw error;
    }
};
