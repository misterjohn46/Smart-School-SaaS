import { ref } from 'vue';
import { router } from '@inertiajs/vue3';

let snapScriptPromise = null;

function loadSnapScript(scriptUrl, clientKey) {
    if (typeof window !== 'undefined' && window.snap && typeof window.snap.pay === 'function') {
        return Promise.resolve(window.snap);
    }

    if (snapScriptPromise) {
        return snapScriptPromise;
    }

    snapScriptPromise = new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[data-midtrans-snap="${scriptUrl}"]`);
        if (existing) {
            existing.addEventListener('load', () => resolve(window.snap));
            existing.addEventListener('error', () => reject(new Error('Gagal memuat skrip pembayaran Midtrans.')));
            return;
        }

        const script = document.createElement('script');
        script.src = scriptUrl;
        script.dataset.midtransSnap = scriptUrl;
        script.setAttribute('data-client-key', clientKey);
        script.async = true;
        script.onload = () => {
            if (window.snap && typeof window.snap.pay === 'function') {
                resolve(window.snap);
            } else {
                snapScriptPromise = null;
                reject(new Error('Objek Midtrans Snap tidak tersedia.'));
            }
        };
        script.onerror = () => {
            snapScriptPromise = null;
            reject(new Error('Gagal memuat skrip pembayaran Midtrans.'));
        };
        document.head.appendChild(script);
    });

    return snapScriptPromise;
}

export function useMidtransSnap() {
    const isPayingOnline = ref(false);
    const paymentFeedback = ref({ type: '', text: '' });

    const startSnapSession = async ({ endpoint, body = {}, midtransConfig }) => {
        if (!midtransConfig?.enabled || !midtransConfig?.client_key) {
            paymentFeedback.value = {
                type: 'error',
                text: 'Pembayaran online Midtrans belum diaktifkan.',
            };
            return;
        }

        isPayingOnline.value = true;
        paymentFeedback.value = { type: '', text: '' };

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const xsrfCookie = document.cookie
                .split('; ')
                .find((row) => row.startsWith('XSRF-TOKEN='))
                ?.split('=')[1];

            const headers = {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (csrfToken) {
                headers['X-CSRF-TOKEN'] = csrfToken;
            } else if (xsrfCookie) {
                headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                credentials: 'same-origin',
                headers,
                body: JSON.stringify(body),
            });

            const data = await response.json();
            if (!response.ok || !data?.snap_token) {
                throw new Error(data?.message || 'Gagal memulai sesi pembayaran Midtrans.');
            }

            const snap = await loadSnapScript(
                data.snap_js_url || midtransConfig.snap_js_url,
                data.client_key || midtransConfig.client_key,
            );

            isPayingOnline.value = false;

            snap.pay(data.snap_token, {
                onSuccess: () => {
                    paymentFeedback.value = {
                        type: 'success',
                        text: 'Pembayaran berhasil diproses. Memperbarui status tagihan...',
                    };
                    router.reload({ preserveScroll: true });
                },
                onPending: () => {
                    paymentFeedback.value = {
                        type: 'info',
                        text: 'Instruksi pembayaran telah dibuat. Status tagihan otomatis lunas setelah pembayaran diterima.',
                    };
                    router.reload({ preserveScroll: true });
                },
                onError: () => {
                    paymentFeedback.value = {
                        type: 'error',
                        text: 'Pembayaran tidak selesai atau mengalami kendala. Silakan coba lagi.',
                    };
                },
                onClose: () => {
                    paymentFeedback.value = {
                        type: 'info',
                        text: 'Jendela pembayaran ditutup sebelum transaksi selesai.',
                    };
                },
            });
        } catch (err) {
            isPayingOnline.value = false;
            paymentFeedback.value = {
                type: 'error',
                text: err?.message || 'Terjadi kesalahan saat memulai pembayaran online.',
            };
        }
    };

    const payBillOnline = ({ studentProfileId, billId, amount, midtransConfig }) =>
        startSnapSession({
            endpoint: route('finance.midtrans.checkout'),
            body: {
                student_profile_id: studentProfileId,
                bill_id: billId,
                amount: amount || undefined,
            },
            midtransConfig,
        });

    return {
        isPayingOnline,
        paymentFeedback,
        payBillOnline,
        startSnapSession,
    };
}
