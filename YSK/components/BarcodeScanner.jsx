import { useState } from 'react';
import { requestScan } from '../utils/scanner';

export const BarcodeScanner = ({ onScan, buttonClassName, iconClassName }) => {
    const [isScanning, setIsScanning] = useState(false);
    const { db, addNotification } = useContext(AppContext);

    const handleScanRequest = async () => {
        if (isScanning) return;
        
        try {
            setIsScanning(true);
            addNotification("تم إرسال طلب المسح إلى هاتفك.", "info");

            const unsubscribe = await requestScan(db, (scannedValue) => {
                onScan(scannedValue);
                addNotification(`تم استلام الباركود: ${scannedValue}`, "success");
                setIsScanning(false);
            });

            // إلغاء الاشتراك بعد 30 ثانية إذا لم يتم المسح
            setTimeout(() => {
                if (isScanning) {
                    unsubscribe();
                    setIsScanning(false);
                    addNotification("انتهت مهلة المسح", "warning");
                }
            }, 30000);

        } catch (error) {
            console.error('Error requesting scan:', error);
            addNotification("فشل إرسال طلب المسح.", "error");
            setIsScanning(false);
        }
    };

    return (
        <button
            onClick={handleScanRequest}
            className={buttonClassName}
            disabled={isScanning}
            title="مسح باركود"
        >
            <i className={`ri-barcode-line ${iconClassName} ${isScanning ? 'animate-pulse' : ''}`} />
        </button>
    );
};
