# Forest Kids Riga

Vercel üçün React və Vite demosu. Node 22.12 və ya daha yeni versiyada layihə qovluğundan bu əmrləri işə salın.

```sh
npm ci
npm run dev
```

## Yoxlama

```sh
npm run lint
npm test
npm run build
npm run preview
```

Önizləmə serveri işləyərkən digər terminalda `npm run check` quraşdırılmış Chrome ilə istifadəçi axınlarını və avtomatik əlçatanlıq qaydalarını sınaqdan keçirir. `node tests/cross.mjs` ayrıca Playwright WebKit və Firefox tələb edir. Modelin ehtiyat şəkillərini yeniləmək üçün işləyən önizləmə serveri ilə `node scripts/posters.mjs` istifadə olunur. Dəyişmiş şəkilləri daxil etmək üçün yenidən build edin.

## Vercel

Layihənin kök qovluğunda package.json və vercel.json yerləşir. Build əmri `npm run build`, çıxış qovluğu `dist` və framework Vite seçilib. Server, açar və mühit dəyişənlərinə ehtiyac yoxdur. Layihə domenə yayımlanmayıb. Demo üçün noindex aktivdir. Bu parametr məlumatı məxfi saxlamır.

## Məzmun və məhdudiyyətlər

- `src/content.js` üç dilin mətnlərini, `src/dates.js` qiymətləri, ünvanı və e-poçtu saxlayır. İlkin dil latış dilidir.
- `src/Booking.jsx` Riqa vaxtı ilə keçmiş günləri bağlayır. Təqvim tarix seçməyə imkan verir. O, real mövcudluğu göstərmir. Sorğu istifadəçinin e-poçt tətbiqində açılır. Məlumat serverə yazılmır, avtomatik sifariş və ya ödəniş yoxdur.
- `src/model.js` və `src/Scene.jsx` üç interaktiv Three.js maketini yaradır. Onlar məkanın miqyaslı surəti deyil. WebGL olmadıqda modellərin statik görüntüləri qalır. İlk illüstrasiya və dekorativ illüstrasiyalar Imagegen ilə yaradılıb. Ağac nişanı, rənglər və personajlar bu demo üçün konseptdir.
- Məkanın fotoları saytın daxilinə köçürülməyib. Foto düyməsi BērnuSvētki kataloquna aparır. Müştəridən təsdiq edilmiş fotolar alındıqda daxili qalereya ilə əvəz etmək olar.
- Qiymət, xidmət, qonaq tutumu, e-poçt və telefon ictimai kataloqlardan götürülüb. Müştərinin özündən son təsdiq alınmayıb. Təklif göndərilməyib.

## İstinadlar

- [BērnuSvētki](https://bernusvetki.lv/lv/listing/forest-kids-svetku-telpa-zolitude) — məkan, həftənin günlərinə görə tariflər və sosial şəbəkələr
- [PlayRoom](https://playroom.lv/lv/place/forest-kids/) — əlaqə məlumatları və məkanın görünüşü
- [Ballītes](https://ballites.lv/izklaides-vietas/ballisu-telpa-zolitude/) — tarixi məlumat və kənardan gətirilən yemək. Köhnə tariflər istifadə olunmayıb.
