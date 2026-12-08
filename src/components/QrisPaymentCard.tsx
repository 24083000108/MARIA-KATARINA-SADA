import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, ShieldCheck } from 'lucide-react';
import { formatRupiah } from '../data/services';

interface QrisPaymentCardProps {
  merchantName: string;
  amount?: number;
  referenceId?: string;
  nmid?: string;
  isPaid?: boolean;
  compact?: boolean;
}

function formatTlv(tag: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildQrisPayload({
  merchantName,
  amount,
  referenceId,
  nmid = 'ID1026394810293',
}: {
  merchantName: string;
  amount?: number;
  referenceId?: string;
  nmid?: string;
}): string {
  const cleanMerchant = merchantName
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .slice(0, 25)
    .toUpperCase() || 'LAUNDRYEXPRESS';

  const isDynamic = typeof amount === 'number' && amount > 0;
  const pointOfInitiation = isDynamic ? '12' : '11';

  const merchantAccountInfo = [
    formatTlv('00', 'ID.CO.QRIS.WWW'),
    formatTlv('01', '9360091431026394810'),
    formatTlv('02', nmid),
    formatTlv('03', 'UMI'),
  ].join('');

  const additionalData = referenceId
    ? formatTlv('62', formatTlv('05', referenceId.slice(0, 20)))
    : '';

  const parts = [
    formatTlv('00', '01'),
    formatTlv('01', pointOfInitiation),
    formatTlv('26', merchantAccountInfo),
    formatTlv('52', '7211'),
    formatTlv('53', '360'),
    ...(isDynamic ? [formatTlv('54', String(Math.round(amount)))] : []),
    formatTlv('58', 'ID'),
    formatTlv('59', cleanMerchant),
    formatTlv('60', 'MALANG'),
    formatTlv('61', '65145'),
    ...(additionalData ? [additionalData] : []),
  ];

  const baseWithCrcTag = `${parts.join('')}6304`;
  const crc = computeCrc16Ccitt(baseWithCrcTag);
  return `${baseWithCrcTag}${crc}`;
}

export const QrisPaymentCard: React.FC<QrisPaymentCardProps> = ({
  merchantName,
  amount,
  referenceId,
  nmid = 'ID1026394810293',
  isPaid = false,
  compact = false,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const payload = useMemo(
    () => buildQrisPayload({ merchantName, amount, referenceId, nmid }),
    [merchantName, amount, referenceId, nmid]
  );

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!active) return;
        setQrDataUrl(url);
        setQrError(false);
      })
      .catch(() => {
        if (!active) return;
        setQrError(true);
      });

    return () => {
      active = false;
    };
  }, [payload]);

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    const safeName = merchantName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = qrDataUrl;
    link.download = `qris-${safeName}${referenceId ? `-${referenceId}` : ''}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="rounded-2xl border border-sky-200/90 bg-white overflow-hidden">
      <div className="px-5 py-3.5 bg-zinc-900 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="px-2 py-0.5 rounded bg-rose-600 text-white font-display text-xs font-extrabold tracking-wider shrink-0">
            QRIS
          </div>
          <span className="text-xs text-zinc-300 truncate">
            QR Code Standar Pembayaran Nasional
          </span>
        </div>
        <span className="text-xs font-semibold text-emerald-300 shrink-0">
          {isPaid ? 'Lunas' : 'Siap Scan'}
        </span>
      </div>

      <div className={compact ? 'p-4' : 'p-5 sm:p-6'}>
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="shrink-0 p-3 rounded-2xl border border-zinc-200 bg-white flex flex-col items-center justify-center">
            {qrDataUrl && !qrError ? (
              <img
                src={qrDataUrl}
                alt={`Barcode QRIS untuk ${merchantName}`}
                referrerPolicy="no-referrer"
                className={compact ? 'w-40 h-40 object-contain' : 'w-48 h-48 object-contain'}
              />
            ) : (
              <div
                className={`${
                  compact ? 'w-40 h-40' : 'w-48 h-48'
                } rounded-xl bg-sky-50 border border-sky-200 flex flex-col items-center justify-center text-center p-4 text-xs text-zinc-500`}
              >
                <QrCode className="w-8 h-8 text-rose-600 mb-2" />
                <span>Menyiapkan barcode QRIS...</span>
              </div>
            )}
            <p className="text-[11px] font-mono text-zinc-500 mt-2 tabular-nums">
              NMID: {nmid}
            </p>
          </div>

          <div className="flex-1 min-w-0 w-full space-y-3 text-center sm:text-left">
            <div>
              <p className="text-xs text-zinc-500">Merchant Penerima</p>
              <p className="font-display text-base font-bold text-zinc-900 truncate">
                {merchantName}
              </p>
              {referenceId && (
                <p className="text-xs font-mono text-zinc-500 mt-0.5 tabular-nums">
                  Ref Order: {referenceId}
                </p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200/80">
              <p className="text-xs text-zinc-600">
                {typeof amount === 'number' && amount > 0
                  ? 'Nominal Pembayaran QRIS'
                  : 'Jenis QRIS'}
              </p>
              <p className="font-mono text-xl font-bold text-zinc-900 tabular-nums mt-0.5">
                {typeof amount === 'number' && amount > 0
                  ? formatRupiah(amount)
                  : 'QRIS Dinamis / Kasir Outlet'}
              </p>
            </div>

            <div className="flex items-start gap-2 text-xs text-zinc-600 text-left">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Bisa di-scan menggunakan GoPay, OVO, DANA, ShopeePay, LinkAja, serta seluruh aplikasi
                Mobile Banking (BCA, Mandiri, BRI, BNI, BSI).
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={!qrDataUrl}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-rose-600" />
                <span>Unduh Barcode</span>
              </button>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Kode Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Salin Kode QRIS</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
