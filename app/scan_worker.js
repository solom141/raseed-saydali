// قراءة الباركود خارج خيط الواجهة، فلا تتأخر الحركة أثناء المسح.
'use strict';
importScripts('vendor/zxing.js');
ZXingWASM.prepareZXingModule({ overrides: { locateFile: (p, pre) => p.endsWith('.wasm') ? new URL('vendor/zxing_reader.wasm', self.location.href).href : pre + p } });
const options = { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code128', 'Code39', 'DataMatrix', 'QRCode'], tryHarder: true, tryRotate: true, tryInvert: false, textMode: 'Plain', maxNumberOfSymbols: 1 };
onmessage = async (e) => {
  const { id, buf, w, h } = e.data;
  let hit = null;
  try {
    const r = (await ZXingWASM.readBarcodes(new ImageData(new Uint8ClampedArray(buf), w, h), options)).find((x) => x.isValid && x.text);
    if (r) hit = { text: r.text, format: r.format };
  } catch (err) { postMessage({ id, error: String(err) }); return; }
  postMessage({ id, hit });
};
