// Kahvaltı ve davet düzenleri: uzun ve kısa metinlerde, fotoğraflı ve fotoğrafsız, hiçbir yazı örtülmez ya da taşmaz
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2100, height: 2200 } });
await p.goto('http://localhost:8765/tests/preview.html'); await p.evaluate(() => document.fonts.ready);
const res = await p.evaluate(async () => {
  const c = document.createElement('canvas'); c.width = 90; c.height = 70; const png = c.toDataURL(), all = { foto1: png, foto2: png, foto3: png, foto4: png };
  const base = { ...Poster.types.defaultValues('kvfoto'), date: '2027-01-17' };
  const long = { ...base, baslik: 'GELENEKSEL\nAİLE SABAHI\nKAHVALTISI', slogan: 'Pazar sabahı aynı sofrada buluşalım gelin', ust: 'ICMG ENFIELD · ÖĞRENCİ VE VELİ BULUŞMASI PROGRAMI 2027 YILI', davet: 'Bütün öğrencilerimiz ve velilerimiz ailecek kahvaltımıza davetlidir.', not: 'Dilerseniz ikramlıklarınızla kahvaltımıza katkıda bulunabilirsiniz, teşekkür ederiz sizlere.' };
  const cases = { normal: [base, {}], foto: [base, all], uzun: [long, {}], uzunfoto: [long, all], sade: [{ ...base, ust: '', slogan: '', time: '', davet: '', not: '', baslik: 'İFTAR' }, {}], tekfoto: [base, { foto1: png }] };
  const R = (e) => e.getBoundingClientRect(), bad = []; let n = 0;
  const hit = (a, z) => a.left < z.right - 3 && a.right > z.left + 3 && a.top < z.bottom - 3 && a.bottom > z.top + 3;
  for (const t of Poster.templates.filter((x) => (x.types || []).includes('kvfoto'))) for (const [name, [v, assets]] of Object.entries(cases)) {
    const r = Poster.types.buildEventState('kvfoto', v, { assets, address: '197–205 High Street, Ponders End, EN3 4DZ' });
    const st = document.getElementById('stage'); st.innerHTML = t.render(r.state); await new Promise((q) => requestAnimationFrame(q)); n++;
    const q = (s) => [...st.querySelectorAll(s)], po = R(st.querySelector('.poster')), ft = R(st.querySelector('.footer-strip')), o = (m) => bad.push(t.id + ' ' + name + ': ' + m);
    const ink = q('.kv-title span').map((e) => { const x = R(e), g = x.height * .14; return { left: x.left, right: x.right, top: x.top + g, bottom: x.bottom - g }; });
    const txt = [...q('.kv-top, .kv-slogan, .kv-davet, .kv-note, .kv-pill').map(R), ...ink];
    for (const x of txt) { if (x.left < po.left + 8 || x.right > po.right - 8 || x.top < po.top) o('yazı poster dışında'); if (x.bottom > ft.top + 1) o('yazı alt banda giriyor ' + Math.round(x.bottom - ft.top)); }
    for (const e of q('.kv-note')) if (e.scrollWidth > e.clientWidth + 2) o('not taşıyor');
    if (t.id !== 'kv-ustte') for (const ph of q('.kv-ph').map(R)) for (const i of ink) if (hit(i, ph)) { o('başlık fotoğrafa giriyor ' + Math.round(i.bottom - ph.top)); break; }
    for (const ph of q('.kv-ph').map(R)) for (const x of q('.kv-davet, .kv-note').map(R)) if (hit(x, ph)) o('davet yazısı fotoğrafta');
    const pill = R(st.querySelector('.kv-pill')); for (const x of [...ink, ...q('.kv-davet, .kv-note, .kv-slogan').map(R)]) if (hit(x, pill)) o('tarih yazıya giriyor');
  }
  return { n, bad };
});
await b.close();
res.bad.forEach((x) => console.log('FAIL', x)); console.log(res.bad.length ? res.bad.length + ' sorun' : res.n + ' yerleşim kontrolü geçti'); process.exit(res.bad.length ? 1 : 0);
