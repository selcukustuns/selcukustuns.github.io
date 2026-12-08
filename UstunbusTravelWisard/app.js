let ykesOturumAnahtari = sessionStorage.getItem("ykes_token") || null;
let ykesGirisDenemeNo = 0;

async function ykesGirisKontrol(denenecekSifre) {
    try {
        const res = await fetch(`${YKES_API_BASE}/api/turlar`, {
            headers: {
                "Authorization": `Bearer ${denenecekSifre}`
            }
        });

        if (res.status === 401) {
            sessionStorage.removeItem("ykes_token");
            ykesOturumAnahtari = null;
            ykesGirisHatasiGoster("❌ Hatalı şifre! YKES sistemine giriş yetkiniz yok.");
            return false;
        }

        if (!res.ok) {
            throw new Error("Sunucuya bağlanılamadı.");
        }

        return true;
    } catch (err) {
        ykesGirisHatasiGoster("Bağlantı hatası: " + err.message);
        return false;
    }
}

/* ============================================================
   OPERATÖR ERİŞİMİ (Kullanıcı: selcukustun | Şifre: selcukustun1234)
   ============================================================ */
function ykesGetElement(id) {
    return document.querySelector(`#ykesCard #ykes-${id}`);
}

const YKES_API_BASE = "https://ykes-drive-bridge.vercel.app";
    let ykesAktifDosyaId = null;
    let ykesAktifKapasiteTipi = 46;
    let ykesMevcutKoltukListesi = [];
    let ykesSeciliKoltuklar = [];

    async function ykesTurlariYukle() {
        const select = ykesGetElement("turSecimi");
        select.innerHTML = '<option value="">⏳ Turlar taranıyor...</option>';

        try {
            const res = await fetch(`${YKES_API_BASE}/api/turlar`, {
                headers: { "Authorization": `Bearer ${ykesOturumAnahtari}` }
            });
            if (res.status === 401) {
                ykesOturumuKilitle("Oturum doğrulanamadı. Lütfen tekrar giriş yapın.");
                return;
            }
            const data = await res.json();
            if (!data.success) throw new Error(data.hata);

            select.innerHTML = '<option value="">-- Lütfen Bir Tur Seçiniz --</option>';

            const gruplar = {};
            data.dosyalar.forEach(d => {
                const k = d.klasor || "Ana Dizin";
                if (!gruplar[k]) gruplar[k] = [];
                gruplar[k].push(d);
            });

            for (const [kategori, dosyalar] of Object.entries(gruplar)) {
                const group = document.createElement("optgroup");
                group.label = `📁 ${kategori}`;
                dosyalar.forEach(d => {
                    const opt = document.createElement("option");
                    opt.value = d.id;
                    opt.innerText = d.name;
                    group.appendChild(opt);
                });
                select.appendChild(group);
            }
        } catch (err) {
            select.innerHTML = `<option value="">❌ Hata: ${err.message}</option>`;
        }
    }

    async function ykesTurSecildi() {
        const select = ykesGetElement("turSecimi");
        ykesAktifDosyaId = select.value;
        ykesSeciliKoltuklar = [];
        ykesYolcuFormunuYenile();
        if (!ykesAktifDosyaId) return;

        ykesBildirimGoster("⏳ Tur ve koltuk durumu yükleniyor...", "#0369a1", "#eff6ff", "#bfdbfe");

        try {
            const res = await fetch(`${YKES_API_BASE}/api/tur-detay?id=${ykesAktifDosyaId}`, {
                headers: { "Authorization": `Bearer ${ykesOturumAnahtari}` }
            });
            if (res.status === 401) {
                ykesOturumuKilitle("Oturum doğrulanamadı. Lütfen tekrar giriş yapın.");
                return;
            }
            const data = await res.json();
            if (!data.success) throw new Error(data.hata);

            ykesAktifKapasiteTipi = 46;
            data.sayfalar.forEach(s => {
                if (s.sayfa_adi.includes("41")) ykesAktifKapasiteTipi = 41;
                if (s.sayfa_adi.includes("54")) ykesAktifKapasiteTipi = 54;
            });

            ykesGetElement("aracTipiBaslik").innerText = `🚐 ${ykesAktifKapasiteTipi} Kişilik ${ykesAktifKapasiteTipi === 41 ? '(2+1 VIP)' : '(2+2)'}`;

            const krokiSayfa = data.sayfalar.find(s => s.sayfa_adi.includes(String(ykesAktifKapasiteTipi))) || data.sayfalar[0];
            const uedtsSayfa = data.sayfalar.find(s => s.sayfa_adi.includes("UEDTS") || s.sayfa_adi.includes("UETDS"));

            const cinsiyetler = {};
            if (uedtsSayfa && uedtsSayfa.satirlar) {
                uedtsSayfa.satirlar.forEach((satir, idx) => {
                    if (idx >= 2) {
                        const kNo = idx - 1;
                        const cVal = String(satir[4]?.deger || '').trim().toUpperCase();
                        if (cVal === 'K' || cVal.includes('KADIN')) cinsiyetler[kNo] = 'K';
                        else if (cVal === 'E' || cVal.includes('ERKEK')) cinsiyetler[kNo] = 'E';
                    }
                });
            }

            const KROKI_HUC_46 = {
                1: [17, 0], 2: [17, 1], 3: [17, 3], 4: [17, 4],
                5: [20, 0], 6: [20, 1], 7: [20, 3], 8: [20, 4],
                9: [23, 0], 10: [23, 1], 11: [23, 3], 12: [23, 4],
                13: [26, 0], 14: [26, 1], 15: [26, 3], 16: [26, 4],
                17: [29, 0], 18: [29, 1], 19: [29, 3], 20: [29, 4],
                21: [32, 0], 22: [32, 1],
                23: [35, 3], 24: [35, 4], 25: [35, 0], 26: [35, 1],
                27: [38, 3], 28: [38, 4], 29: [38, 0], 30: [38, 1],
                31: [41, 3], 32: [41, 4], 33: [41, 0], 34: [41, 1],
                35: [44, 3], 36: [44, 4], 37: [44, 0], 38: [44, 1],
                39: [47, 3], 40: [47, 4], 41: [47, 0], 42: [47, 1],
                43: [50, 3], 44: [50, 4], 45: [50, 0], 46: [50, 1]
            };
            const KROKI_HUC_41 = {
                1: [17, 0], 2: [17, 2], 3: [17, 3],
                4: [20, 0], 5: [20, 2], 6: [20, 3],
                7: [23, 0], 8: [23, 2], 9: [23, 3],
                10: [26, 0], 11: [26, 2], 12: [26, 3],
                13: [29, 0], 14: [29, 2], 15: [29, 3],
                16: [32, 0], 17: [32, 2], 18: [32, 3],
                19: [35, 0], 20: [35, 2], 21: [35, 3],
                22: [38, 0],
                23: [41, 0], 24: [41, 2], 25: [41, 3],
                26: [44, 0], 27: [44, 2], 28: [44, 3],
                29: [47, 0], 30: [47, 2], 31: [47, 3],
                32: [50, 0], 33: [50, 2], 34: [50, 3],
                35: [53, 0], 36: [53, 2], 37: [53, 3],
                38: [56, 0], 39: [56, 1], 40: [56, 2], 41: [56, 3]
            };
            const KROKI_HUC_54 = {
                ...KROKI_HUC_46,
                47: [54, 3], 48: [54, 4], 49: [54, 0], 50: [54, 1],
                51: [57, 3], 52: [57, 4], 53: [57, 0], 54: [57, 1]
            };

            let harita = KROKI_HUC_46;
            if (ykesAktifKapasiteTipi === 41) harita = KROKI_HUC_41;
            else if (ykesAktifKapasiteTipi === 54) harita = KROKI_HUC_54;

            const isimSutunIdx = (ykesAktifKapasiteTipi === 41) ? 6 : 7;
            const durakSutunIdx = (ykesAktifKapasiteTipi === 41) ? 10 : 11;
            ykesMevcutKoltukListesi = [];

            for (let no = 1; no <= ykesAktifKapasiteTipi; no++) {
                let renkliMi = false;
                let hucreRenkCss = "";
                let rgbDegerleri = null;

                if (harita[no]) {
                    const [rIdx, cIdx] = harita[no];
                    const hucre = krokiSayfa.satirlar[rIdx]?.[cIdx];
                    if (hucre && hucre.renk) {
                        const r = hucre.renk.red ?? 1;
                        const g = hucre.renk.green ?? 1;
                        const b = hucre.renk.blue ?? 1;
                        if (r < 0.96 || g < 0.96 || b < 0.96) {
                            renkliMi = true;
                            const r255 = Math.round(r * 255);
                            const g255 = Math.round(g * 255);
                            const b255 = Math.round(b * 255);
                            hucreRenkCss = `rgb(${r255}, ${g255}, ${b255})`;
                            rgbDegerleri = { r: r255, g: g255, b: b255 };
                        }
                    }
                }

                const satirIdx = no + 6;
                const isim = String(krokiSayfa.satirlar[satirIdx]?.[isimSutunIdx]?.deger || '').trim();
                const durak = String(krokiSayfa.satirlar[satirIdx]?.[durakSutunIdx]?.deger || '').trim();
                const doluMu = (renkliMi || isim !== '');

                ykesMevcutKoltukListesi.push({
                    no: no,
                    dolu: doluMu,
                    isim: isim || (renkliMi ? "Grup Kayıt" : ""),
                    durak: durak,
                    cinsiyet: doluMu ? (cinsiyetler[no] || 'E') : null,
                    gercekRenk: hucreRenkCss,
                    rgb: rgbDegerleri
                });
            }

            ykesKrokiyiCiz(ykesMevcutKoltukListesi, ykesAktifKapasiteTipi);
            ykesBildirimGoster(`✅ "${data.baslik}" yüklendi.`, "#166534", "#f0fdf4", "#bbf7d0");

        } catch (err) {
            ykesBildirimGoster(`❌ Hata: ${err.message}`, "#991b1b", "#fee2e2", "#fca5a5");
        }
    }

    function ykesKrokiyiCiz(koltuklar, kapasite) {
        const krokiAlani = ykesGetElement("krokiAlani");
        krokiAlani.innerHTML = "";

        let bosSayisi = 0;
        koltuklar.forEach(k => { if (!k.dolu) bosSayisi++; });
        ykesGetElement("koltukSayac").innerText = `${bosSayisi} Boş Koltuk`;

        if (kapasite === 41) {
            const siralama41 = [
                { sol: [1],   sag: [2, 3] },
                { sol: [4],   sag: [5, 6] },
                { sol: [7],   sag: [8, 9] },
                { sol: [10],  sag: [11, 12] },
                { sol: [13],  sag: [14, 15] },
                { sol: [16],  sag: [17, 18] },
                { sol: [19],  sag: [20, 21] },
                { sol: [22],  sag: 'kapi' },
                { sol: [23],  sag: [24, 25] },
                { sol: [26],  sag: [27, 28] },
                { sol: [29],  sag: [30, 31] },
                { sol: [32],  sag: [33, 34] },
                { sol: [35],  sag: [36, 37] },
                { arka: [38, 39, 40, 41] }
            ];

            siralama41.forEach(sira => {
                const rowDiv = document.createElement("div");
                if (sira.arka) {
                    rowDiv.style.display = "grid";
                    rowDiv.style.gridTemplateColumns = "1fr 1fr 1fr 1fr";
                    rowDiv.style.gap = "6px";
                    sira.arka.forEach(no => rowDiv.appendChild(ykesButonUret(no, koltuklar)));
                } else {
                    rowDiv.style.display = "grid";
                    rowDiv.style.gridTemplateColumns = "1fr 24px 1fr 1fr";
                    rowDiv.style.gap = "6px";
                    rowDiv.style.alignItems = "center";
                    rowDiv.appendChild(ykesButonUret(sira.sol[0], koltuklar));

                    const koridor = document.createElement("div");
                    koridor.style.textAlign = "center";
                    koridor.style.color = "#94a3b8";
                    koridor.innerText = sira.sag === 'kapi' ? "║" : "│";
                    rowDiv.appendChild(koridor);

                    if (sira.sag === 'kapi') {
                        const kapi = document.createElement("div");
                        kapi.className = "orta-kapi-blok";
                        kapi.innerHTML = `<span>🚪</span> <span>ORTA KAPI</span>`;
                        rowDiv.appendChild(kapi);
                    } else {
                        rowDiv.appendChild(ykesButonUret(sira.sag[0], koltuklar));
                        rowDiv.appendChild(ykesButonUret(sira.sag[1], koltuklar));
                    }
                }
                krokiAlani.appendChild(rowDiv);
            });
            return;
        }

        const siralama2x2 = [
            { sol: [1, 2],   sag: [3, 4] },
            { sol: [5, 6],   sag: [7, 8] },
            { sol: [9, 10],  sag: [11, 12] },
            { sol: [13, 14], sag: [15, 16] },
            { sol: [17, 18], sag: [19, 20] },
            { sol: [21, 22], sag: 'kapi' },
            { sol: [25, 26], sag: [23, 24] },
            { sol: [29, 30], sag: [27, 28] },
            { sol: [33, 34], sag: [31, 32] },
            { sol: [37, 38], sag: [35, 36] },
            { sol: [41, 42], sag: [39, 40] },
            { sol: [45, 46], sag: [43, 44] }
        ];

        if (kapasite === 54) {
            siralama2x2.push({ sol: [49, 50], sag: [47, 48] });
            siralama2x2.push({ sol: [53, 54], sag: [51, 52] });
        }

        siralama2x2.forEach(sira => {
            const rowDiv = document.createElement("div");
            rowDiv.style.display = "grid";
            rowDiv.style.gridTemplateColumns = "1fr 1fr 22px 1fr 1fr";
            rowDiv.style.gap = "6px";
            rowDiv.style.alignItems = "center";

            rowDiv.appendChild(ykesButonUret(sira.sol[0], koltuklar));
            rowDiv.appendChild(ykesButonUret(sira.sol[1], koltuklar));

            const koridor = document.createElement("div");
            koridor.style.textAlign = "center";
            koridor.style.color = "#94a3b8";
            koridor.innerText = sira.sag === 'kapi' ? "║" : "│";
            rowDiv.appendChild(koridor);

            if (sira.sag === 'kapi') {
                const kapi = document.createElement("div");
                kapi.className = "orta-kapi-blok";
                kapi.innerHTML = `<span>🚪</span> <span>ORTA KAPI</span>`;
                rowDiv.appendChild(kapi);
            } else {
                rowDiv.appendChild(ykesButonUret(sira.sag[0], koltuklar));
                rowDiv.appendChild(ykesButonUret(sira.sag[1], koltuklar));
            }

            krokiAlani.appendChild(rowDiv);
        });
    }

    function ykesButonUret(kNo, koltuklar) {
        const kVeri = koltuklar.find(x => x.no === kNo);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "ykes-btnKoltuk_" + kNo;
        btn.style.padding = "9px 0";
        btn.style.borderRadius = "7px";
        btn.style.fontWeight = "800";
        btn.style.fontSize = "12px";

        if (kVeri.dolu) {
            btn.style.cursor = "not-allowed";
            const infoText = `Koltuk ${kNo}: ${kVeri.isim}${kVeri.durak ? ' | Durak: ' + kVeri.durak : ''}`;
            btn.title = infoText;

            if (kVeri.gercekRenk && kVeri.rgb) {
                btn.style.background = kVeri.gercekRenk;
                btn.style.border = "1.5px solid rgba(0,0,0,0.18)";
                const parlaklik = (kVeri.rgb.r * 299 + kVeri.rgb.g * 587 + kVeri.rgb.b * 114) / 1000;
                btn.style.color = parlaklik > 140 ? "#0f172a" : "#ffffff";
            } else {
                btn.style.background = "#e2e8f0";
                btn.style.border = "1.5px solid #cbd5e1";
                btn.style.color = "#475569";
            }

            const cinsiyetIcon = kVeri.cinsiyet === 'K' ? '👩' : (kVeri.cinsiyet === 'E' ? '👨' : '🔒');
            btn.innerText = `${kNo} ${cinsiyetIcon}`;
        } else {
            const seciliMi = ykesSeciliKoltuklar.includes(kNo);
            if (seciliMi) {
                btn.style.background = "#2563eb";
                btn.style.color = "#ffffff";
                btn.style.border = "1.5px solid #1d4ed8";
            } else {
                btn.style.background = "#ffffff";
                btn.style.color = "#15803d";
                btn.style.border = "1.5px solid #86efac";
            }
            btn.style.cursor = "pointer";
            btn.innerText = String(kNo);
            btn.onclick = () => ykesKoltukTiklandi(kNo);
        }
        return btn;
    }

    function ykesKoltukTiklandi(kNo) {
        const idx = ykesSeciliKoltuklar.indexOf(kNo);
        if (idx > -1) {
            ykesSeciliKoltuklar.splice(idx, 1);
        } else {
            ykesSeciliKoltuklar.push(kNo);
            ykesSeciliKoltuklar.sort((a, b) => a - b);
        }

        ykesMevcutKoltukListesi.forEach(k => {
            if (!k.dolu) {
                const b = ykesGetElement("btnKoltuk_" + k.no);
                if (b) {
                    if (ykesSeciliKoltuklar.includes(k.no)) {
                        b.style.background = "#2563eb";
                        b.style.color = "#ffffff";
                        b.style.borderColor = "#1d4ed8";
                    } else {
                        b.style.background = "#ffffff";
                        b.style.color = "#15803d";
                        b.style.borderColor = "#86efac";
                    }
                }
            }
        });

        ykesYolcuFormunuYenile();
    }

    function ykesSecimleriTemizle() {
        ykesSeciliKoltuklar = [];
        ykesMevcutKoltukListesi.forEach(k => {
            if (!k.dolu) {
                const b = ykesGetElement("btnKoltuk_" + k.no);
                if (b) {
                    b.style.background = "#ffffff";
                    b.style.color = "#15803d";
                    b.style.borderColor = "#86efac";
                }
            }
        });
        ykesYolcuFormunuYenile();
    }

    function ykesYolcuFormunuYenile() {
        const container = ykesGetElement("yolcuListesiFormu");
        const btnKaydet = ykesGetElement("btnKaydet");
        const sayac = ykesGetElement("seciliSayac");

        sayac.innerText = ykesSeciliKoltuklar.length;
        btnKaydet.disabled = (ykesSeciliKoltuklar.length === 0);

        if (ykesSeciliKoltuklar.length === 0) {
            container.innerHTML = `<div style="text-align:center; padding:30px 10px; color:#94a3b8; font-size:13px;">
                Henüz koltuk seçilmedi. Soldaki şemadan boş koltuklara tıklayın.
            </div>`;
            return;
        }

        container.innerHTML = "";

        ykesSeciliKoltuklar.forEach((kNo, index) => {
            const card = document.createElement("div");
            card.className = "passenger-card";
            card.innerHTML = `
                <div class="passenger-card-header">
                    <span>💺 Koltuk No: ${kNo} (${index + 1}. Yolcu)</span>
                    <button type="button" onclick="ykesKoltukTiklandi(${kNo})" style="background:none; border:none; color:#ef4444; font-weight:bold; cursor:pointer;">✖ Kaldır</button>
                </div>
                
                <!-- Satır 1: Ad Soyad & Cinsiyet -->
                <div style="display:grid; grid-template-columns: 2fr 1fr; gap:8px; margin-bottom:8px;">
                    <div>
                        <label style="font-size:11px; font-weight:700; color:#64748b; margin-bottom:2px; display:block;">Yolcu Adı Soyadı:</label>
                        <input type="text" id="ykes-ad_${kNo}" placeholder="Örn: Selçuk Üstün" style="font-weight:600;">
                    </div>
                    <div>
                        <label style="font-size:11px; font-weight:700; color:#64748b; margin-bottom:2px; display:block;">Cinsiyet:</label>
                        <select id="ykes-cins_${kNo}">
                            <option value="E">👨 Erkek</option>
                            <option value="K">👩 Kadın</option>
                        </select>
                    </div>
                </div>

                <!-- Satır 2: T.C. Kimlik & Doğum Tarihi (Opsiyonel) -->
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-bottom:8px;">
                    <div>
                        <label style="font-size:11px; font-weight:700; color:#64748b; margin-bottom:2px; display:block;">T.C. Kimlik / Pasaport:</label>
                        <input type="text" id="ykes-tc_${kNo}" maxlength="11" placeholder="11 Haneli T.C.">
                    </div>
                    <div>
                        <label style="font-size:11px; font-weight:700; color:#64748b; margin-bottom:2px; display:block;">Doğum Tarihi (Opsiyonel):</label>
                        <input type="text" id="ykes-dogum_${kNo}" placeholder="GG.AA.YYYY">
                    </div>
                </div>

                <!-- Satır 3: Telefon & Biniş Durağı -->
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
                    <div>
                        <label style="font-size:11px; font-weight:700; color:#64748b; margin-bottom:2px; display:block;">Telefon Numarası:</label>
                        <input type="text" id="ykes-tel_${kNo}" placeholder="0532..." value="">
                    </div>
                    <div>
                        <label style="font-size:11px; font-weight:700; color:#64748b; margin-bottom:2px; display:block;">Biniş Durağı:</label>
                        <select id="ykes-durak_${kNo}">
                            <option value="Mersin - Vipol">Mersin - Vipol</option>
                            <option value="Mersin - Forum">Mersin - Forum</option>
                            <option value="Mersin - Eski Devlet Hastanesi">Mersin - Eski Devlet Hastanesi</option>
                            <option value="Tarsus - Ofis" selected>Tarsus - Ofis</option>
                            <option value="Tarsus - Madame Home">Tarsus - Madame Home</option>
                            <option value="Tarsus - Cengiz Topel">Tarsus - Cengiz Topel</option>
                            <option value="Tarsus - Kleopatra">Tarsus - Kleopatra</option>
                            <option value="Adana - Duygu Kafe">Adana - Duygu Kafe</option>
                        </select>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function ykesTopluDurakUygula() {
        const secilen = ykesGetElement("topluDurakSecici").value;
        if (!secilen) return;
        ykesSeciliKoltuklar.forEach(kNo => {
            const el = ykesGetElement(`durak_${kNo}`);
            if (el) el.value = secilen;
        });
    }

    function ykesTopluTelUygula() {
        const val = ykesGetElement("topluTelInput").value;
        ykesSeciliKoltuklar.forEach(kNo => {
            const el = ykesGetElement(`tel_${kNo}`);
            if (el) el.value = val;
        });
    }

    async function ykesGrubuKaydet() {
        if (!ykesAktifDosyaId || ykesSeciliKoltuklar.length === 0) return;

        const yolcular = [];
        for (const kNo of ykesSeciliKoltuklar) {
            const ad = ykesGetElement(`ad_${kNo}`)?.value.trim();
            if (!ad) {
                alert(`Lütfen Koltuk ${kNo} için yolcu adı girin!`);
                ykesGetElement(`ad_${kNo}`)?.focus();
                return;
            }
            yolcular.push({
                koltuk_no: kNo,
                ad_soyad: ad,
                cinsiyet: ykesGetElement(`cins_${kNo}`)?.value || 'E',
                tc_kimlik: ykesGetElement(`tc_${kNo}`)?.value.trim() || '',
                dogum_tarihi: ykesGetElement(`dogum_${kNo}`)?.value.trim() || '',
                telefon: ykesGetElement(`tel_${kNo}`)?.value.trim() || '-',
                binis_duragi: ykesGetElement(`durak_${kNo}`)?.value || ''
            });
        }

        const btn = ykesGetElement("btnKaydet");
        btn.disabled = true;
        ykesBildirimGoster(`⏳ ${yolcular.length} yolcu kaydediliyor...`, "#0369a1", "#eff6ff", "#bfdbfe");

        try {
            const res = await fetch(`${YKES_API_BASE}/api/grup-kaydet`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${ykesOturumAnahtari}`
                },
                body: JSON.stringify({
                    dosya_id: ykesAktifDosyaId,
                    kapasite: ykesAktifKapasiteTipi,
                    yolcular: yolcular
                })
            });
            const data = await res.json();
            if (res.status === 401) {
                ykesOturumuKilitle("Oturum doğrulanamadı. Lütfen tekrar giriş yapın.");
                throw new Error("Girdiğiniz YKES şifresi yanlış!");
            }
            if (!data.success) throw new Error(data.hata);

            ykesBildirimGoster(`✅ Başarılı: ${data.mesaj}`, "#166534", "#f0fdf4", "#bbf7d0");

            ykesSeciliKoltuklar = [];
            ykesYolcuFormunuYenile();
            ykesTurSecildi();

        } catch (err) {
            ykesBildirimGoster(`❌ Kayıt Hatası: ${err.message}`, "#991b1b", "#fee2e2", "#fca5a5");
            btn.disabled = false;
        }
    }

    function ykesBildirimGoster(mesaj, renk, arkaplan, kenarlik) {
        const durum = ykesGetElement("durumKutusu");
        durum.style.display = "block";
        durum.style.color = renk;
        durum.style.background = arkaplan;
        durum.style.border = "1px solid " + kenarlik;
        durum.innerHTML = mesaj;
    }

    function ykesGirisHatasiGoster(mesaj) {
        const hata = ykesGetElement("loginError");
        hata.textContent = mesaj;
        hata.style.display = "block";
    }

    function ykesOturumuKilitle(mesaj) {
        ykesGirisDenemeNo++;
        ykesOturumAnahtari = null;
        sessionStorage.removeItem("ykes_token");
        ykesGetElement("ykesPanelContent").style.display = "none";
        ykesGetElement("ykesLoginCard").style.display = "block";
        ykesGetElement("loginPassword").value = "";
        ykesGirisHatasiGoster(mesaj);
    }

    async function ykesGirisYap() {
        const sifreInput = ykesGetElement("loginPassword");
        const hata = ykesGetElement("loginError");
        const btn = ykesGetElement("btnGiris");
        const sifre = sifreInput.value.trim();
        if (!sifre) {
            ykesGirisHatasiGoster("Şifre girilmedi, erişim engellendi!");
            sifreInput.focus();
            return;
        }

        const denemeNo = ++ykesGirisDenemeNo;
        hata.style.display = "none";
        hata.textContent = "";
        btn.disabled = true;
        btn.className = "btn-orange";
        btn.innerHTML = `<span class="spinner"></span> Giriş Kontrol Ediliyor...`;

        try {
            const izin = await ykesGirisKontrol(sifre);
            if (denemeNo !== ykesGirisDenemeNo || !document.getElementById("tabYkes").classList.contains("active")) return;
            if (!izin) {
                btn.className = "btn-red btn-danger-anim";
                btn.textContent = "❌ Hatalı Şifre !";
                sifreInput.value = "";
                await new Promise(resolve => setTimeout(resolve, 1500));
                if (denemeNo === ykesGirisDenemeNo) {
                    btn.className = "btn-orange";
                    btn.textContent = "🔓 YKES'e Giriş Yap";
                    btn.disabled = false;
                    sifreInput.focus();
                }
                return;
            }

            await new Promise(resolve => setTimeout(resolve, 1500));
            if (denemeNo !== ykesGirisDenemeNo || !document.getElementById("tabYkes").classList.contains("active")) return;

            btn.className = "btn-orange btn-success-anim";
            btn.innerHTML = "✅ Giriş Onaylandı";
            await new Promise(resolve => setTimeout(resolve, 800));
            if (denemeNo !== ykesGirisDenemeNo || !document.getElementById("tabYkes").classList.contains("active")) return;

            ykesOturumAnahtari = sifre;
            sessionStorage.setItem("ykes_token", ykesOturumAnahtari);
            ykesGetElement("ykesLoginCard").style.display = "none";
            ykesGetElement("ykesPanelContent").style.display = "block";
            ykesTurlariYukle();
        } finally {
            if (denemeNo === ykesGirisDenemeNo) {
                btn.disabled = false;
                btn.className = "btn-orange";
                btn.innerHTML = "🔓 YKES'e Giriş Yap";
            }
        }
    }

const OPERATOR_KULLANICI_ADI = "selcukustun";
const OPERATOR_SIFRE = "selcukustun1234";

let operatorOturumuAcik = false;

async function ibanBilgisiKopyala(elementId, button, removeSpaces = false) {
    const valueElement = document.getElementById(elementId);
    if (!valueElement || !button) return;

    let value = valueElement.textContent.trim();
    if (removeSpaces) value = value.replace(/\s+/g, "");

    try {
        await navigator.clipboard.writeText(value);
        button.textContent = "Kopyalandı!";
        button.classList.add("copied");
    } catch {
        button.textContent = "Kopyalanamadı";
    }

    window.setTimeout(() => {
        button.textContent = "Kopyala";
        button.classList.remove("copied");
    }, 2000);
}

function panelSekmesiDegistir(sekme) {
    if (sekme !== "ykes") {
        ykesGirisDenemeNo++;
        ykesOturumAnahtari = null;
        sessionStorage.removeItem("ykes_token");
    }

    const loginCard = document.getElementById("operatorLoginCard");
    const adminCard = document.getElementById("adminPanelCard");
    const fileCard = document.getElementById("fileUploadCard");
    const evrakCard = document.getElementById("evrakYonetimiCard");
    const mesafeCard = document.getElementById("mesafeOlcerCard");
    const kdvCard = document.getElementById("kdvHesaplayiciCard");
    const taksitCard = document.getElementById("taksitTablosuCard");
    const ykesCard = document.getElementById("ykesCard");
    const ibanCard = document.getElementById("ibanBilgisiCard");
    const uetdsCard = document.getElementById("uetdsCard");
    const durakCard = document.getElementById("durakListesiCard");
    const sozlesmeCard = document.getElementById("sozlesmeCard");
    const turProgramiCard = document.getElementById("turProgramiCard");
    const aracKiraCard = document.getElementById("aracKiraCard");
    const personelCard = document.getElementById("personelPaneliCard");
    const hizliMesajCard = document.getElementById("hizliMesajBariCard");
    
    const personelTab = document.getElementById("tabPersonel");
    const operatorTab = document.getElementById("tabOperator");
    const fileTab = document.getElementById("tabDosya");
    const evrakTab = document.getElementById("tabEvrak");
    const mesafeTab = document.getElementById("tabMesafe");
    const kdvTab = document.getElementById("tabKdv");
    const taksitTab = document.getElementById("tabTaksit");
    const ykesTab = document.getElementById("tabYkes");
    const ibanTab = document.getElementById("tabIban");
    const uetdsTab = document.getElementById("tabUetds");
    const durakTab = document.getElementById("tabDurak");
    const sozlesmeTab = document.getElementById("tabSozlesme");
    const turProgramiTab = document.getElementById("tabTurProgrami");
    const aracKiraTab = document.getElementById("tabAracKira");

    if (personelTab) personelTab.classList.remove("active");
    if (operatorTab) operatorTab.classList.remove("active");
    if (fileTab) fileTab.classList.remove("active");
    if (evrakTab) evrakTab.classList.remove("active");
    if (mesafeTab) mesafeTab.classList.remove("active");
    if (kdvTab) kdvTab.classList.remove("active");
    if (taksitTab) taksitTab.classList.remove("active");
    if (ykesTab) ykesTab.classList.remove("active");
    if (ibanTab) ibanTab.classList.remove("active");
    if (uetdsTab) uetdsTab.classList.remove("active");
    if (durakTab) durakTab.classList.remove("active");
    if (sozlesmeTab) sozlesmeTab.classList.remove("active");
    if (turProgramiTab) turProgramiTab.classList.remove("active");
    if (aracKiraTab) aracKiraTab.classList.remove("active");

    if (loginCard) loginCard.style.display = "none";
    if (adminCard) adminCard.style.display = "none";
    if (fileCard) fileCard.style.display = "none";
    if (evrakCard) evrakCard.style.display = "none";
    if (mesafeCard) mesafeCard.style.display = "none";
    if (kdvCard) kdvCard.style.display = "none";
    if (taksitCard) taksitCard.style.display = "none";
    if (ykesCard) ykesCard.style.display = "none";
    if (ibanCard) ibanCard.style.display = "none";
    if (uetdsCard) uetdsCard.style.display = "none";
    if (durakCard) durakCard.style.display = "none";
    if (sozlesmeCard) sozlesmeCard.style.display = "none";
    if (turProgramiCard) turProgramiCard.style.display = "none";
    if (aracKiraCard) aracKiraCard.style.display = "none";
    if (personelCard) personelCard.style.display = "none";
    if (hizliMesajCard) hizliMesajCard.style.display = "none";

    if (sekme === "personel") {
        if (personelTab) personelTab.classList.add("active");
        if (personelCard) personelCard.style.display = "block";
        if (hizliMesajCard) hizliMesajCard.style.display = "block";
        return;
    }

    if (sekme === "taksit") {
        if (taksitTab) taksitTab.classList.add("active");
        if (taksitCard) taksitCard.style.display = "block";
        taksitArayuzunuHazirla();
        return;
    }

    if (sekme === "ykes") {
        ykesGirisDenemeNo++;
        ykesOturumAnahtari = null;
        sessionStorage.removeItem("ykes_token");
        ykesGetElement("loginPassword").value = "";
        ykesGetElement("loginError").textContent = "";
        ykesGetElement("loginError").style.display = "none";
        ykesGetElement("btnGiris").disabled = false;
        ykesGetElement("ykesPanelContent").style.display = "none";
        ykesGetElement("ykesLoginCard").style.display = "block";
        if (ykesTab) ykesTab.classList.add("active");
        if (ykesCard) ykesCard.style.display = "block";
        ykesGetElement("loginPassword").focus();
        return;
    }

    if (sekme === "iban") {
        if (ibanTab) ibanTab.classList.add("active");
        if (ibanCard) ibanCard.style.display = "block";
        return;
    }

    if (sekme === "uetds") {
        if (uetdsTab) uetdsTab.classList.add("active");
        if (uetdsCard) uetdsCard.style.display = "block";
        uetdsInit();
        return;
    }

    if (sekme === "durak") {
        if (durakTab) durakTab.classList.add("active");
        if (durakCard) durakCard.style.display = "block";
        return;
    }

    if (sekme === "sozlesme") {
        if (sozlesmeTab) sozlesmeTab.classList.add("active");
        if (sozlesmeCard) sozlesmeCard.style.display = "block";
        return;
    }

    if (sekme === "turprogrami") {
        if (turProgramiTab) turProgramiTab.classList.add("active");
        if (turProgramiCard) turProgramiCard.style.display = "block";
        renderPages();
        return;
    }

    if (sekme === "arackira") {
        if (aracKiraTab) aracKiraTab.classList.add("active");
        if (aracKiraCard) aracKiraCard.style.display = "block";
        aracKiraInit();
        return;
    }

    if (sekme === "dosya") {
        if (fileTab) fileTab.classList.add("active");
        if (fileCard) fileCard.style.display = "block";
        return;
    }

    if (sekme === "evrak") {
        if (evrakTab) evrakTab.classList.add("active");
        if (evrakCard) evrakCard.style.display = "block";
        return;
    }

    if (sekme === "mesafe") {
        if (mesafeTab) mesafeTab.classList.add("active");
        if (mesafeCard) mesafeCard.style.display = "block";
        haritayiIlklendir();
        canliFiyatlariGoster();
        return;
    }

    if (sekme === "kdv") {
        if (kdvTab) kdvTab.classList.add("active");
        if (kdvCard) kdvCard.style.display = "block";
        const kdvInp = document.getElementById("kdvTutar");
        if (kdvInp) kdvInp.focus();
        return;
    }

    if (operatorTab) operatorTab.classList.add("active");

    if (operatorOturumuAcik) {
        if (adminCard) adminCard.style.display = "block";
        taksitOranGuncellemeGridCiz();
    } else {
        if (loginCard) loginCard.style.display = "block";
        const uInp = document.getElementById("operatorUsername");
        if (uInp) uInp.focus();
    }
}

async function operatorGirisYap() {
    const kullaniciAdi = document.getElementById("operatorUsername").value.trim().toLowerCase();
    const sifre = document.getElementById("operatorPassword").value.trim();
    const hata = document.getElementById("operatorLoginError");
    const btn = document.getElementById("btnOperatorGiris");

    hata.style.display = "none";
    hata.textContent = "";

    if (!kullaniciAdi || !sifre) {
        hata.textContent = "Lütfen kullanıcı adı ve şifreyi girin.";
        hata.style.display = "block";
        return;
    }

    if (kullaniciAdi === OPERATOR_KULLANICI_ADI && sifre === OPERATOR_SIFRE) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner"></span> Giriş Yapılıyor...`;

        await new Promise(resolve => setTimeout(resolve, 1500));

        btn.className = "btn-orange btn-success-anim";
        btn.innerHTML = `✅ Giriş Onaylandı`;

        await new Promise(resolve => setTimeout(resolve, 800));

        operatorOturumuAcik = true;
        document.getElementById("operatorLoginCard").style.display = "none";
        document.getElementById("adminPanelCard").style.display = "block";
        document.getElementById("operatorStatus").style.display = "inline-block";
        document.getElementById("cikisYapBtnUst").style.display = "inline-flex";
        
        btn.disabled = false;
        btn.className = "btn-orange";
        btn.innerHTML = "🔓 Giriş Yap";

        taksitOranGuncellemeGridCiz();
    } else {
        hata.textContent = "Kullanıcı adı veya şifre hatalı.";
        hata.style.display = "block";
        document.getElementById("operatorPassword").value = "";
    }
}

async function operatorCikisYap() {
    const btn = document.getElementById("cikisYapBtnUst");
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner"></span> Çıkış Yapılıyor...`;
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        btn.className = "btn-red btn-small btn-danger-anim";
        btn.innerHTML = `🔒 Oturum Kapatıldı`;
        
        await new Promise(resolve => setTimeout(resolve, 600));
        
        btn.disabled = false;
        btn.className = "btn-red btn-small";
        btn.innerHTML = "🔒 Çıkış Yap";
    }

    operatorOturumuAcik = false;
    document.getElementById("operatorUsername").value = "";
    document.getElementById("operatorPassword").value = "";
    document.getElementById("operatorLoginError").style.display = "none";
    document.getElementById("operatorStatus").style.display = "none";
    document.getElementById("cikisYapBtnUst").style.display = "none";
    
    panelSekmesiDegistir("personel");
}

/* ============================================================
   TUR TAKSİT MOTORU & JSON FİYAT/ORAN YÖNETİMİ
   ============================================================ */
let TAKSIT_ORANLARI = [
    { taksit: 2, oran: 7.20 },
    { taksit: 3, oran: 9.15 },
    { taksit: 4, oran: 11.10 },
    { taksit: 5, oran: 13.90 },
    { taksit: 6, oran: 15.20 },
    { taksit: 7, oran: 16.40 },
    { taksit: 8, oran: 18.10 },
    { taksit: 9, oran: 19.35 },
    { taksit: 10, oran: 22.20 },
    { taksit: 11, oran: 24.30 },
    { taksit: 12, oran: 26.40 }
];

const KAPLICA_VARSAYILAN_FIYATLARI = {
    "2": 6000,
    "3": 8200,
    "4": 10500,
    "5": 12700,
    "6": 14900
};

let SEZONLUK_TUR_FIYATLARI = {
    "eskisehir": { "0": 2000 },
    "kapadokya": { "0": 1000 },
    "gaziantep": { "0": 1250 },
    "ankara": { "0": 1750 },
    "mut_yerkopru": { "0": 1000 },
    "mardin_midyat": { "0": 2000 },
    "konya": { "0": 1300 },
    "dogu_karadeniz": { "2": 7000, "3": 10000, "4": 13000 },
    "dogu_anadolu": { "3": 11500 },
    "bati_karadeniz": { "1": 5250, "2": 8500 },
    "kuzey_ege": { "1": 5750, "2": 8500 },
    "kas_demre": { "1": 5500 },
    "istanbul": { "2": 7300 },
    "canakkale": { "1": 6500 },
    "gap": { "1": 4750 },
    "guney_ege": { "3": 14500 },
    "tunceli_kemaliye": { "1": 5000 },
    "bursa": { "1": 5750 },
    "kaplica": { ...KAPLICA_VARSAYILAN_FIYATLARI }
};

let aktifTaksitModu = 'tur';
let aktifTaksitTurTipi = 'all';

function turfiyatlariniOtomatikYukle() {
    fetch("projectlibraries/turfiyatları.json", {
        cache: "no-store"
    })
        .then(res => {
            if (!res.ok) {
                throw new Error("Tur fiyatları JSON dosyası okunamadı.");
            }
            return res.json();
        })
        .then(veri => {
            turFiyatVerisiniUygula(veri);
            console.log("✅ Tur fiyatları otomatik yüklendi.");
        })
        .catch(() => {
            console.warn("⚠️ Dahili tur fiyat listesi kullanılıyor.");

            SEZONLUK_TUR_FIYATLARI.kaplica = {
                ...KAPLICA_VARSAYILAN_FIYATLARI,
                ...(SEZONLUK_TUR_FIYATLARI.kaplica || {})
            };

            taksitArayuzunuHazirla();
        });
}

function turFiyatVerisiniUygula(veri) {

    if (!veri || typeof veri !== "object" || Array.isArray(veri)) {
        return;
    }

    // JSON dosyasındaki tur fiyatlarını yükle.
    if (veri.fiyatlar && typeof veri.fiyatlar === "object") {

        SEZONLUK_TUR_FIYATLARI = {
            ...veri.fiyatlar
        };

    } else if (!veri.oranlar) {

        SEZONLUK_TUR_FIYATLARI = {
            ...veri
        };

    }

    // Kaplıca fiyatlarının silinmesini engelle.
    // JSON içerisinde güncel fiyat varsa öncelik JSON'a verilir.
    SEZONLUK_TUR_FIYATLARI.kaplica = {
        ...KAPLICA_VARSAYILAN_FIYATLARI,
        ...(SEZONLUK_TUR_FIYATLARI.kaplica || {})
    };

    // Mevcut taksit oranlarını yükle.
    if (veri.oranlar && Array.isArray(veri.oranlar)) {
        TAKSIT_ORANLARI = veri.oranlar;
    }

    // Arayüzü güncelle.
    taksitArayuzunuHazirla();

    if (operatorOturumuAcik) {
        taksitOranGuncellemeGridCiz();
    }

    console.log(
        "♨️ Kaplıca fiyatları:",
        SEZONLUK_TUR_FIYATLARI.kaplica
    );
}

function turFiyatlariniYukle(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const veri = JSON.parse(e.target.result);
            turFiyatVerisiniUygula(veri);
            alert("turfiyatlari.json başarıyla yüklendi ve güncellendi!");
        } catch (err) {
            alert("Dosya okunamadı veya JSON formatı geçersiz.");
        }
    };
    reader.readAsText(file);
    event.target.value = "";
}

function turFiyatlariniDisariAktar() {
    const paket = {
        oranlar: TAKSIT_ORANLARI,
        fiyatlar: SEZONLUK_TUR_FIYATLARI
    };
    const jsonStr = JSON.stringify(paket, null, 2);
    dosyaIndir(jsonStr, "turfiyatlari.json", "application/json");
}

function taksitOranGuncellemeGridCiz() {
    const container = document.getElementById("taksitOranGuncellemeGrid");
    if (!container) return;
    container.innerHTML = "";

    TAKSIT_ORANLARI.forEach((item, index) => {
        const div = document.createElement("div");
        div.style.background = "#ffffff";
        div.style.border = "1px solid #cbd5e1";
        div.style.borderRadius = "6px";
        div.style.padding = "8px 10px";

        div.innerHTML = `
            <span style="font-size:12px; font-weight:700; color:var(--dark); display:block; margin-bottom:4px;">${item.taksit} Taksit:</span>
            <div style="display:flex; align-items:center; gap:4px;">
                <span style="font-weight:700; color:#64748b; font-size:13px;">%</span>
                <input type="number" step="0.01" value="${item.oran}" 
                    style="margin:0; padding:6px; font-size:13px; font-weight:700;" 
                    oninput="taksitOraniDegisti(${index}, this.value)">
            </div>
        `;
        container.appendChild(div);
    });
}

function taksitOraniDegisti(index, yeniDeger) {
    const val = parseFloat(yeniDeger);
    if (!isNaN(val) && val >= 0) {
        TAKSIT_ORANLARI[index].oran = val;
        taksitHesapla();
    }
}

function taksitModuDegistir(mod) {
    aktifTaksitModu = mod;
    document.getElementById('btnTaksitModTur').classList.toggle('active', mod === 'tur');
    document.getElementById('btnTaksitModManuel').classList.toggle('active', mod === 'manuel');
    document.getElementById('taksitTurSecimBlok').style.display = (mod === 'tur') ? 'block' : 'none';
    document.getElementById('taksitManuelBlok').style.display = (mod === 'manuel') ? 'block' : 'none';
    taksitHesapla();
}

function taksitTurTipiFiltrele(tip) {
    aktifTaksitTurTipi = tip;
    document.getElementById('tabTaksitAll').classList.toggle('active', tip === 'all');
    document.getElementById('tabTaksitGunu').classList.toggle('active', tip === 'gunubirlik');
    document.getElementById('tabTaksitKona').classList.toggle('active', tip === 'konaklamali');
    taksitArayuzunuHazirla();
}

function taksitArayuzunuHazirla() {
    const bolgeSelect = document.getElementById('taksitBolgeSecim');
    if (!bolgeSelect) return;
    bolgeSelect.innerHTML = "";

    let kaynakList = TUM_BOLGELER;
    if (aktifTaksitTurTipi === 'gunubirlik') kaynakList = GUNUBIRLIK_BOLGELER;
    if (aktifTaksitTurTipi === 'konaklamali') kaynakList = KONAKLAMALI_BOLGELER;

    kaynakList.forEach(b => {
        if (SEZONLUK_TUR_FIYATLARI[b.code] && Object.keys(SEZONLUK_TUR_FIYATLARI[b.code]).length > 0) {
            const opt = document.createElement("option");
            opt.value = b.code;
            opt.text = b.name;
            bolgeSelect.appendChild(opt);
        }
    });

    if (bolgeSelect.options.length > 0) {
        taksitBolgeDegisti();
    } else {
        document.getElementById('taksitSureSecim').innerHTML = '<option value="">Fiyat Tanımlı Tur Bulunamadı</option>';
        taksitHesapla();
    }
}

function taksitBolgeDegisti() {
    const bolge = document.getElementById('taksitBolgeSecim').value;
    const sureSelect = document.getElementById('taksitSureSecim');
    sureSelect.innerHTML = "";

    const fiyatObj = SEZONLUK_TUR_FIYATLARI[bolge];
    if (fiyatObj) {
        Object.keys(fiyatObj).forEach(gece => {
            const opt = document.createElement("option");
            opt.value = gece;
            opt.text = duyuruSureEtiketiGetir(gece) + ` — (${paraFormatla(fiyatObj[gece])})`;
            sureSelect.appendChild(opt);
        });
    }
    taksitHesapla();
}

function taksitSureDegisti() {
    taksitHesapla();
}

function taksitHesapla() {
    let kisiBasiFiyat = 0;
    const kisiSayisi = parseInt(document.getElementById('taksitKisiSayisi').value) || 1;

    if (aktifTaksitModu === 'tur') {
        const bolge = document.getElementById('taksitBolgeSecim').value;
        const gece = document.getElementById('taksitSureSecim').value;
        if (SEZONLUK_TUR_FIYATLARI[bolge] && SEZONLUK_TUR_FIYATLARI[bolge][gece]) {
            kisiBasiFiyat = parseFloat(SEZONLUK_TUR_FIYATLARI[bolge][gece]);
        }
    } else {
        kisiBasiFiyat = parseFloat(document.getElementById('taksitManuelTutar').value) || 0;
    }

    const toplamBazTutar = kisiBasiFiyat * kisiSayisi;
    const bazGosterge = document.getElementById('taksitBazTutarGosterge');
    if (bazGosterge) bazGosterge.innerText = paraFormatla(toplamBazTutar);

    const tabloGovdesi = document.getElementById('taksitTabloGovdesi');
    if (!tabloGovdesi) return;
    tabloGovdesi.innerHTML = "";

    if (toplamBazTutar <= 0) {
        tabloGovdesi.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#94a3b8; padding:20px;">Lütfen geçerli bir tur seçin veya tutar girin.</td></tr>`;
        return;
    }

    TAKSIT_ORANLARI.forEach(item => {
        const vadeFarki = toplamBazTutar * (item.oran / 100);
        const toplamCekilecek = toplamBazTutar + vadeFarki;
        const aylikTaksit = toplamCekilecek / item.taksit;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${item.taksit} Taksit</strong></td>
            <td><span style="color:#64748b;">%${item.oran.toFixed(2)}</span></td>
            <td style="color:var(--warning); font-weight:700;">${paraFormatla(aylikTaksit)}</td>
            <td style="color:#ef4444;">+${paraFormatla(vadeFarki)}</td>
            <td style="color:var(--success); font-weight:800; font-size:15px;">${paraFormatla(toplamCekilecek)}</td>
        `;
        tabloGovdesi.appendChild(tr);
    });
}

function taksitMetniDerle(musteriAdi = "") {
    const kisiSayisi = document.getElementById('taksitKisiSayisi').value;
    const bazTutar = document.getElementById('taksitBazTutarGosterge').innerText;
    let turAdi = "Özel Tutar";

    if (aktifTaksitModu === 'tur') {
        const bolgeSelect = document.getElementById('taksitBolgeSecim');
        const sureSelect = document.getElementById('taksitSureSecim');
        turAdi = `${bolgeSelect.options[bolgeSelect.selectedIndex]?.text} (${sureSelect.options[sureSelect.selectedIndex]?.text.split('—')[0].trim()})`;
    }

    let hitap = musteriAdi ? `Sayın *${musteriAdi}*,\n\n` : "";

    let metin = `${hitap}🚌 *Üstünbus Turizm - Kredi Kartı Taksit Seçenekleri*\n\n` +
                `📍 *Tur:* ${turAdi}\n` +
                `👥 *Kişi Sayısı:* ${kisiSayisi} Kişi\n` +
                `💵 *Nakit / Tek Çekim Tutar:* ${bazTutar}\n\n` +
                `💳 *Taksit Dağılım Tablosu:*\n`;

    let kisiBasiFiyat = 0;
    if (aktifTaksitModu === 'tur') {
        const bolge = document.getElementById('taksitBolgeSecim').value;
        const gece = document.getElementById('taksitSureSecim').value;
        kisiBasiFiyat = SEZONLUK_TUR_FIYATLARI[bolge]?.[gece] || 0;
    } else {
        kisiBasiFiyat = parseFloat(document.getElementById('taksitManuelTutar').value) || 0;
    }
    const toplamBazTutar = kisiBasiFiyat * parseInt(kisiSayisi);

    TAKSIT_ORANLARI.forEach(item => {
        const toplamCekilecek = toplamBazTutar * (1 + (item.oran / 100));
        const aylik = toplamCekilecek / item.taksit;
        metin += `• *${item.taksit} Taksit:* Aylık ${paraFormatla(aylik)} (Toplam: ${paraFormatla(toplamCekilecek)})\n`;
    });

    metin += `\nDetaylı bilgi ve rezervasyon için bize ulaşabilirsiniz! 🚀`;
    return metin;
}

function taksitTablosuKopyala() {
    const adInput = document.getElementById("taksitMusteriAd");
    const musteriAdi = adInput ? adInput.value.trim() : "";
    const metin = taksitMetniDerle(musteriAdi);

    navigator.clipboard.writeText(metin).then(() => {
        kopyalandiGoster('btnTaksitKopyala');
    });
}

function taksitWhatsappGonder() {
    const telInput = document.getElementById("taksitMusteriTel");
    const adInput = document.getElementById("taksitMusteriAd");

    const tel = telInput ? telInput.value.trim() : "";
    const musteriAdi = adInput ? adInput.value.trim() : "";

    if (!tel) {
        alert("Lütfen müşterinin telefon numarasını girin!");
        if (telInput) telInput.focus();
        return;
    }

    const metin = taksitMetniDerle(musteriAdi);
    whatsappAc(tel, metin);
}

/* ============================================================
   KDV HESAPLAMA MOTORU
   ============================================================ */
let aktifKdvModu = 'dahil';

function kdvModDegistir(mod) {
    aktifKdvModu = mod;
    document.getElementById('btnKdvDahilMod').classList.toggle('active', mod === 'dahil');
    document.getElementById('btnKdvHaricMod').classList.toggle('active', mod === 'haric');

    const lbl = document.getElementById('lblKdvTutar');
    if (mod === 'dahil') {
        lbl.innerText = "KDV Dahil Toplam Tutar (₺):";
    } else {
        lbl.innerText = "KDV Hariç Net Tutar (₺):";
    }
    kdvHesapla();
}

function kdvOranSec(oran, btn) {
    document.getElementById('kdvSeciliOran').value = oran;
    document.querySelectorAll('.kdv-oran-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    kdvHesapla();
}

function paraFormatla(sayi) {
    return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(sayi) + " ₺";
}

function kdvHesapla() {
    const tutarInput = document.getElementById('kdvTutar').value;
    const tutar = parseFloat(tutarInput);
    const oran = parseFloat(document.getElementById('kdvSeciliOran').value);

    if (isNaN(tutar) || tutar <= 0) {
        document.getElementById('resNetTutar').innerText = "0,00 ₺";
        document.getElementById('resKdvTutari').innerText = "0,00 ₺";
        document.getElementById('resToplamTutar').innerText = "0,00 ₺";
        return;
    }

    let netTutar = 0;
    let kdvTutari = 0;
    let toplamTutar = 0;

    if (aktifKdvModu === 'dahil') {
        toplamTutar = tutar;
        netTutar = toplamTutar / (1 + (oran / 100));
        kdvTutari = toplamTutar - netTutar;
    } else {
        netTutar = tutar;
        kdvTutari = netTutar * (oran / 100);
        toplamTutar = netTutar + kdvTutari;
    }

    document.getElementById('resNetTutar').innerText = paraFormatla(netTutar);
    document.getElementById('resKdvTutari').innerText = paraFormatla(kdvTutari);
    document.getElementById('resToplamTutar').innerText = paraFormatla(toplamTutar);
}

function kdvOzetiKopyala() {
    const net = document.getElementById('resNetTutar').innerText;
    const kdv = document.getElementById('resKdvTutari').innerText;
    const toplam = document.getElementById('resToplamTutar').innerText;
    const oran = document.getElementById('kdvSeciliOran').value;

    const metin = `*Üstünbus Turizm - KDV Hesaplama Dökümü*\n` +
                  `• KDV Oranı: %${oran}\n` +
                  `• KDV Hariç Tutar: ${net}\n` +
                  `• KDV Tutarı: ${kdv}\n` +
                  `• KDV Dahil Toplam: ${toplam}`;

    navigator.clipboard.writeText(metin).then(() => {
        kopyalandiGoster('btnKdvKopyala');
    });
}

function kdvSifirla() {
    document.getElementById('kdvTutar').value = "";
    kdvHesapla();
}

/* ============================================================
   CANLI ÖNERİLİ MESAFE MOTORU & OTOBÜS SÜRE HESABI + CANLI FİYAT WİDGETİ
   ============================================================ */
let secilenKalkisVerisi = { lat: 36.9167, lon: 34.8953, isim: "Tarsus" };
let secilenVarisVerisi = null;

const OZEL_ACENTA_DURAKLARI = [
    { baslik: "Üstünbus Turizm - Şehitler Tepesi Ofis", detay: "Tarsus / Mersin", lat: 36.9248, lon: 34.8985 },
    { baslik: "Üstünbus Turizm - Kleopatra Kapısı", detay: "Tarsus / Mersin", lat: 36.9141, lon: 34.8912 },
    { baslik: "Vipol AVM", detay: "Mersin Kalkış Noktası", lat: 36.7820, lon: 34.5510 },
    { baslik: "Forum AVM", detay: "Mersin Kalkış Noktası", lat: 36.7990, lon: 34.6070 },
    { baslik: "Duygu Kafe", detay: "Adana Barajyolu Kalkış Noktası", lat: 37.0210, lon: 35.3190 }
];

function haritayiIlklendir() {
    otomatikTamamlaAyarla('rotaKalkis', 'kalkisOneriler', (secilen) => {
        secilenKalkisVerisi = secilen;
    });

    otomatikTamamlaAyarla('rotaVaris', 'varisOneriler', (secilen) => {
        secilenVarisVerisi = secilen;
        rotaHesapla();
    });
    
    canliFiyatlariGoster();
}

// ⚡ SORGUDAN ÖNCE ANLIK OPET FİYATLARINI WİDGET
async function canliFiyatlariGoster() {
    const konteyner = document.getElementById("canliFiyatlarIcerik");
    if (!konteyner) return;

    try {
        const res = await fetch("projectlibraries/prices.json", { cache: "no-store" });
        if (!res.ok) throw new Error("projectlibraries/prices.json okunamadı");
        const data = await res.json();

        let hedefBolge = null;
        if (Array.isArray(data)) {
            hedefBolge = data.find(d => d.districtName && d.districtName.toLocaleUpperCase('tr-TR').includes("TARSUS"));
            if (!hedefBolge && data.length > 0) hedefBolge = data[0];
        }

        if (hedefBolge && hedefBolge.prices && Array.isArray(hedefBolge.prices)) {
            const widgetCard = document.getElementById("canliFiyatlarWidget");
            if (widgetCard) {
                const h4 = widgetCard.querySelector("h4");
                if (h4) {
                    h4.innerHTML = `⛽ Mersin/Tarsus <img src="icons/opetlogo.png" alt="Opet Logo" style="width: 48px; height: 48px; object-fit: contain; vertical-align: middle; margin: 0 4px;"> Pompa Fiyatları`;
                }
            }

            let html = "";
            hedefBolge.prices.forEach(p => {
                let imgFile = "";
                let displayName = p.productName;
                const nameUp = p.productName.toLocaleUpperCase('tr-TR');
                
                if (nameUp.includes("BENZİN") || nameUp.includes("KURS")) {
                    imgFile = "icons/opetbenzin.png";
                    displayName = "Kurşunsuz Benzin 95 Oktan";
                } else if (nameUp.includes("ECOFORCE")) {
                    imgFile = "icons/opetecoforce.webp";
                    displayName = "Motorin EcoForce";
                } else if (nameUp.includes("ULTRAFORCE")) {
                    imgFile = "icons/opetdizelultra.webp";
                    displayName = "Motorin UltraForce";
                }

                html += `
                    <div style="background: #fff; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; flex: 1; min-width: 160px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
                        ${imgFile ? `<img src="${imgFile}" alt="${displayName}" style="width: 28px; height: 28px; object-fit: contain; margin-bottom: 6px;">` : ''}
                        <span style="font-size: 11px; color: #64748b; font-weight: 600; line-height: 1.2; margin-bottom: 4px;">${displayName}</span>
                        <strong style="color: var(--dark); font-size: 16px; display: block;">${paraFormatla(p.amount)}</strong>
                    </div>
                `;
            });
            konteyner.innerHTML = html;
        } else {
            konteyner.innerHTML = `<span style="color: #e74c3c; font-size: 13px;">Fiyat verisi bulunamadı.</span>`;
        }
    } catch (err) {
        konteyner.innerHTML = `<span style="color: #e74c3c; font-size: 13px;">projectlibraries/prices.json yüklenemedi.</span>`;
        console.warn("Canlı fiyat yükleme hatası:", err);
    }
}

function otomatikTamamlaAyarla(inputId, dropdownId, secimGeriBildirimi) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    if (!input || !dropdown) return;
    let beklemeZamani = null;

    input.addEventListener("input", function() {
        const sorgu = input.value.trim();
        clearTimeout(beklemeZamani);

        if (sorgu.length < 2) {
            dropdown.innerHTML = "";
            dropdown.style.display = "none";
            return;
        }

        beklemeZamani = setTimeout(async () => {
            dropdown.innerHTML = "";
            
            const ozelEslenenler = OZEL_ACENTA_DURAKLARI.filter(yer => 
                yer.baslik.toLocaleLowerCase('tr').includes(sorgu.toLocaleLowerCase('tr'))
            );

            ozelEslenenler.forEach(item => {
                const div = document.createElement("div");
                div.className = "autocomplete-item";
                div.style.background = "#fffbeb";
                div.innerHTML = `<strong>🏢 ${item.baslik}</strong><span style="font-size:11px; color:#92400e;">${item.detay}</span>`;
                div.onclick = function() {
                    input.value = item.baslik;
                    dropdown.innerHTML = "";
                    dropdown.style.display = "none";
                    secimGeriBildirimi({ lat: item.lat, lon: item.lon, isim: item.baslik });
                };
                dropdown.appendChild(div);
            });

            try {
                const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=tr&limit=6&q=${encodeURIComponent(sorgu)}`;
                const yanit = await fetch(url, { headers: { "Accept-Language": "tr" } });
                const sonuclar = await yanit.json();

                if (sonuclar && sonuclar.length > 0) {
                    sonuclar.forEach(item => {
                        const parcalar = item.display_name.split(",");
                        const anaBaslik = parcalar[0];
                        const detayAdres = parcalar.slice(1, 4).join(",");

                        const div = document.createElement("div");
                        div.className = "autocomplete-item";
                        div.innerHTML = `<strong>📍 ${anaBaslik}</strong><span style="font-size:11px; color:#64748b;">${detayAdres}</span>`;

                        div.onclick = function() {
                            input.value = anaBaslik + " " + detayAdres;
                            dropdown.innerHTML = "";
                            dropdown.style.display = "none";
                            secimGeriBildirimi({
                                lat: parseFloat(item.lat),
                                lon: parseFloat(item.lon),
                                isim: input.value
                            });
                        };
                        dropdown.appendChild(div);
                    });
                }
            } catch (err) {
                console.error("Öneri alınamadı:", err);
            }

            if (dropdown.children.length > 0) {
                dropdown.style.display = "block";
            } else {
                dropdown.style.display = "none";
            }
        }, 250);
    });

    document.addEventListener("click", function(e) {
        if (e.target !== input && e.target !== dropdown) {
            dropdown.style.display = "none";
        }
    });
}

async function tekilKonumBul(adres) {
    const ozel = OZEL_ACENTA_DURAKLARI.find(y => y.baslik.toLocaleLowerCase('tr').includes(adres.toLocaleLowerCase('tr')));
    if (ozel) return { lat: ozel.lat, lon: ozel.lon };

    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=tr&limit=1&q=${encodeURIComponent(adres)}`;
        const res = await fetch(url, { headers: { "Accept-Language": "tr" } });
        const data = await res.json();
        if (data && data.length > 0) {
            return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
        }
    } catch (e) {
        console.error(e);
    }
    return null;
}

// ⛽ OTOBÜS YAKIT MALİYETİ VE %5.25 İNDİRİM HESAPLAMA MOTORU
async function motorinMaliyetiniHesapla(km) {
    const kutu = document.getElementById("rotaYakitMaliyetiKutusu");
    if (!kutu) return;

    try {
        const res = await fetch("projectlibraries/prices.json", { cache: "no-store" });
        if (!res.ok) throw new Error("projectlibraries/prices.json okunamadı");
        const data = await res.json();

        let hedefBolge = null;
        if (Array.isArray(data)) {
            hedefBolge = data.find(d => d.districtName && d.districtName.toLocaleUpperCase('tr-TR').includes("TARSUS"));
            if (!hedefBolge && data.length > 0) hedefBolge = data[0];
        }

        if (hedefBolge && hedefBolge.prices && Array.isArray(hedefBolge.prices)) {
            const motorinObj = hedefBolge.prices.find(f => 
                f.productCode === "A121" || f.productCode === "A128" || 
                (f.productName && f.productName.toLocaleUpperCase('tr-TR').includes("MOTORIN"))
            );

            if (motorinObj && motorinObj.amount !== null && motorinObj.amount !== undefined) {
                const normalLitreFiyati = parseFloat(motorinObj.amount);
                const indirimOrani = 0.0525;
                const indirimliLitreFiyati = normalLitreFiyati * (1 - indirimOrani);
                const toplamLitre = (km / 100) * 30; 

                const normalMaliyet = toplamLitre * normalLitreFiyati;
                const indirimliMaliyet = toplamLitre * indirimliLitreFiyati;

                document.getElementById("normalLitreFiyati").innerText = paraFormatla(normalLitreFiyati) + " / Lt";
                document.getElementById("indirimliLitreFiyati").innerText = paraFormatla(indirimliLitreFiyati) + " / Lt";
                document.getElementById("toplamLitre").innerText = toplamLitre.toFixed(1) + " Litre";
                document.getElementById("normalToplamMaliyet").innerText = paraFormatla(normalMaliyet);
                document.getElementById("indirimliToplamMaliyet").innerText = paraFormatla(indirimliMaliyet);
                
                kutu.style.display = "block";
                return;
            }
        }
        kutu.style.display = "none";
    } catch (err) {
        console.warn("Motorin maliyeti hesaplanamadı:", err);
        kutu.style.display = "none";
    }
}

async function rotaHesapla() {
    const kalkisInp = document.getElementById("rotaKalkis");
    const varisInp = document.getElementById("rotaVaris");
    const iframe = document.getElementById("gmapsIframe");
    const btn = document.getElementById("btnRotaHesapla");
    const yukleniyorGosterge = document.getElementById("rotaYukleniyorGosterge");
    const sonucKutusu = document.getElementById("rotaSonucKutusu");

    const baslangic = kalkisInp ? kalkisInp.value.trim() : "Tarsus, Mersin";
    const bitis = varisInp ? varisInp.value.trim() : "";

    if (!bitis) {
        if (iframe) iframe.src = `https://maps.google.com/maps?q=Tarsus,+Mersin&output=embed`;
        if (sonucKutusu) sonucKutusu.style.display = "none";
        if (yukleniyorGosterge) yukleniyorGosterge.style.display = "none";
        return;
    }

    if (btn) btn.innerText = "Hesaplanıyor...";
    if (yukleniyorGosterge) yukleniyorGosterge.style.display = "block";
    if (sonucKutusu) sonucKutusu.style.display = "none";

    const embedUrl = `https://maps.google.com/maps?saddr=${encodeURIComponent(baslangic)}&daddr=${encodeURIComponent(bitis)}&output=embed`;
    if (iframe) iframe.src = embedUrl;

    try {
        const k1 = (secilenKalkisVerisi && secilenKalkisVerisi.isim.includes(baslangic)) 
            ? secilenKalkisVerisi 
            : await tekilKonumBul(baslangic);

        const k2 = (secilenVarisVerisi && secilenVarisVerisi.isim.includes(bitis)) 
            ? secilenVarisVerisi 
            : await tekilKonumBul(bitis);

        if (k1 && k2) {
            const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${k1.lon},${k1.lat};${k2.lon},${k2.lat}?overview=false`;
            const yanit = await fetch(osrmUrl);
            const rotaData = await yanit.json();

            if (rotaData.routes && rotaData.routes.length > 0) {
                const metre = rotaData.routes[0].distance;
                const saniye = rotaData.routes[0].duration;

                const km = (metre / 1000).toFixed(0);

                const otomobilSaat = Math.floor(saniye / 3600);
                const otomobilDk = Math.round((saniye % 3600) / 60);

                const otobusToplamSaat = (metre / 1000) / 80;
                const otobusSaat = Math.floor(otobusToplamSaat);
                const otobusDk = Math.round((otobusToplamSaat - otobusSaat) * 60);

                document.getElementById("sonucKm").innerText = `${km} km`;
                document.getElementById("sonucSureOtobus").innerText = `~${otobusSaat} sa ${otobusDk} dk`;
                document.getElementById("sonucSureNormal").innerText = `~${otomobilSaat} sa ${otomobilDk} dk`;

                await motorinMaliyetiniHesapla(parseFloat(km));
            }
        }
    } catch (err) {
        console.warn("KM süre hesabı alınamadı ancak harita güncellendi:", err);
    } finally {
        if (yukleniyorGosterge) yukleniyorGosterge.style.display = "none";
        if (sonucKutusu) sonucKutusu.style.display = "block";
        if (btn) btn.innerText = "🔍 Mesafeyi ve Rotayı Hesapla";
    }
}

function hizliHedefSec(hedefAdi) {
    const varisInp = document.getElementById("rotaVaris");
    if (varisInp) {
        varisInp.value = hedefAdi;
        secilenVarisVerisi = null;
        rotaHesapla();
    }
}

function googleMapsRotaAc() {
    const baslangic = document.getElementById("rotaKalkis").value.trim();
    const bitis = document.getElementById("rotaVaris").value.trim();

    if (!baslangic || !bitis) {
        alert("Lütfen önce kalkış ve varış noktalarını girin.");
        return;
    }

    const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(baslangic)}&destination=${encodeURIComponent(bitis)}&travelmode=driving`;
    window.open(gmapsUrl, "_blank");
}

/* ============================================================
   BÖLGEYE ÖZEL DUYURU KÜTÜPHANESİ
   ============================================================ */
let duyuruSablonlari = [];

const DUYURU_SURE_SECENEKLERI = [
    { gece: 0, label: "☀️ Günübirlik" },
    { gece: 1, label: "1 Gece 2 Gün" },
    { gece: 2, label: "2 Gece 3 Gün" },
    { gece: 3, label: "3 Gece 4 Gün" },
    { gece: 4, label: "4 Gece 5 Gün" },
    { gece: 5, label: "5 Gece 6 Gün" },
    { gece: 6, label: "6 Gece 7 Gün" },
    { gece: 7, label: "7 Gece 8 Gün" }
];

const BOLGE_SURE_KISITLAMALARI = {
    guney_ege: [3],                    
    kuzey_ege: [1, 2],                 
    dogu_karadeniz: [2, 3, 4],         
    kas_demre: [1],                    
    bati_karadeniz: [1, 2],            
    dogu_anadolu: [3],                 
    gap: [1],                          
    canakkale: [1, 2],                 
    tunceli_kemaliye: [1],             
    bursa: [1],                        
    istanbul: [2],                     
    kaplica: [2, 3, 4, 5, 6],             
    isparta: [1],                      
    tokat_amasya: [1]                  
};

function duyuruSureEtiketiGetir(gece) {
    const s = DUYURU_SURE_SECENEKLERI.find(x => x.gece === Number(gece));
    return s ? s.label : `${gece} Gece`;
}

function bolgeIcinIzinliGeceler(bolgeKod) {
    if (BOLGE_SURE_KISITLAMALARI[bolgeKod]) return BOLGE_SURE_KISITLAMALARI[bolgeKod];
    if (GUNUBIRLIK_BOLGELER.some(b => b.code === bolgeKod)) return [0];
    return [1, 2, 3, 4, 5, 6, 7];
}

function duyuruSecimKutulariniOlustur() {
    const bolgeSelect = document.getElementById("duyuruBolge");
    bolgeSelect.innerHTML = "";
    TUM_BOLGELER.forEach(b => {
        const opt = document.createElement("option");
        opt.value = b.code;
        opt.text = b.name;
        bolgeSelect.appendChild(opt);
    });

    duyuruSureListesiniOlustur();
}

function duyuruSureListesiniOlustur() {
    const bolge = document.getElementById("duyuruBolge").value;
    const sureSelect = document.getElementById("duyuruSure");
    const oncekiDeger = sureSelect.value;
    sureSelect.innerHTML = "";

    bolgeIcinIzinliGeceler(bolge).forEach(gece => {
        const opt = document.createElement("option");
        opt.value = gece;
        opt.text = duyuruSureEtiketiGetir(gece);
        sureSelect.appendChild(opt);
    });

    const mevcutDegerler = Array.from(sureSelect.options).map(o => o.value);
    if (mevcutDegerler.includes(oncekiDeger)) sureSelect.value = oncekiDeger;
}

function duyuruBolgeDegisti() {
    duyuruSureListesiniOlustur();
    duyuruSablonuGetir();
}

function duyuruSablonuGetir() {
    const bolge = document.getElementById("duyuruBolge").value;
    const gece = Number(document.getElementById("duyuruSure").value);
    const kayit = duyuruSablonlari.find(d => d.bolge === bolge && d.gece === gece);
    document.getElementById("ekDuyuruMetni").value = kayit ? kayit.metin : "";
}

function duyuruKutuphanesiniOtomatikYukle() {
    function uygula(veri, kaynak) {
        if (!Array.isArray(veri)) throw new Error("Geçersiz format: dizi bekleniyor");
        duyuruSablonlari = veri;
        duyuruSablonuGetir();
        console.log(`✅ Duyuru kütüphanesi otomatik yüklendi (${duyuruSablonlari.length} kayıt) — ${kaynak}`);
    }

    fetch("projectlibraries/turduyurusu.json")
        .then(res => { if (!res.ok) throw new Error("projectlibraries/turduyurusu.json bulunamadı"); return res.json(); })
        .then(veri => uygula(veri, "projectlibraries/turduyurusu.json (fetch)"))
        .catch(() => {
            fetch("turduyurusu.txt")
                .then(res => { if (!res.ok) throw new Error("turduyurusu.txt bulunamadı"); return res.text(); })
                .then(metin => uygula(JSON.parse(metin), "turduyurusu.txt (fetch)"))
                .catch(() => {
                    const script = document.createElement("script");
                    script.src = "turduyurusu.js";
                    script.onload = function() {
                        if (typeof TUR_DUYURUSU_JSON !== "undefined" && Array.isArray(TUR_DUYURUSU_JSON)) {
                            uygula(TUR_DUYURUSU_JSON, "turduyurusu.js (otomatik yedek)");
                        } else {
                            console.warn("⚠️ Otomatik duyuru dosyası bulunamadı.");
                        }
                    };
                    script.onerror = function() {
                        console.warn("⚠️ Otomatik duyuru dosyası bulunamadı.");
                    };
                    document.head.appendChild(script);
                });
        });
}

function duyuruSablonlariniYukle(event) {
    const file = event.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const veri = JSON.parse(e.target.result);
            if(!Array.isArray(veri)) throw new Error("Geçersiz format");
            duyuruSablonlari = veri;
            duyuruSablonuGetir();
            alert(`Duyuru kütüphanesi yüklendi! (${duyuruSablonlari.length} kayıt)`);
        } catch(err) {
            alert("Dosya okunamadı, geçerli bir duyuru JSON dosyası seçin.");
        }
    };
    reader.readAsText(file);
    event.target.value = "";
}

/* ============================================================
   TUR LİSTESİ VE PERSONEL YÖNETİMİ
   ============================================================ */
const KONAKLAMALI_BOLGELER = [
    { code: "dogu_karadeniz", name: "🌲 Doğu Karadeniz" },
    { code: "bati_karadeniz", name: "🌊 Batı Karadeniz" },
    { code: "kuzey_ege", name: "🫒 Kuzey Ege" },
    { code: "istanbul", name: "🌉 İstanbul" },
    { code: "gap", name: "☀️ GAP (Güneydoğu Anadolu)" },
    { code: "kaplica", name: "♨️ Kaplıca" },
    { code: "dogu_anadolu", name: "❄️ Doğu Anadolu" },
    { code: "kas_demre", name: "🏖️ Kaş - Demre (Antalya)" },
    { code: "guney_ege", name: "🌅 Güney Ege" },
    { code: "canakkale", name: "⚓ Çanakkale" },
    { code: "tunceli_kemaliye", name: "🏔️ Tunceli - Kemaliye" },
    { code: "isparta", name: "🌷 Isparta" },
    { code: "tokat_amasya", name: "🍑 Tokat - Amasya" },
    { code: "bursa", name: "🌰 Bursa" },
    { code: "diger_konaklamali", name: "🗺️ Diğer" }
];

const GUNUBIRLIK_BOLGELER = [
    { code: "kapadokya", name: "🎈 Kapadokya Turu" },
    { code: "gaziantep", name: "🥙 Gaziantep Turu" },
    { code: "ankara", name: "🏛️ Ankara Turu" },
    { code: "eskisehir", name: "🚤 Eskişehir Turu" },
    { code: "hatay", name: "🏺 Hatay Turu" },
    { code: "sanliurfa", name: "🕊️ Şanlıurfa Turu" },
    { code: "mardin_midyat", name: "🏘️ Mardin - Midyat Turu" },
    { code: "adiyaman_nemrut", name: "🗿 Adıyaman - Nemrut Turu" },
    { code: "mut_yerkopru", name: "🏞️ Mut - Yerköprü Turu" },
    { code: "konya", name: "🕌 Konya Turu" },
    { code: "erciyes", name: "⛷️ Erciyes Turu" },
    { code: "diger_gunubirlik", name: "🗺️ Diğer" }
];

const TUM_BOLGELER = [...KONAKLAMALI_BOLGELER, ...GUNUBIRLIK_BOLGELER];

const SABIT_DURAKLAR = [
    { 
        key: "mersin", 
        sehir: "Mersin", 
        duraklar: [
            { isim: "Vipol AVM", harita: "https://maps.app.goo.gl/7W79esaZCTQXnioC7" },
            { isim: "Forum AVM", harita: "https://maps.app.goo.gl/Fohj4EZxtCSEppc7A" },
            { isim: "Eski Devlet Hastanesi", harita: "https://maps.app.goo.gl/N1UToGRf5KM6MgN98" }
        ]
    },
    { 
        key: "tarsus", 
        sehir: "Tarsus", 
        duraklar: [
            { isim: "Şehitler Tepesi Ofis", harita: "https://maps.app.goo.gl/uuodXP2fXSZ1AW387" },
            { isim: "Madame Home (Eski Vatan Bilgisayar)", harita: "https://maps.app.goo.gl/66dyQkq5A3idR4kZ8" },
            { isim: "Cengiz Topel", harita: "https://maps.app.goo.gl/g16Fain2ePpUTLMw7" },
            { isim: "Kleopatra Kapısı", harita: "https://maps.app.goo.gl/TQPikmNHAU7E8pcPA" }
        ]
    },
    { 
        key: "adana", 
        sehir: "Adana", 
        duraklar: [
            { isim: "Duygu Kafe", harita: "https://maps.app.goo.gl/H6KKoUfpaY151w8h7" }
        ]
    }
];

const ONEMLI_DURAK_DUYURUSU = "Değerli misafirimiz, turumuzun kalkış saatlerinin aksamaması adına sizleri yalnızca önceden belirttiğiniz duraklardan alabilmekteyiz. Seçtiğiniz konum genel duraklarımız arasında yer alsa bile, listemizde adınız bulunmadığında araçlarımız o durakta durmayacaktır. Tur günü bir mağduriyet yaşamamanız ve operasyonel aksaklıklara yol açmamak adına seçtiğiniz durakta zamanında bulunmanızı rica ederiz. Durak değişikliği taleplerinizi, tur kalkışından en geç 1 gün öncesine kadar çağrı merkezimizi arayarak bize iletebilirsiniz. Şimdiden keyifli yolculuklar dileriz!";

function kalkisMetniOlustur(kTarihFormatli, saatler) {
    let satirlar = [kTarihFormatli];
    SABIT_DURAKLAR.forEach(blok => {
        const saat = saatler[blok.key];
        if (saat) {
            satirlar.push(`🕐 ${blok.sehir} Kalkış Saati: ${saat}`);
            blok.duraklar.forEach(durak => satirlar.push(`   • ${durak.isim}`));
        }
    });
    return satirlar.join("\n");
}

function durakKonumlariMesajiOlustur() {
    let satirlar = [];
    SABIT_DURAKLAR.forEach(blok => {
        satirlar.push(`🏙️ *${blok.sehir} Durak Noktalarımız ve Konumları:*`);
        blok.duraklar.forEach(durak => {
            satirlar.push(`📍 ${durak.isim}:\n${durak.harita}`);
        });
        satirlar.push("");
    });
    satirlar.push(`⚠️ *Önemli Duyuru:*\n${ONEMLI_DURAK_DUYURUSU}`);
    return satirlar.join("\n");
}

let anaTurListesi = [];
let aktifTipFiltresi = 'all';

window.onload = function() {

    bolgeSecenekleriniDoldur();
    otelAlanlariniOlustur();
    duyuruSecimKutulariniOlustur();
    duyuruSablonuGetir();

    turListesiniOtomatikYukle();
    duyuruKutuphanesiniOtomatikYukle();
    turfiyatlariniOtomatikYukle();
};

function bolgeListesiGetir(tip) {
    if (tip === 'konaklamali') return KONAKLAMALI_BOLGELER;
    if (tip === 'gunubirlik') return GUNUBIRLIK_BOLGELER;
    return TUM_BOLGELER;
}

function bolgeSecenekleriniDoldur() {
    bolgeSelectGuncelle('yeniBolge', document.getElementById("yeniTip").value, false);
    bolgeSelectGuncelle('filtreBolge', aktifTipFiltresi, true);
}

function bolgeSelectGuncelle(selectId, tip, ilkSecenekVarMi) {
    const select = document.getElementById(selectId);
    const oncekiDeger = select.value;
    select.innerHTML = "";

    if (ilkSecenekVarMi) {
        let optAll = document.createElement("option");
        optAll.value = "all";
        optAll.text = "-- Tüm Bölgeler / Rotalar --";
        select.appendChild(optAll);
    }

    if (tip === 'all') {
        const grupKona = document.createElement("optgroup");
        grupKona.label = "🏨 Konaklamalı Rotalar";
        KONAKLAMALI_BOLGELER.forEach(b => {
            let opt = document.createElement("option");
            opt.value = b.code;
            opt.text = b.name;
            grupKona.appendChild(opt);
        });
        select.appendChild(grupKona);

        const grupGunu = document.createElement("optgroup");
        grupGunu.label = "☀️ Günübirlik Rotalar";
        GUNUBIRLIK_BOLGELER.forEach(b => {
            let opt = document.createElement("option");
            opt.value = b.code;
            opt.text = b.name;
            grupGunu.appendChild(opt);
        });
        select.appendChild(grupGunu);
    } else {
        bolgeListesiGetir(tip).forEach(b => {
            let opt = document.createElement("option");
            opt.value = b.code;
            opt.text = b.name;
            select.appendChild(opt);
        });
    }

    const yeniSecenekler = Array.from(select.options).map(o => o.value);
    if (yeniSecenekler.includes(oncekiDeger)) {
        select.value = oncekiDeger;
    } else {
        select.selectedIndex = 0;
    }
}

function tipDegisti() {
    const tip = document.getElementById("yeniTip").value;
    document.getElementById("geceSayisiBloku").style.display = (tip === 'gunubirlik') ? 'none' : 'block';
    document.getElementById("dinamikOteller").style.display = (tip === 'gunubirlik') ? 'none' : 'block';
    bolgeSelectGuncelle('yeniBolge', tip, false);
}

function otelAlanlariniOlustur(hazirVeri = null) {
    const geceSayisi = parseInt(document.getElementById("yeniGeceSayisi").value);
    const konteyner = document.getElementById("dinamikOteller");
    konteyner.innerHTML = "<h4>🏨 Otel Listesi</h4>";
    
    for(let i = 1; i <= geceSayisi; i++) {
        let varsayilanOtel = "";
        if(hazirVeri && hazirVeri[i-1]) {
            varsayilanOtel = hazirVeri[i-1].replace(`${i}. Gece: `, "").trim();
        }
        konteyner.innerHTML += `
            <div style="margin-bottom:8px;">
                <span style="font-size:12px; font-weight:bold; color:var(--warning);">${i}. Gece Kalınacak Otel:</span>
                <input type="text" class="otel-input" data-gece="${i}" value="${varsayilanOtel}" placeholder="Örn: Ayder Haşimoğlu Otel">
            </div>
        `;
    }
}

function turGeceSayisiGetir(tur) {
    if (tur.raw && tur.raw.geceSayisi) return parseInt(tur.raw.geceSayisi, 10);
    if (tur.oteller) {
        const satirlar = tur.oteller.split("\n").filter(s => s.trim() !== "" && s.trim() !== "Günübirlik Tur (Konaklama Yok)");
        if (satirlar.length > 0) return satirlar.length;
    }
    return 1;
}

function turSureAciklamasi(tur) {
    if (tur.tip === 'gunubirlik') return "Günübirlik (1 Gün)";
    const gece = turGeceSayisiGetir(tur);
    const gun = gece + 1;
    return `${gece} Gece ${gun} Gün`;
}

function tarihFormatlaMetin(tarihStr) {
    if(!tarihStr) return "";
    const secilenTarih = new Date(tarihStr);
    return secilenTarih.toLocaleDateString('tr-TR', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

const TURKCE_AYLAR = {
    "ocak": 1, "şubat": 2, "subat": 2, "mart": 3, "nisan": 4,
    "mayıs": 5, "mayis": 5, "haziran": 6, "temmuz": 7,
    "ağustos": 8, "agustos": 8, "eylül": 9, "eylul": 9,
    "ekim": 10, "kasım": 11, "kasim": 11, "aralık": 12, "aralik": 12
};

function turkceTarihiISOyeCevir(metin) {
    if (!metin) return "";
    const eslesme = metin.match(/(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(\d{4})/);
    if (!eslesme) return "";
    const gun = eslesme[1].padStart(2, "0");
    const ayAdi = eslesme[2].toLocaleLowerCase("tr-TR");
    const ay = TURKCE_AYLAR[ayAdi];
    if (!ay) return "";
    return `${eslesme[3]}-${String(ay).padStart(2, "0")}-${gun}`;
}

function turdanRawCikar(tur) {
    const araParcalar = (tur.turAraligi || "").split(" - ");
    const tBaslangic = turkceTarihiISOyeCevir(araParcalar[0] || "");
    const tBitis = turkceTarihiISOyeCevir(araParcalar[1] || "");

    const kalkisMetin = tur.kalkisDetay || "";
    const kTarih = turkceTarihiISOyeCevir((kalkisMetin.split("\n")[0] || ""));
    let mersinSaat = "", tarsusSaat = "", adanaSaat = "";
    
    SABIT_DURAKLAR.forEach(blok => {
        const eslesme = kalkisMetin.match(new RegExp(blok.sehir + "\\s*Kalkış Saati:\\s*(\\d{1,2}:\\d{2})"));
        if (eslesme) {
            if (blok.key === "mersin") mersinSaat = eslesme[1];
            if (blok.key === "tarsus") tarsusSaat = eslesme[1];
            if (blok.key === "adana") adanaSaat = eslesme[1];
        }
    });

    const donusMetin = tur.donusDetay || "";
    const dSaatEslesme = donusMetin.match(/Saat:\s*(\d{1,2}:\\d{2})/);
    const dSaat = dSaatEslesme ? dSaatEslesme[1] : "";
    
    const dNoktaEslesme = donusMetin.match(/Varış Yeri:\s*(.+)$/);
    let dNokta = dNoktaEslesme ? dNoktaEslesme[1].trim() : "";
    if (dNokta === "Belirtilmedi") dNokta = "";

    let geceSayisi = "1";
    if (tur.tip === 'konaklamali' && tur.oteller) {
        const satirlar = tur.oteller.split("\n").filter(s => s.trim() !== "");
        if (satirlar.length > 0) geceSayisi = String(satirlar.length);
    }

    return { 
        tBaslangic, tBitis, kTarih, mersinSaat, tarsusSaat, adanaSaat, dSaat, dNokta, geceSayisi 
    };
}

function turEkle() {
    const duzenlenenId = document.getElementById("duzenlenenTurId").value;
    const tip = document.getElementById("yeniTip").value;
    const bolge = document.getElementById("yeniBolge").value;
    const ad = document.getElementById("yeniAd").value.trim();
    
    const tBaslangic = document.getElementById("turBaslangicTarih").value;
    const tBitis = document.getElementById("turBitisTarih").value;
    
    const kTarih = document.getElementById("kalkisTarih").value;
    const mersinSaat = document.getElementById("mersinSaat").value;
    const tarsusSaat = document.getElementById("tarsusSaat").value;
    const adanaSaat = document.getElementById("adanaSaat").value;
    
    const dSaat = document.getElementById("donusSaat").value;
    const dNokta = document.getElementById("donusNokta").value.trim();
    
    const program = document.getElementById("yeniProgram").value.trim();

    if(!ad || !tBaslangic || !tBitis || !kTarih || (!mersinSaat && !tarsusSaat && !adanaSaat) || !program) { 
        alert("Lütfen zorunlu alanları eksiksiz doldurun! (Kalkış için en az bir şehrin saatini girmelisiniz)"); 
        return; 
    }

    let otellerDizisi = [];
    if(tip === 'konaklamali') {
        const otelInputs = document.querySelectorAll(".otel-input");
        otelInputs.forEach(input => {
            const geceNo = input.getAttribute("data-gece");
            const otelAdi = input.value.trim() || "Belirtilmedi";
            otellerDizisi.push(`${geceNo}. Gece: ${otelAdi}`);
        });
    } else {
        otellerDizisi.push("Günübirlik Tur (Konaklama Yok)");
    }

    const turAralikFormatli = `${tarihFormatlaMetin(tBaslangic)} - ${tarihFormatlaMetin(tBitis)}`;

    const turData = {
        id: duzenlenenId ? duzenlenenId : Date.now().toString(),
        tip,
        bolge,
        ad,
        siralamaTarih: tBaslangic,
        turAraligi: turAralikFormatli,
        kalkisDetay: kalkisMetniOlustur(tarihFormatlaMetin(kTarih), { mersin: mersinSaat, tarsus: tarsusSaat, adana: adanaSaat }),
        donusDetay: `⏰ Saat: ${dSaat || 'Belirtilmedi'} | 📍 Varış Yeri: ${dNokta || 'Belirtilmedi'}`,
        oteller: otellerDizisi.join("\n"),
        program,
        raw: { tBaslangic, tBitis, kTarih, mersinSaat, tarsusSaat, adanaSaat, dSaat, dNokta, geceSayisi: document.getElementById("yeniGeceSayisi").value }
    };

    if(duzenlenenId) {
        const index = anaTurListesi.findIndex(t => t.id === duzenlenenId);
        if(index !== -1) anaTurListesi[index] = turData;
        
        document.getElementById("duzenlenenTurId").value = "";
        document.getElementById("anaEklemeBtn").innerText = "➕ Formatlı Turu Havuza Ekle";
        document.getElementById("anaEklemeBtn").className = "btn-orange";
        alert("Tur başarıyla güncellendi!");
    } else {
        anaTurListesi.push(turData);
        alert("Yeni tur başarıyla eklendi!");
    }

    anaTurListesi.sort((a, b) => new Date(a.siralamaTarih) - new Date(b.siralamaTarih));
    listeleriYenile();
    formuTemizle();
}

function turDuzenle(id) {
    const tur = anaTurListesi.find(t => t.id === id);
    if(!tur) return;

    document.getElementById("duzenlenenTurId").value = tur.id;
    document.getElementById("yeniTip").value = tur.tip;
    tipDegisti(); 

    document.getElementById("yeniAd").value = tur.ad;
    document.getElementById("yeniProgram").value = tur.program;

    const varsayilanBolge = tur.tip === 'gunubirlik' ? 'diger_gunubirlik' : 'diger_konaklamali';
    document.getElementById("yeniBolge").value = tur.bolge || varsayilanBolge;

    const raw = (tur.raw && tur.raw.tBaslangic) ? tur.raw : turdanRawCikar(tur);

    document.getElementById("turBaslangicTarih").value = raw.tBaslangic || "";
    document.getElementById("turBitisTarih").value = raw.tBitis || "";
    document.getElementById("kalkisTarih").value = raw.kTarih || "";
    document.getElementById("mersinSaat").value = raw.mersinSaat || "";
    document.getElementById("tarsusSaat").value = raw.tarsusSaat || "";
    document.getElementById("adanaSaat").value = raw.adanaSaat || "";
    document.getElementById("donusSaat").value = raw.dSaat || "";
    document.getElementById("donusNokta").value = raw.dNokta || "";

    if(tur.tip === 'konaklamali') {
        document.getElementById("yeniGeceSayisi").value = raw.geceSayisi || "1";
        const otellerListesi = (tur.oteller || "").split("\n").filter(s => s.trim() !== "");
        otelAlanlariniOlustur(otellerListesi);
    }

    document.getElementById("anaEklemeBtn").innerText = "💾 Değişiklikleri Kaydet ve Listeyi Yenile";
    document.getElementById("anaEklemeBtn").className = "btn-green";
    document.getElementById("yeniAd").focus();
}

function turSil(id) {
    if(confirm("Bu turu listeden silmek istediğinize emin misiniz?")) {
        anaTurListesi = anaTurListesi.filter(t => t.id !== id);
        listeleriYenile();
        document.getElementById("detayPaneli").style.display = "none";
    }
}

function turListesiniUygula(veri, kaynak = "tur_listesi.json") {
    if (!Array.isArray(veri)) {
        throw new Error("Geçersiz format: tur listesi bir JSON dizisi olmalı.");
    }

    anaTurListesi = veri;
    anaTurListesi.sort((a, b) => new Date(a.siralamaTarih) - new Date(b.siralamaTarih));
    listeleriYenile();

    const dosyaAlani = document.getElementById("dosyaOku");
    if (dosyaAlani) dosyaAlani.title = `Aktif veri: ${kaynak}`;

    console.log(`✅ Tur listesi yüklendi (${anaTurListesi.length} tur) — ${kaynak}`);
}

function turListesiniOtomatikYukle() {
    fetch("projectlibraries/tur_listesi.json", { cache: "no-store" })
        .then(res => {
            if (!res.ok) throw new Error(`projectlibraries/tur_listesi.json okunamadı (${res.status})`);
            return res.json();
        })
        .then(veri => {
            turListesiniUygula(veri, "projectlibraries/tur_listesi.json (fetch)");
        })
        .catch(err => {
            console.warn("⚠️ projectlibraries/tur_listesi.json fetch ile okunamadı. tur_listesi.js deneniyor.", err);
            turListesiniScriptTagIleYukle();
        });
}

function turListesiniScriptTagIleYukle() {
    const script = document.createElement("script");
    script.src = "tur_listesi.js";
    script.onload = function() {
        if (typeof TUR_LISTESI_JSON !== "undefined" && Array.isArray(TUR_LISTESI_JSON)) {
            turListesiniUygula(TUR_LISTESI_JSON, "tur_listesi.js (otomatik yedek)");
        } else {
            otomatikTurYuklemeBasarisiz();
        }
    };
    script.onerror = otomatikTurYuklemeBasarisiz;
    document.head.appendChild(script);
}

function otomatikTurYuklemeBasarisiz() {
    console.warn("⚠️ Otomatik tur listesi yüklenemedi — manuel JSON seçebilirsiniz.");
    const secici = document.getElementById("dosyaOku");
    if (secici) {
        secici.title = "Otomatik tur listesi yüklenemedi — manuel JSON seçebilirsiniz.";
        secici.style.outline = "2px solid #e67e22";
    }
}

function veritabaniniYukle(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const veri = JSON.parse(e.target.result);
            turListesiniUygula(veri, file.name);
            alert(`Üstünbus Turizm tur listesi başarıyla yüklendi! (${anaTurListesi.length} tur)`);
        } catch (err) {
            alert("Dosya okunamadı veya JSON formatı hatalı! Lütfen geçerli bir tur_listesi.json dosyası seçin.");
            console.error(err);
        }
    };
    reader.onerror = function() {
        alert("Dosya okunurken bir hata oluştu. Lütfen tekrar deneyin.");
    };
    reader.readAsText(file);

    event.target.value = "";
}

function dosyaIndir(icerik, dosyaAdi, mimeTuru) {
    const dataStr = `data:${mimeTuru};charset=utf-8,` + encodeURIComponent(icerik);
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", dosyaAdi);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
}

function veriyiDisariAktar() {
    if(anaTurListesi.length === 0) { 
        alert("Listede indirilecek tur yok!"); 
        return; 
    }
    const json = JSON.stringify(anaTurListesi, null, 2);
    dosyaIndir(json, "tur_listesi.json", "text/json");
    dosyaIndir(
        `// Bu dosya panel tarafından otomatik üretilmiştir. Elle düzenlemeyin.\nconst TUR_LISTESI_JSON = ${json};\n`,
        "tur_listesi.js",
        "text/javascript"
    );
}

function filtreleTip(tip) {
    aktifTipFiltresi = tip;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    if(tip === 'all') document.getElementById('tabAll').classList.add('active');
    if(tip === 'gunubirlik') document.getElementById('tabGunu').classList.add('active');
    if(tip === 'konaklamali') document.getElementById('tabKona').classList.add('active');
    
    bolgeSelectGuncelle('filtreBolge', tip, true); 
    listeleriYenile();
    document.getElementById("detayPaneli").style.display = "none";
}

function filtreleriTemizle() {
    document.getElementById("filtreBaslangic").value = "";
    document.getElementById("filtreBitis").value = "";
    filtreleTip('all');
}

function listeleriYenile() {
    const select = document.getElementById("turSecimi");
    select.innerHTML = '<option value="">-- Tur Seçiniz --</option>';
    
    const secilenFiltreBolge = document.getElementById("filtreBolge").value;
    const fBaslangic = document.getElementById("filtreBaslangic").value;
    const fBitis = document.getElementById("filtreBitis").value;

    const filtreliList = anaTurListesi.filter(tur => {
        if (aktifTipFiltresi !== 'all' && tur.tip !== aktifTipFiltresi) return false;
        if (secilenFiltreBolge !== 'all' && tur.bolge !== secilenFiltreBolge) return false;
        if (fBaslangic && new Date(tur.siralamaTarih) < new Date(fBaslangic)) return false;
        if (fBitis && new Date(tur.siralamaTarih) > new Date(fBitis)) return false;
        return true;
    });
    
    filtreliList.forEach(tur => {
        const fTarih = new Date(tur.siralamaTarih).toLocaleDateString('tr-TR');
        const ikon = tur.tip === 'gunubirlik' ? '☀️' : '🏨';
        const sure = turSureAciklamasi(tur);
        let opt = document.createElement("option");
        opt.value = tur.id;
        opt.text = `${ikon} [${fTarih}] - ${tur.ad} (${sure})`;
        select.appendChild(opt);
    });

    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);

    const guncelTurlar = [];
    const gecmisTurlar = [];
    anaTurListesi.forEach(tur => {
        const turTarihi = new Date(tur.siralamaTarih);
        if (turTarihi >= bugun) guncelTurlar.push(tur); else gecmisTurlar.push(tur);
    });

    adminHavuzListesiCiz(guncelTurlar, "adminTurListesi", "Bu tarihten itibaren havuzda görüntülenecek tur bulunmuyor.");
    adminHavuzListesiCiz(gecmisTurlar, "adminTurListesiGecmis", "Geçmiş havuzda tur bulunmuyor.");

    const gecmisBaslikMetin = document.querySelector("#gecmisHavuzBlok .gecmis-havuz-baslik span:first-child");
    if (gecmisBaslikMetin) gecmisBaslikMetin.textContent = `🗄️ Geçmiş Havuzdaki Turlar (${gecmisTurlar.length})`;
}

function adminHavuzListesiCiz(liste, konteynerId, bosMesaji) {
    const konteyner = document.getElementById(konteynerId);
    if (!konteyner) return;
    konteyner.innerHTML = "";

    if (liste.length === 0) {
        konteyner.innerHTML = `<div class="admin-pool-empty">${bosMesaji}</div>`;
        return;
    }

    liste.forEach(tur => {
        const fTarih = new Date(tur.siralamaTarih).toLocaleDateString('tr-TR');
        const badgeClass = tur.tip === 'gunubirlik' ? 'badge-gunubirlik' : 'badge-konaklama';
        const badgeText = tur.tip === 'gunubirlik' ? 'Günübirlik' : 'Konaklamalı';
        const bObjesi = TUM_BOLGELER.find(b => b.code === tur.bolge) || { name: "Diğer" };

        let div = document.createElement("div");
        div.className = "admin-item";
        div.innerHTML = `<div><strong>${tur.ad}</strong><span class="badge ${badgeClass}">${badgeText}</span><span class="badge badge-bolge">${bObjesi.name}</span><br><small>Başlangıç: ${fTarih}</small></div>
                         <div class="admin-actions">
                            <button onclick="turDuzenle('${tur.id}')" class="btn-blue btn-small">Düzenle</button>
                            <button onclick="turSil('${tur.id}')" class="btn-red btn-small">Sil</button>
                         </div>`;
        konteyner.appendChild(div);
    });
}

function gecmisHavuzuAcKapat() {
    const blok = document.getElementById("gecmisHavuzBlok");
    blok.classList.toggle("acik");
}

function turDetayiniGetir() {
    const id = document.getElementById("turSecimi").value;
    if(!id) { document.getElementById("detayPaneli").style.display = "none"; return; }
    
    const tur = anaTurListesi.find(t => t.id === id);
    
    document.getElementById("pTurAraligi").innerText = tur.turAraligi;
    document.getElementById("pSureAciklama").innerText = `⏱️ ${turSureAciklamasi(tur)}`;
    document.getElementById("pKalkisZamani").innerText = tur.kalkisDetay;
    document.getElementById("pDonusZamani").innerText = tur.donusDetay;
    document.getElementById("pProgram").innerText = tur.program;
    document.getElementById("pOtelDetay").innerText = tur.oteller;
    
    document.getElementById("pOtelBloku").style.display = (tur.tip === 'gunubirlik') ? 'none' : 'block';
    document.getElementById("detayPaneli").style.display = "block";
}

function turKalkisOzet(tur) {
    const kalkisMetin = tur.kalkisDetay || "";
    const tarihSatiri = kalkisMetin.split("\n")[0] || "";
    const saatler = [];
    SABIT_DURAKLAR.forEach(blok => {
        const eslesme = kalkisMetin.match(new RegExp(blok.sehir + "\\s*Kalkış Saati:\\s*(\\d{1,2}:\\d{2})"));
        if (eslesme) saatler.push(`${blok.sehir}: ${eslesme[1]}`);
    });
    return saatler.length > 0 ? `${tarihSatiri} — ${saatler.join(", ")}` : tarihSatiri;
}

function musteriBilgisiKontrolEt() {
    const tel = document.getElementById("mTel").value.trim();
    if(!tel) { alert("Lütfen müşteri telefon numarasını girin!"); return null; }
    const ad = document.getElementById("mAd").value.trim() || "Değerli Yolcumuz";
    return { ad, tel };
}

function whatsappAc(tel, msg) {
    const dummy = document.createElement("textarea");
    document.body.appendChild(dummy);
    dummy.value = msg;
    dummy.select();
    document.execCommand("copy");
    document.body.removeChild(dummy);
    window.open(`https://wa.me/90${tel}?text=${encodeURIComponent(msg)}`, "_blank");
}

function seciliTuruGetir() {
    const id = document.getElementById("turSecimi").value;
    if(!id) { alert("Lütfen önce bir tur seçin!"); return null; }
    return anaTurListesi.find(t => t.id === id);
}

function whatsappMesajOlustur(tur, ad) {
    let msg = `🚌 *${tur.ad}*\n\n` +
              `📅 *Kalkış Tarihi ve Zamanı:*\n${turKalkisOzet(tur)}\n\n` +
              `🗓️ *Tur Tarihi:*\n${tur.turAraligi}\n⏱️ ${turSureAciklamasi(tur)}\n\n` +
              `🛫 *Araç Kalkış Noktası, Zamanı ve Yeri:*\n${tur.kalkisDetay}\n\n`;

    if(tur.tip !== 'gunubirlik') msg += `🏨 *Otel Listesi:*\n${tur.oteller}\n\n`;

    msg += `🗺️ *Tur Programı:*\n${tur.program}\n\n` +
           `🛬 *Dönüş Saati:*\n${tur.donusDetay}\n\n`;

    if(tur.ekDuyuru) msg += `📢 *Ek Duyuru:*\n${tur.ekDuyuru}\n\n`;

    msg += `Sayın ${ad}, keyifli yolculuklar dileriz! 🚀`;
    return msg;
}

function whatsappGonder() {
    const tur = seciliTuruGetir();
    if(!tur) return;
    const musteri = musteriBilgisiKontrolEt();
    if(!musteri) return;

    const msg = whatsappMesajOlustur(tur, musteri.ad);
    whatsappAc(musteri.tel, msg);
}

function kopyalandiGoster(btnId = "btnKopyala") {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    if (btn.dataset.zamanlayici) clearTimeout(Number(btn.dataset.zamanlayici));

    const eskiMetin = btn.dataset.orijinalMetin || btn.innerText;
    btn.dataset.orijinalMetin = eskiMetin;
    btn.innerText = "Kopyalandı ✅";
    btn.style.backgroundColor = "var(--success)";

    const zamanlayici = setTimeout(() => {
        btn.innerText = eskiMetin;
        btn.style.backgroundColor = "";
        delete btn.dataset.zamanlayici;
    }, 2000);
    btn.dataset.zamanlayici = zamanlayici;
}

function mesajKopyala() {
    const tur = seciliTuruGetir();
    if(!tur) return;

    const ad = document.getElementById("mAd").value.trim() || "Değerli Yolcumuz";
    const msg = whatsappMesajOlustur(tur, ad);

    navigator.clipboard.writeText(msg).then(() => {
        kopyalandiGoster("btnKopyala");
    }).catch(() => {
        const dummy = document.createElement("textarea");
        document.body.appendChild(dummy);
        dummy.value = msg;
        dummy.select();
        document.execCommand("copy");
        document.body.removeChild(dummy);
        kopyalandiGoster("btnKopyala");
    });
}

function duyuruKopyala() {
    const msg = document.getElementById("ekDuyuruMetni").value;
    if(!msg.trim()) { 
        alert("Kopyalanacak bir duyuru metni yok. Lütfen önce bir Bölge / Süre seçin."); 
        return; 
    }

    navigator.clipboard.writeText(msg).then(() => {
        kopyalandiGoster("btnDuyuruKopyala");
    }).catch(() => {
        const dummy = document.createElement("textarea");
        document.body.appendChild(dummy);
        dummy.value = msg;
        dummy.select();
        document.execCommand("copy");
        document.body.removeChild(dummy);
        kopyalandiGoster("btnDuyuruKopyala");
    });
}


function durakMesajiGetir(tekDurak = false) {
    const ad = document.getElementById("hmAd").value.trim()
        || "Değerli Yolcumuz";

    if (!tekDurak) {
        return `Merhaba ${ad},\n\n${durakKonumlariMesajiOlustur()}`;
    }

    const sehir = document.getElementById("hmDurakSehir").value;
    const blok = SABIT_DURAKLAR.find(b => b.key === sehir);

    const durak = blok?.duraklar.find(
        d => d.isim === document.getElementById("hmTekDurak").value
    );

    if (!durak) return "";

    return `Merhaba ${ad},\n\n🏙️ *${blok.sehir} Durak Noktamız ve Konumu:*\n\n📍 *${durak.isim}:*\n${durak.harita}\n\n⚠️ *Önemli Duyuru:*\n\n${ONEMLI_DURAK_DUYURUSU}`;
}

function durakSecenekleriniGuncelle() {
    const sehir = document.getElementById("hmDurakSehir");
    const select = document.getElementById("hmTekDurak");

    if (!sehir || !select) return;

    select.replaceChildren();

    const blok = SABIT_DURAKLAR.find(
        b => b.key === sehir.value
    );

    (blok?.duraklar || []).forEach(d => {
        const opt = document.createElement("option");
        opt.value = d.isim;
        opt.textContent = d.isim;
        select.appendChild(opt);
    });

    durakOnizlemeGuncelle();
}

function durakOnizlemeGuncelle() {
    const alan = document.getElementById("hmDurakOnizleme");

    if (alan) {
        alan.value = durakMesajiGetir(true);
    }
}


/* ============================================================
   HIZLI MESAJ BARI - DURAK KONUMU GONDERME
   ============================================================ */

function durakSecenekleriniGuncelle() {
    const sehir = document.getElementById("hmDurakSehir");
    const durak = document.getElementById("hmTekDurak");

    if (!sehir || !durak) return;

    durak.innerHTML = "";

    const grup = SABIT_DURAKLAR.find(
        item => item.key === sehir.value
    );

    if (!grup) return;

    grup.duraklar.forEach(item => {
        const option = document.createElement("option");
        option.value = item.isim;
        option.textContent = item.isim;
        durak.appendChild(option);
    });
}

function durakMesajiGetir(tekDurak = false) {
    const ad = document.getElementById("hmAd")?.value.trim()
        || "Değerli Yolcumuz";

    let mesaj = `Merhaba ${ad},\n\n`;

    if (tekDurak) {
        const sehir = document.getElementById("hmDurakSehir").value;
        const secim = document.getElementById("hmTekDurak").value;

        const grup = SABIT_DURAKLAR.find(
            item => item.key === sehir
        );

        const durak = grup?.duraklar.find(
            item => item.isim === secim
        );

        if (!durak) {
            alert("Lütfen bir durak seçiniz.");
            return "";
        }

        mesaj += `📍 *${grup.sehir} Durak Noktamız ve Konumu:*\n\n`;
        mesaj += `📌 *${durak.isim}:*\n`;
        mesaj += `${durak.harita}\n\n`;

    } else {

        SABIT_DURAKLAR.forEach(grup => {
            mesaj += `📍 *${grup.sehir} Durak Noktalarımız ve Konumları:*\n\n`;

            grup.duraklar.forEach(durak => {
                mesaj += `📌 ${durak.isim}:\n`;
                mesaj += `${durak.harita}\n\n`;
            });
        });

    }

    mesaj += `⚠️ *Önemli Duyuru:*\n\n`;
    mesaj += ONEMLI_DURAK_DUYURUSU;

    return mesaj;
}

function duraklariGonder(tekDurak = false) {
    let telefon = document.getElementById("hmTel")
        .value.replace(/\D/g, "");

    if (telefon.length === 11 && telefon.startsWith("0")) {
        telefon = telefon.substring(1);
    }

    if (telefon.length === 12 && telefon.startsWith("90")) {
        telefon = telefon.substring(2);
    }

    if (!/^5\d{9}$/.test(telefon)) {
        alert("Lütfen geçerli bir telefon numarası giriniz.");
        return;
    }

    const mesaj = durakMesajiGetir(tekDurak);

    if (!mesaj) return;

    const url = `https://wa.me/90${telefon}?text=${encodeURIComponent(mesaj)}`;

    window.open(url, "_blank");
}

async function durakMesajiKopyala(tekDurak = false) {
    const mesaj = durakMesajiGetir(tekDurak);

    if (!mesaj) return;

    try {
        await navigator.clipboard.writeText(mesaj);

        kopyalandiGoster(
            tekDurak
                ? "btnTekDurakKopyala"
                : "btnTumDurakKopyala"
        );

    } catch (hata) {
        alert("Mesaj kopyalanamadı.");
        console.error(hata);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    durakSecenekleriniGuncelle();
});


async function durakMesajiKopyala(tekDurak = false) {
    const msg = durakMesajiGetir(tekDurak);

    if (!msg) {
        alert("Lütfen bir durak seçin!");
        return;
    }

    try {
        await navigator.clipboard.writeText(msg);
    } catch {
        const dummy = document.createElement("textarea");

        dummy.value = msg;
        dummy.style.position = "fixed";
        dummy.style.opacity = "0";

        document.body.appendChild(dummy);

        try {
            dummy.select();

            if (!document.execCommand("copy")) {
                throw new Error("Kopyalanamadı");
            }
        } catch {
            alert("Mesaj kopyalanamadı. Lütfen tekrar deneyin.");
            return;
        } finally {
            dummy.remove();
        }
    }

    kopyalandiGoster(
        tekDurak
            ? "btnTekDurakKopyala"
            : "btnTumDurakKopyala"
    );
}


function formuTemizle() {
    document.getElementById("duzenlenenTurId").value = "";
    document.getElementById("yeniAd").value = "";
    document.getElementById("turBaslangicTarih").value = "";
    document.getElementById("turBitisTarih").value = "";
    document.getElementById("kalkisTarih").value = "";
    document.getElementById("mersinSaat").value = "";
    document.getElementById("tarsusSaat").value = "";
    document.getElementById("adanaSaat").value = "";
    document.getElementById("donusSaat").value = "";
    document.getElementById("donusNokta").value = "";
    document.getElementById("yeniProgram").value = "";
    document.getElementById("yeniGeceSayisi").value = "1";
    
    bolgeSelectGuncelle('yeniBolge', document.getElementById("yeniTip").value, false);
    
    document.getElementById("anaEklemeBtn").innerText = "➕ Formatlı Turu Havuza Ekle";
    document.getElementById("anaEklemeBtn").className = "btn-orange";
    
    otelAlanlariniOlustur();
}

// --- U-ETDS ENTEGRASYONU VE ŞOFÖR HAVUZU ---
const UETDS_API_URL = "";

const UETDS_SOFORLER = [
    { id: "ahmet_beyduz", ad: "Ahmet Beydüz" },
    { id: "turgay_kosar", ad: "Turgay Koşar" },
    { id: "mehmet_goze", ad: "Mehmet Göze" },
    { id: "veis_eren", ad: "Veis Eren" },
    { id: "emin_ustun", ad: "Emin Üstün" },
    { id: "selcuk_ustun", ad: "Selçuk Üstün" },
    { id: "ali_hasan_otsekin", ad: "Ali Hasan Otsekin" },
    { id: "cengiz_erbektas", ad: "Cengiz Erbektaş" }
];

const UETDS_ARACLAR = {
    "33EU101": { sofor1: "mehmet_goze", sofor2: "veis_eren" },
    "33AZA008": { sofor1: "ali_hasan_otsekin", sofor2: "cengiz_erbektas" },
    "33EU288": { sofor1: "ahmet_beyduz", sofor2: "turgay_kosar" },
};

let uetdsYuklenenYolcular = [];

function uetdsInit() {
    const aracSelect = document.getElementById("uetdsAracSecim");
    if (aracSelect && aracSelect.dataset.hazir !== "true") {
        const manuelSecenek = aracSelect.querySelector('option[value="diger"]');
        Object.keys(UETDS_ARACLAR).forEach(plaka => {
            const etiket = plaka.replace(/^(\d{2})([A-Z]+)(\d+)$/, "$1 $2 $3");
            aracSelect.add(new Option(etiket, plaka), manuelSecenek);
        });
        aracSelect.dataset.hazir = "true";
    }

    ["uetdsSofor1Secim", "uetdsSofor2Secim"].forEach(id => {
        const select = document.getElementById(id);
        if (!select || select.dataset.hazir === "true") return;

        const placeholder = new Option("-- Şoför Seçin --", "");
        select.add(placeholder);
        UETDS_SOFORLER.forEach(sofor => select.add(new Option(sofor.ad, sofor.id)));
        select.add(new Option("✍️ Manuel T.C. Girişi", "manuel"));
        select.dataset.hazir = "true";
    });
}

function uetdsAracDegisti(plaka) {
    const manuelPlaka = document.getElementById("uetdsManuelPlaka");
    const manuelMi = plaka === "diger";
    manuelPlaka.style.display = manuelMi ? "block" : "none";
    if (manuelMi) {
        document.getElementById("uetdsSofor1Secim").value = "";
        document.getElementById("uetdsSofor2Secim").value = "";
        uetdsSoforDegisti(1, "");
        uetdsSoforDegisti(2, "");
        manuelPlaka.focus();
        return;
    }
    manuelPlaka.value = "";

    const soforler = UETDS_ARACLAR[plaka];
    if (!soforler) return;
    document.getElementById("uetdsSofor1Secim").value = soforler.sofor1;
    document.getElementById("uetdsSofor2Secim").value = soforler.sofor2;
    uetdsSoforDegisti(1, soforler.sofor1);
    uetdsSoforDegisti(2, soforler.sofor2);
}

function uetdsSoforDegisti(no, val) {
    const manuelInput = document.getElementById(no === 1 ? "uetdsSofor1ManuelTc" : "uetdsSofor2ManuelTc");
    const manuelMi = val === "manuel";
    manuelInput.style.display = manuelMi ? "block" : "none";
    if (manuelMi) {
        manuelInput.focus();
    } else {
        manuelInput.value = "";
    }
}

document.addEventListener("DOMContentLoaded", uetdsInit);

function uetdsBaslikNormallestir(deger) {
    return String(deger || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("tr-TR")
        .replace(/ı/g, "i")
        .replace(/[^a-z0-9]/g, "");
}

function uetdsHucreDegeri(satir, basliklar) {
    const anahtarlar = Object.keys(satir);
    for (const baslik of basliklar) {
        const aranan = uetdsBaslikNormallestir(baslik);
        const anahtar = anahtarlar.find(k => uetdsBaslikNormallestir(k) === aranan);
        if (anahtar && satir[anahtar] !== undefined && satir[anahtar] !== null) {
            return String(satir[anahtar]).trim();
        }
    }
    return "";
}

function uetdsCinsiyetNormallestir(deger) {
    const cinsiyet = uetdsBaslikNormallestir(deger);
    if (["k", "kadin", "f", "female"].includes(cinsiyet)) return "K";
    if (["e", "erkek", "m", "male"].includes(cinsiyet)) return "E";
    return "";
}

function uetdsExcelOku(event) {
    const file = event.target.files[0];
    if (!file) return;

    const alan = document.getElementById("uetdsYolcuAlan");
    const sonuc = document.getElementById("uetdsBildirimSonuc");
    uetdsYuklenenYolcular = [];
    alan.style.display = "none";
    sonuc.style.display = "none";
    document.getElementById("uetdsYolcuGovde").replaceChildren();
    document.getElementById("btnUetdsGonder").disabled = true;

    if (typeof XLSX === "undefined") {
        uetdsSonucGoster("Excel okuma kütüphanesi yüklenemedi. İnternet bağlantısını kontrol edip sayfayı yenileyin.", false);
        return;
    }

    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const workbook = XLSX.read(evt.target.result, { type: "array" });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
            if (rows.length === 0) throw new Error("Excel sayfasında okunabilir yolcu satırı bulunamadı.");

            uetdsYuklenenYolcular = rows.map((row, index) => {
                const tc = uetdsHucreDegeri(row, ["T.C. / Pasaport No", "TC Kimlik", "T.C.", "TC", "Pasaport No", "Pasaport"]);
                const adSoyad = uetdsHucreDegeri(row, ["Ad Soyad", "Yolcu Adı Soyadı", "Yolcu Adı", "Adı Soyadı"]) ||
                    [uetdsHucreDegeri(row, ["Ad", "İsim"]), uetdsHucreDegeri(row, ["Soyad", "Soyadı"])].filter(Boolean).join(" ");
                const cinsiyet = uetdsCinsiyetNormallestir(uetdsHucreDegeri(row, ["Cinsiyet", "Gender"]));
                const yolcu = {
                    koltukNo: uetdsHucreDegeri(row, ["Koltuk", "Koltuk No"]) || String(index + 1),
                    tcKimlikPasaportNo: tc,
                    adiSoyadi: adSoyad,
                    cinsiyet,
                    telefon: uetdsHucreDegeri(row, ["Telefon", "GSM", "Tel"])
                };

                const errors = [];
                if (!yolcu.tcKimlikPasaportNo) errors.push("Kimlik/pasaport no eksik");
                if (!yolcu.adiSoyadi) errors.push("Ad soyad eksik");
                if (!yolcu.cinsiyet) errors.push("Cinsiyet E/K olmalı");
                yolcu.hatalar = errors;
                return yolcu;
            });

            const kimlikler = new Set();
            uetdsYuklenenYolcular.forEach(yolcu => {
                const kimlik = yolcu.tcKimlikPasaportNo.toLocaleUpperCase("tr-TR");
                if (kimlik && kimlikler.has(kimlik)) yolcu.hatalar.push("Kimlik/pasaport no tekrarlı");
                if (kimlik) kimlikler.add(kimlik);
            });

            const tbody = document.getElementById("uetdsYolcuGovde");
            uetdsYuklenenYolcular.forEach(yolcu => {
                const tr = document.createElement("tr");
                [yolcu.koltukNo, yolcu.tcKimlikPasaportNo, yolcu.adiSoyadi,
                    yolcu.cinsiyet === "K" ? "Kadın" : yolcu.cinsiyet === "E" ? "Erkek" : "",
                    yolcu.telefon, yolcu.hatalar.length ? `❌ ${yolcu.hatalar.join("; ")}` : "✅ Gerekli alanlar uygun"]
                    .forEach((deger, index) => {
                        const td = document.createElement("td");
                        td.textContent = deger;
                        if (index === 5 && !yolcu.hatalar.length) td.style.color = "#15803d";
                        if (index === 5 && yolcu.hatalar.length) td.style.color = "#b91c1c";
                        tr.appendChild(td);
                    });
                tbody.appendChild(tr);
            });

            document.getElementById("uetdsYolcuSayi").textContent = String(uetdsYuklenenYolcular.length);
            alan.style.display = "block";
            document.getElementById("btnUetdsGonder").disabled = !UETDS_API_URL || uetdsYuklenenYolcular.some(y => y.hatalar.length > 0);
            if (uetdsYuklenenYolcular.some(y => y.hatalar.length > 0)) {
                uetdsSonucGoster("Hatalı satırları Excel'de düzeltip dosyayı yeniden yükleyin. Liste tamamen geçerli olmadan gönderim yapılamaz.", false);
            }
        } catch (error) {
            uetdsSonucGoster(error.message || "Excel dosyası okunamadı.", false);
        }
    };
    reader.onerror = () => uetdsSonucGoster("Dosya okunurken bir hata oluştu.", false);
    reader.readAsArrayBuffer(file);
}

function uetdsSonucGoster(mesaj, basarili) {
    const sonuc = document.getElementById("uetdsBildirimSonuc");
    sonuc.style.display = "block";
    sonuc.style.background = basarili ? "#dcfce7" : "#fee2e2";
    sonuc.style.border = basarili ? "1px solid #86efac" : "1px solid #fca5a5";
    sonuc.style.color = basarili ? "#15803d" : "#b91c1c";
    sonuc.textContent = mesaj;
}

async function uetdsBildirimiGonder() {
    if (!UETDS_API_URL) {
        return uetdsSonucGoster("U-ETDS SOAP backend adresi yapılandırılmadı; hiçbir veri gönderilmedi.", false);
    }

    const aracSecim = document.getElementById("uetdsAracSecim").value;
    const plaka = aracSecim === "diger" ? document.getElementById("uetdsManuelPlaka").value.trim() : aracSecim;
    const sofor1Id = document.getElementById("uetdsSofor1Secim").value;
    const sofor2Id = document.getElementById("uetdsSofor2Secim").value;
    const sofor1ManuelTc = document.getElementById("uetdsSofor1ManuelTc").value.trim();
    const sofor2ManuelTc = document.getElementById("uetdsSofor2ManuelTc").value.trim();
    const kalkisZaman = document.getElementById("uetdsKalkisZaman").value;
    const varisZaman = document.getElementById("uetdsVarisZaman").value;

    if (!plaka) return uetdsSonucGoster("Lütfen araç plakasını seçin veya girin.", false);
    if (!sofor1Id || (sofor1Id === "manuel" && !sofor1ManuelTc)) return uetdsSonucGoster("Lütfen 1. kaptanı seçin veya T.C. kimlik numarasını girin.", false);
    if (sofor1Id === "manuel" && !/^\d{11}$/.test(sofor1ManuelTc)) return uetdsSonucGoster("1. kaptan T.C. kimlik numarası 11 haneli olmalı.", false);
    if (sofor2Id === "manuel" && !/^\d{11}$/.test(sofor2ManuelTc)) return uetdsSonucGoster("2. kaptan T.C. kimlik numarası 11 haneli olmalı.", false);
    if (!kalkisZaman || !varisZaman) return uetdsSonucGoster("Lütfen kalkış ve tahmini varış tarih/saatini girin.", false);
    if (new Date(varisZaman) <= new Date(kalkisZaman)) return uetdsSonucGoster("Tahmini varış zamanı kalkış zamanından sonra olmalı.", false);
    if (!uetdsYuklenenYolcular.length || uetdsYuklenenYolcular.some(y => y.hatalar.length > 0)) return uetdsSonucGoster("Gönderim için hatasız yolcu listesi yükleyin.", false);

    const btn = document.getElementById("btnUetdsGonder");
    btn.disabled = true;
    btn.textContent = "Bildirim yapılıyor, lütfen bekleyin...";

    try {
        const payload = {
            plaka,
            sofor1_id: sofor1Id === "manuel" ? "" : sofor1Id,
            sofor2_id: sofor2Id === "manuel" ? "" : sofor2Id,
            manuel_sofor1_tc: sofor1ManuelTc,
            manuel_sofor2_tc: sofor2ManuelTc,
            kalkisZaman,
            varisZaman,
            yolcular: uetdsYuklenenYolcular.map(({ hatalar, ...yolcu }) => yolcu)
        };
        const response = await fetch(UETDS_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || `Sunucu hatası (${response.status}).`);

        const ref = data.seferRefNo ? ` Referans: ${data.seferRefNo}` : "";
        uetdsSonucGoster(`${data.message || "Sunucu bildirimi kabul etti."}${ref}`, true);
    } catch (error) {
        uetdsSonucGoster(`Bildirim gönderilemedi: ${error.message}`, false);
    } finally {
        btn.textContent = "🚀 U-ETDS Sistemine Gönder ve Seferi Kaydet";
        btn.disabled = !UETDS_API_URL || uetdsYuklenenYolcular.length === 0 || uetdsYuklenenYolcular.some(y => y.hatalar.length > 0);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const excelInput = document.getElementById("uetdsExcelInput");
    if (excelInput) excelInput.addEventListener("change", uetdsExcelOku);
});

/* ============================================================
   U-ETDS EXCEL AYRIŞTIRICI & T.C. BOŞLUK TEMİZLEME MOTORU
   ============================================================ */
function uedtsSayfasiniAyristirVeIndir() {
    const fileInput = document.getElementById('uedtsAyristiriciInput');
    const durum = document.getElementById('uedtsAyristiriciDurum');
    const onizlemeAlani = document.getElementById('uedtsAyristiriciOnizleme');
    const filtreUygula = document.getElementById('uedtsBoslariAyarla')?.checked ?? true;

    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        alert("Lütfen önce ayrıştırılacak tur Excel dosyasını seçin.");
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();

    durum.style.display = 'block';
    durum.style.background = '#eff6ff';
    durum.style.border = '1px solid #bfdbfe';
    durum.style.color = '#1e40af';
    durum.innerHTML = '⏳ Dosya inceleniyor, UEDTS sayfası ayrıştırılıyor ve T.C./telefon boşlukları temizleniyor...';
    if (onizlemeAlani) onizlemeAlani.style.display = 'none';

    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const wb = XLSX.read(data, { type: 'array', cellDates: true, raw: false });

            const sayfaAdi = wb.SheetNames.find(ad => {
                const norm = ad.trim().toUpperCase();
                return norm === 'UEDTS' || norm === 'UETDS' || norm === 'U-ETDS' || norm.startsWith('UEDTS') || norm.startsWith('UETDS');
            });

            if (!sayfaAdi) {
                throw new Error(`Excel içinde "UEDTS" veya "UETDS" sayfası bulunamadı. Mevcut sayfalar: [${wb.SheetNames.join(', ')}]`);
            }

            const sheet = wb.Sheets[sayfaAdi];
            const satirlar = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

            if (satirlar.length === 0) {
                throw new Error(`"${sayfaAdi}" sayfası boş görünüyor.`);
            }

            let headerIdx = satirlar.findIndex(r => 
                r.some(c => {
                    const txt = String(c).toUpperCase();
                    return txt.includes('ÜLKE') || txt.includes('ADI') || txt.includes('TC');
                })
            );
            if (headerIdx === -1) headerIdx = 0;

            const basliklar = satirlar[headerIdx].map(h => String(h).trim());
            const tcCol = basliklar.findIndex(h => h.toUpperCase().includes('TC') || h.toUpperCase().includes('PASAPORT'));
            const adCol = basliklar.findIndex(h => h.toUpperCase() === 'ADI' || h.toUpperCase().includes('AD'));
            const soyadCol = basliklar.findIndex(h => h.toUpperCase().includes('SOYAD'));
            const telCol = basliklar.findIndex(h => h.toUpperCase().includes('TEL'));

            const temizVeriler = [basliklar];
            let yolcuSayisi = 0;

            for (let i = headerIdx + 1; i < satirlar.length; i++) {
                let row = [...satirlar[i]];
                const doluMu = row.some(v => v !== null && String(v).trim() !== '' && String(v).trim() !== '-');
                if (!doluMu) continue;

                if (tcCol !== -1 && row[tcCol] !== undefined && row[tcCol] !== null) {
                    let tcHam = String(row[tcCol]).trim();
                    tcHam = tcHam.replace(/\.0$/, '').replace(/\s+/g, '');
                    row[tcCol] = tcHam;
                }

                if (telCol !== -1 && row[telCol] !== undefined && row[telCol] !== null) {
                    let telHam = String(row[telCol]).trim();
                    telHam = telHam.replace(/\.0$/, '').replace(/\s+/g, '').replace(/[()\-]/g, '');
                    row[telCol] = (telHam === '' || telHam === '-') ? '-' : telHam;
                }

                if (adCol !== -1 && row[adCol]) row[adCol] = String(row[adCol]).trim();
                if (soyadCol !== -1 && row[soyadCol]) row[soyadCol] = String(row[soyadCol]).trim();

                if (filtreUygula) {
                    const adVal = adCol !== -1 ? String(row[adCol] || '').toUpperCase() : '';
                    const tcVal = tcCol !== -1 ? String(row[tcCol] || '').replace(/\D/g, '') : '';

                    if (adVal === 'REHBER' || adVal === 'ACENTA' || adVal === 'ACENTE') continue;
                    if (tcCol !== -1 && tcVal.length < 5) continue;
                }

                temizVeriler.push(row);
                yolcuSayisi++;
            }

            const yeniWb = XLSX.utils.book_new();
            const yeniWs = XLSX.utils.aoa_to_sheet(temizVeriler, { raw: true });

            if (tcCol !== -1) {
                for (let r = 1; r < temizVeriler.length; r++) {
                    const hucreAdresi = XLSX.utils.encode_cell({ r: r, c: tcCol });
                    if (yeniWs[hucreAdresi]) {
                        yeniWs[hucreAdresi].t = 's';
                        yeniWs[hucreAdresi].z = '@';
                    }
                }
            }

            yeniWs['!cols'] = [
                { wch: 8 },  { wch: 18 }, { wch: 18 }, { wch: 24 }, { wch: 10 }, { wch: 18 }
            ];

            XLSX.utils.book_append_sheet(yeniWb, yeniWs, "U-ETDS");

            const dosyaKok = file.name.replace(/\.[^/.]+$/, "").replace(/\s+/g, '_');
            const yeniDosyaAdi = `${dosyaKok}_UEDTS_Listesi.xlsx`;

            XLSX.writeFile(yeniWb, yeniDosyaAdi);

            durum.style.background = '#f0fdf4';
            durum.style.border = '1px solid #bbf7d0';
            durum.style.color = '#166534';
            durum.innerHTML = `✅ <strong>Ayrıştırma Başarılı:</strong> <em>"${sayfaAdi}"</em> sayfası çekildi. T.C. kimlik ve telefonlardaki boşluklar silindi.<br>Toplam <strong>${yolcuSayisi}</strong> yolcu ile <strong>"${yeniDosyaAdi}"</strong> oluşturuldu ve indirildi.`;

            uedtsAyristirmaOnizlemeCiz(temizVeriler, tcCol);
            document.getElementById('uedtsAyristirilanSayi').innerText = yolcuSayisi;
            if (onizlemeAlani) onizlemeAlani.style.display = 'block';

            // Alttaki sefer bildirimine aktarım
            uetdsYuklenenYolcular = temizVeriler.slice(1).map((row, index) => {
                const tc = String(row[tcCol] || '').trim();
                const adSoyad = `${row[adCol] || ''} ${row[soyadCol] || ''}`.trim();
                const cinsiyet = String(row[4] || '').toUpperCase();
                const telefon = String(row[telCol] || '').trim();
                
                return {
                    koltukNo: String(index + 1),
                    tcKimlikPasaportNo: tc,
                    adiSoyadi: adSoyad,
                    cinsiyet: cinsiyet === 'E' ? 'E' : 'K',
                    telefon: telefon === '-' ? '' : telefon,
                    hatalar: (!tc || tc.length < 11) ? ["Geçersiz TC"] : []
                };
            });

            const tbody = document.getElementById("uetdsYolcuGovde");
            if (tbody) {
                tbody.innerHTML = "";
                uetdsYuklenenYolcular.forEach(y => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${y.koltukNo}</td>
                        <td><strong>${y.tcKimlikPasaportNo}</strong></td>
                        <td>${y.adiSoyadi}</td>
                        <td>${y.cinsiyet === 'E' ? 'Erkek' : 'Kadın'}</td>
                        <td>${y.telefon || '-'}</td>
                        <td style="color:${y.hatalar.length ? '#b91c1c' : '#15803d'}; font-weight:bold;">
                            ${y.hatalar.length ? '❌ ' + y.hatalar.join(';') : '✅ Uygun'}
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
                document.getElementById("uetdsYolcuSayi").textContent = String(uetdsYuklenenYolcular.length);
                document.getElementById("uetdsYolcuAlan").style.display = "block";
                document.getElementById("btnUetdsGonder").disabled = !UETDS_API_URL || uetdsYuklenenYolcular.some(y => y.hatalar.length > 0);
            }

        } catch (err) {
            console.error("Ayrıştırma hatası:", err);
            durum.style.background = '#fef2f2';
            durum.style.border = '1px solid #fecaca';
            durum.style.color = '#b91c1c';
            durum.innerHTML = `❌ <strong>Hata:</strong> ${err.message || 'Dosya işlenemedi.'}`;
        }
    };

    reader.readAsArrayBuffer(file);
}

function uedtsAyristirmaOnizlemeCiz(veriler, tcCol) {
    const table = document.getElementById('uedtsAyristirmaTablosu');
    if (!table || veriler.length === 0) return;

    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    thead.innerHTML = '';
    tbody.innerHTML = '';

    const trHead = document.createElement('tr');
    veriler[0].forEach(baslik => {
        const th = document.createElement('th');
        th.style.textAlign = 'left';
        th.textContent = baslik || '-';
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    for (let r = 1; r < veriler.length; r++) {
        const tr = document.createElement('tr');
        veriler[r].forEach((deger, colIdx) => {
            const td = document.createElement('td');
            td.style.textAlign = 'left';
            if (colIdx === tcCol && deger && deger !== '-') {
                td.innerHTML = `<span style="font-family: monospace; font-weight: 700; color: #0369a1; background: #e0f2fe; padding: 2px 6px; border-radius: 4px;">${deger}</span>`;
            } else {
                td.textContent = deger || '-';
            }
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    }
}

/* ============================================================
   RESMİ GÜZERGAH DURAK AYRIŞTIRICI & TEK SAYFA DOCX MOTORU
   ============================================================ */
const RESMI_ROTA_DURAKLARI = [
    // 1. MERSİN
    { sehir: "MERSİN", kod: "mersin_vipol", ad: "Mersin - Vipol", anahtarlar: ["VIPOL", "VİPOL"] },
    { sehir: "MERSİN", kod: "mersin_forum", ad: "Mersin - Forum", anahtarlar: ["FORUM", "FORM"] },
    { sehir: "MERSİN", kod: "mersin_eski_devlet", ad: "Mersin - Eski Devlet Hastanesi", anahtarlar: ["ESKI DEVLET", "ESKİ DEVLET", "DEVLET HASTANE", "HASTANE"] },
    
    // 2. TARSUS
    { sehir: "TARSUS", kod: "tarsus_ofis", ad: "Tarsus - Ofis", anahtarlar: ["OFIS", "OFİS", "SEHITLER TEPESI", "ŞEHİTLER TEPESİ"] },
    { sehir: "TARSUS", kod: "tarsus_madame_home", ad: "Tarsus - Madame Home", anahtarlar: ["MADAME", "MADAM", "HOME", "VATAN", "ESKI VATAN", "ESKİ VATAN"] },
    { sehir: "TARSUS", kod: "tarsus_cengiz_topel", ad: "Tarsus - Cengiz Topel", anahtarlar: ["CENGIZ TOPEL", "CENGİZ TOPEL", "CENGIZ", "CENGİZ", "TOPEL"] },
    { sehir: "TARSUS", kod: "tarsus_kleopatra", ad: "Tarsus - Kleopatra", anahtarlar: ["KLEOPATRA", "KLOPATRA", "KLEO"] },
    { sehir: "TARSUS", kod: "tarsus_shell", ad: "Tarsus - Shell", anahtarlar: ["SHELL", "SEL", "ŞHEL"] },
    { sehir: "TARSUS", kod: "tarsus_gemi", ad: "Tarsus - Gemi", anahtarlar: ["GEMI", "GEMİ", "NUSRET MAYIN", "NUSRET"] },
    
    // 3. ADANA
    { sehir: "ADANA", kod: "adana_duygu_kafe", ad: "Adana - Duygu Kafe", anahtarlar: ["DUYGU", "DUYGU KAFE", "BARAJYOLU", "BARAJ YOLU"] }
];

let durakAktifWorkbook = null;
let durakDosyaAdiTemiz = "";
let durakTespitEdilenAracSayfalari = [];
let durakAktifAyrismisVeri = null;

function durakMetinNormallestir(str) {
    return String(str || "")
        .toLocaleUpperCase('tr-TR')
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, ' ')
        .trim();
}

function durakTelefonTemizle(hamTel) {
    if (!hamTel) return "";
    let t = String(hamTel).replace(/\.0$/, '').replace(/\s+/g, '').replace(/[()\-]/g, '');
    return (t && t !== '-' && t.length >= 7) ? t : "";
}

function durakAdiniEslestir(hamDurak) {
    if (!hamDurak) return { sehir: "DİĞER", ad: "Belirtilmemiş / Diğer" };
    let d = String(hamDurak).trim();
    if (/^\d{10,11}$/.test(d.replace(/\D/g, ''))) return { sehir: "DİĞER", ad: "Belirtilmemiş / Diğer" };
    
    const upper = durakMetinNormallestir(d);

    for (const rota of RESMI_ROTA_DURAKLARI) {
        for (const key of rota.anahtarlar) {
            if (upper.includes(key)) {
                return { sehir: rota.sehir, ad: rota.ad, kod: rota.kod };
            }
        }
    }
    return { sehir: "DİĞER", ad: "Belirtilmemiş / Diğer" };
}

function durakDosyasiniIsle() {
    const input = document.getElementById('durakExcelInput');
    const durum = document.getElementById('durakBildirimKutusu');
    const sonucAlani = document.getElementById('durakSonucAlani');
    const btnDocx = document.getElementById('btnDurakDocxIndir');

    if (!input || !input.files || input.files.length === 0) {
        alert("Lütfen bir Excel dosyası seçin.");
        return;
    }

    const file = input.files[0];
    durakDosyaAdiTemiz = file.name.replace(/\.[^/.]+$/, "");
    const reader = new FileReader();

    durum.style.display = "block";
    durum.style.background = "#eff6ff";
    durum.style.border = "1px solid #bfdbfe";
    durum.style.color = "#1e40af";
    durum.innerHTML = "⏳ Excel taranıyor, duraklar resmi güzergaha göre (Mersin -> Tarsus -> Adana) tasnif ediliyor...";
    sonucAlani.style.display = "none";
    if (btnDocx) btnDocx.style.display = "none";

    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            durakAktifWorkbook = XLSX.read(data, { type: 'array', cellDates: true, raw: false });

            // Araç koltuk sayfalarını tespit et
            durakTespitEdilenAracSayfalari = durakAktifWorkbook.SheetNames.filter(name => {
                const n = durakMetinNormallestir(name);
                return !n.includes('ÖDEME') && !n.includes('ODEME') && 
                       !n.includes('UEDTS') && !n.includes('UETDS') && !n.includes('U-ETDS') &&
                       !n.includes('DURAK');
            });

            if (durakTespitEdilenAracSayfalari.length === 0) {
                durakTespitEdilenAracSayfalari = [durakAktifWorkbook.SheetNames[0]];
            }

            const selectEl = document.getElementById('durakSelectAracSayfa');
            const kutuAracSecici = document.getElementById('durakKutuAracSecici');
            selectEl.innerHTML = '';
            
            durakTespitEdilenAracSayfalari.forEach(sName => {
                const opt = document.createElement('option');
                opt.value = sName;
                opt.textContent = sName;
                selectEl.appendChild(opt);
            });

            if (kutuAracSecici) {
                kutuAracSecici.style.display = (durakTespitEdilenAracSayfalari.length > 1) ? 'inline-flex' : 'none';
            }

            durakSayfasiniAyristir(durakTespitEdilenAracSayfalari[0]);

            if (durakAktifAyrismisVeri.toplamYolcu === 0) {
                durum.style.background = "#fffbeb";
                durum.style.border = "1px solid #fde68a";
                durum.style.color = "#92400e";
                durum.innerHTML = `⚠️ <strong>Bilgi:</strong> "<em>${durakAktifAyrismisVeri.aktifSayfa}</em>" şablonu algılandı fakat biniş yapacak yolcu kaydı bulunamadı (şablon boş).`;
                sonucAlani.style.display = "none";
                if (btnDocx) btnDocx.style.display = "none";
                return;
            }

            durum.style.background = "#f0fdf4";
            durum.style.border = "1px solid #bbf7d0";
            durum.style.color = "#166534";
            durum.innerHTML = `✅ <strong>Ayrıştırma Başarılı:</strong> "<em>${durakAktifAyrismisVeri.aktifSayfa}</em>" planından toplam <strong>${durakAktifAyrismisVeri.toplamYolcu} yolcu</strong> rota sırasına göre il il tasnif edildi.`;
            sonucAlani.style.display = "block";
            if (btnDocx) btnDocx.style.display = "inline-block";

        } catch (err) {
            console.error(err);
            durum.style.background = "#fef2f2";
            durum.style.border = "1px solid #fecaca";
            durum.style.color = "#b91c1c";
            durum.innerHTML = `❌ <strong>Hata:</strong> ${err.message || 'Excel dosyası işlenirken bir sorun oluştu.'}`;
        }
    };

    reader.readAsArrayBuffer(file);
}

function durakAracSayfasiDegisti() {
    const secilenSayfa = document.getElementById('durakSelectAracSayfa').value;
    durakSayfasiniAyristir(secilenSayfa);
}

function durakSayfasiniAyristir(sayfaAdi) {
    if (!durakAktifWorkbook || !durakAktifWorkbook.Sheets[sayfaAdi]) return;

    const wsKoltuk = durakAktifWorkbook.Sheets[sayfaAdi];
    const koltukSatirlari = XLSX.utils.sheet_to_json(wsKoltuk, { header: 1, defval: '' });

    const telefonHaritasiKoltuk = {};
    const telefonHaritasiIsim = {};

    // A) ÖDEME Sayfası
    const odemeSayfaAdi = durakAktifWorkbook.SheetNames.find(s => {
        const u = durakMetinNormallestir(s);
        return u.includes('ÖDEME') || u.includes('ODEME');
    });

    if (odemeSayfaAdi) {
        const wsOdeme = durakAktifWorkbook.Sheets[odemeSayfaAdi];
        const odemeSatirlari = XLSX.utils.sheet_to_json(wsOdeme, { header: 1, defval: '' });

        let oHeaderIdx = odemeSatirlari.findIndex(r => r.some(c => durakMetinNormallestir(c).includes('TELEFON') || durakMetinNormallestir(c).includes('İSİM')));
        if (oHeaderIdx === -1) oHeaderIdx = 0;

        const oHeader = odemeSatirlari[oHeaderIdx].map(c => durakMetinNormallestir(c));
        const telCol = oHeader.findIndex(c => c.includes('TELEFON') || c.includes('TEL'));
        const isimCol = oHeader.findIndex(c => c.includes('İSİM') || c.includes('ISIM') || c.includes('AD'));

        for (let r = oHeaderIdx + 1; r < odemeSatirlari.length; r++) {
            const row = odemeSatirlari[r];
            const kNo = parseInt(row[0], 10);
            const isim = isimCol !== -1 ? durakMetinNormallestir(row[isimCol]) : "";
            const tel = telCol !== -1 ? durakTelefonTemizle(row[telCol]) : "";

            if (!isNaN(kNo) && tel) telefonHaritasiKoltuk[kNo] = tel;
            if (isim && tel) telefonHaritasiIsim[isim] = tel;
        }
    }

    // B) UEDTS / UETDS Sayfası
    const uetdsSayfaAdi = durakAktifWorkbook.SheetNames.find(s => {
        const u = durakMetinNormallestir(s);
        return u.includes('UEDTS') || u.includes('UETDS') || u.includes('U-ETDS');
    });

    if (uetdsSayfaAdi) {
        const wsUetds = durakAktifWorkbook.Sheets[uetdsSayfaAdi];
        const uSatirlar = XLSX.utils.sheet_to_json(wsUetds, { header: 1, defval: '' });
        if (uSatirlar.length > 1) {
            const uHead = uSatirlar[0].map(c => durakMetinNormallestir(c));
            const adC = uHead.findIndex(c => c === 'ADI' || c === 'AD');
            const soyadC = uHead.findIndex(c => c.includes('SOYAD'));
            const telC = uHead.findIndex(c => c.includes('TEL'));

            for (let r = 1; r < uSatirlar.length; r++) {
                const row = uSatirlar[r];
                const tamAd = `${row[adC] || ''} ${row[soyadC] || ''}`.trim();
                const tel = telC !== -1 ? durakTelefonTemizle(row[telC]) : "";
                if (tamAd && tel) telefonHaritasiIsim[durakMetinNormallestir(tamAd)] = tel;
            }
        }
    }

    // Tur Üst Bilgileri
    let turAdi = "", hareketTarihi = "", hareketSaati = "", hareketYeri = "";
    for (let r = 0; r < Math.min(10, koltukSatirlari.length); r++) {
        const row = koltukSatirlari[r];
        for (let c = 0; c < row.length; c++) {
            const val = durakMetinNormallestir(row[c]);
            if (val === 'TUR ADI') turAdi = String(row[c+1] || row[c+2] || row[c+3] || '').trim();
            if (val === 'HAREKET TARİHİ') hareketTarihi = String(row[c+1] || row[c+2] || row[c+3] || '').trim();
            if (val === 'HAREKET SAATİ') hareketSaati = String(row[c+1] || row[c+2] || row[c+3] || '').trim();
            if (val === 'HAREKET YERİ') hareketYeri = String(row[c+1] || row[c+2] || row[c+3] || '').trim();
        }
    }

    // Sütun İndekslerini Dinamik Yakala
    let baslikSatirNo = koltukSatirlari.findIndex(r => r.some(c => durakMetinNormallestir(c).includes('AD SOYAD')));
    if (baslikSatirNo === -1) baslikSatirNo = 6;

    const bRow = koltukSatirlari[baslikSatirNo];
    let koltukCol = -1;
    let adCol = -1;
    let durakCol = -1;

    bRow.forEach((c, idx) => {
        const t = durakMetinNormallestir(c);
        if (t.includes('AD SOYAD') || (t.includes('AD') && t.includes('SOYAD'))) {
            koltukCol = idx;
            adCol = idx + 1;
        }
        if (t.includes('BİNİŞ') || t.includes('BINIS') || t.includes('DURAK')) {
            durakCol = idx;
        }
    });

    if (koltukCol === -1) koltukCol = 6;
    if (adCol === -1) adCol = 7;
    if (durakCol === -1) durakCol = 11;

    const sehirGruplari = {
        "MERSİN": {},
        "TARSUS": {},
        "ADANA": {},
        "DİĞER": {}
    };

    let toplamYolcu = 0;

    for (let r = baslikSatirNo + 1; r < koltukSatirlari.length; r++) {
        const row = koltukSatirlari[r];
        const rawKoltuk = row[koltukCol];
        const rawAd = row[adCol];
        const rawDurak = row[durakCol];

        const koltukNo = parseInt(rawKoltuk, 10);
        const yolcuAdi = String(rawAd || '').trim();

        if (!yolcuAdi || isNaN(koltukNo)) continue;

        const adNorm = durakMetinNormallestir(yolcuAdi);
        if (['REHBER', 'ACENTA', 'ACENTE', 'KAPTAN', 'SOFOR', 'ŞOFÖR'].includes(adNorm)) continue;

        const eslesme = durakAdiniEslestir(rawDurak);
        const sehir = eslesme.sehir;
        const durakAdi = eslesme.ad;

        let tel = telefonHaritasiKoltuk[koltukNo] || telefonHaritasiIsim[adNorm] || "";
        if (!tel && String(rawDurak).length >= 10 && !isNaN(rawDurak)) {
            tel = durakTelefonTemizle(rawDurak);
        }

        if (!sehirGruplari[sehir][durakAdi]) {
            sehirGruplari[sehir][durakAdi] = [];
        }

        sehirGruplari[sehir][durakAdi].push({
            koltukNo,
            adSoyad: yolcuAdi,
            telefon: tel
        });

        toplamYolcu++;
    }

    durakAktifAyrismisVeri = {
        turAdi: turAdi || durakDosyaAdiTemiz,
        aktifSayfa: sayfaAdi,
        hareketTarihi,
        hareketSaati,
        hareketYeri,
        toplamYolcu,
        sehirGruplari
    };

    durakEkranaCiz();
}

function durakEkranaCiz() {
    if (!durakAktifAyrismisVeri) return;

    document.getElementById('durakOzetTurAdi').innerText = `🚌 ${durakAktifAyrismisVeri.turAdi} (${durakAktifAyrismisVeri.aktifSayfa})`;
    document.getElementById('durakOzetHareket').innerText = `Kalkış: ${durakAktifAyrismisVeri.hareketTarihi || '-'} ${durakAktifAyrismisVeri.hareketSaati ? '- ' + durakAktifAyrismisVeri.hareketSaati : ''} [${durakAktifAyrismisVeri.hareketYeri || 'Tarsus'}]`;
    document.getElementById('durakOzetToplamYolcu').innerText = `${durakAktifAyrismisVeri.toplamYolcu} Kişi`;

    const container = document.getElementById('durakSehirlerKapsayici');
    container.innerHTML = "";

    const sehirSiralamasi = ["MERSİN", "TARSUS", "ADANA", "DİĞER"];

    sehirSiralamasi.forEach(sehir => {
        const duraklarObj = durakAktifAyrismisVeri.sehirGruplari[sehir];
        const durakAdlari = Object.keys(duraklarObj);

        if (durakAdlari.length === 0) return;

        let sehirToplamYolcu = 0;
        durakAdlari.forEach(d => sehirToplamYolcu += duraklarObj[d].length);

        const sehirDiv = document.createElement('div');
        sehirDiv.className = "sehir-bolumu";

        let sehirIkon = "📍";
        if (sehir === "MERSİN") sehirIkon = "🌊 MERSİN DURAKLARI";
        else if (sehir === "TARSUS") sehirIkon = "🏛️ TARSUS DURAKLARI";
        else if (sehir === "ADANA") sehirIkon = "🏙️ ADANA DURAKLARI";
        else sehirIkon = "❓ DİĞER / BELİRTİLMEMİŞ NOKTALAR";

        sehirDiv.innerHTML = `
            <div class="sehir-baslik">
                <span>${sehirIkon}</span>
                <span style="font-size:13px; color:#1e40af; font-weight:700;">Toplam: ${sehirToplamYolcu} Yolcu</span>
            </div>
            <div class="durak-grid" id="grid_durak_${sehir}"></div>
        `;

        container.appendChild(sehirDiv);
        const gridEl = sehirDiv.querySelector(`#grid_durak_${sehir}`);

        durakAdlari.sort((a, b) => {
            const idxA = RESMI_ROTA_DURAKLARI.findIndex(r => r.ad === a);
            const idxB = RESMI_ROTA_DURAKLARI.findIndex(r => r.ad === b);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            return a.localeCompare(b, 'tr');
        });

        durakAdlari.forEach(durak => {
            const yolcular = duraklarObj[durak];
            const card = document.createElement('div');
            card.className = "durak-karti";

            let listeHtml = yolcular.map(y => `
                <li class="yolcu-item">
                    <span class="koltuk-no">No:${y.koltukNo}</span>
                    <span class="yolcu-ad">${y.adSoyad}</span>
                    <span class="yolcu-tel">${y.telefon || '-'}</span>
                </li>
            `).join('');

            card.innerHTML = `
                <div class="durak-karti-baslik">
                    <span>🚏 ${durak}</span>
                    <span class="durak-sayac">${yolcular.length} Yolcu</span>
                </div>
                <ul class="yolcu-listesi">${listeHtml}</ul>
            `;
            gridEl.appendChild(card);
        });
    });
}

/**
 * docx.js: 9'luktan 54'lüğe resmi güzergah sırasıyla TEK SAYFA A4 Word üretir.
 */
/**
 * Her tarayıcıda ve bilgisayarda hatasız çalışan DOCX oluşturma fonksiyonu
 */
async function resmiRotaDocxOlustur() {
    if (!durakAktifAyrismisVeri || durakAktifAyrismisVeri.toplamYolcu === 0) {
        alert("Lütfen önce ayrıştırılmış bir yolcu listesi yükleyin!");
        return;
    }

    // docx kütüphanesini her ortamda yakala
    const docxLib = window.docx?.Document ? window.docx : (window.docx?.docx || window.docx);
    if (!docxLib || !docxLib.Document) {
        alert("DOCX oluşturma modülü başlatılamadı. Lütfen sayfayı yenileyip tekrar deneyin.");
        return;
    }

    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } = docxLib;
    const { turAdi, hareketTarihi, hareketSaati, hareketYeri, toplamYolcu, sehirGruplari, aktifSayfa } = durakAktifAyrismisVeri;

    let yaziBoyutu = 13.5;
    let durakBaslikBoyutu = 15;
    let sehirBaslikBoyutu = 17;
    let boslukOnce = 40;
    let sayfaMargin = 320;

    if (toplamYolcu <= 18) {
        yaziBoyutu = 16;
        durakBaslikBoyutu = 18;
        sehirBaslikBoyutu = 20;
        boslukOnce = 80;
        sayfaMargin = 450;
    } else if (toplamYolcu >= 46) {
        yaziBoyutu = 12;
        durakBaslikBoyutu = 14;
        sehirBaslikBoyutu = 15;
        boslukOnce = 25;
        sayfaMargin = 280;
    }

    const siraliDurakKoleksiyonu = [];
    const sehirSirasi = ["MERSİN", "TARSUS", "ADANA", "DİĞER"];

    sehirSirasi.forEach(sehir => {
        const duraklarObj = sehirGruplari[sehir];
        if (!duraklarObj) return;
        const durakAdlari = Object.keys(duraklarObj);

        if (durakAdlari.length === 0) return;

        durakAdlari.sort((a, b) => {
            const idxA = RESMI_ROTA_DURAKLARI.findIndex(r => r.ad === a);
            const idxB = RESMI_ROTA_DURAKLARI.findIndex(r => r.ad === b);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            return a.localeCompare(b, 'tr');
        });

        durakAdlari.forEach(durakAdi => {
            siraliDurakKoleksiyonu.push({
                sehir,
                durakAdi,
                yolcular: duraklarObj[durakAdi]
            });
        });
    });

    const solBlok = [];
    const sagBlok = [];
    let solAgirlik = 0, sagAgirlik = 0;

    siraliDurakKoleksiyonu.forEach(item => {
        const agirlik = item.yolcular.length + 2;
        if (solAgirlik <= sagAgirlik) {
            solBlok.push(item);
            solAgirlik += agirlik;
        } else {
            sagBlok.push(item);
            sagAgirlik += agirlik;
        }
    });

    function sutunIcerigiUret(blokDizisi) {
        const paragraflar = [];
        let sonSehir = "";

        blokDizisi.forEach(item => {
            if (item.sehir !== sonSehir) {
                sonSehir = item.sehir;
                let sehirBaslikText = `📍 ${item.sehir} DURAKLARI`;
                if (item.sehir === "DİĞER") sehirBaslikText = `❓ DİĞER / BELİRTİLMEMİŞ DURAKLAR`;

                paragraflar.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: sehirBaslikText, bold: true, size: sehirBaslikBoyutu, color: "0f172a" })
                        ],
                        spacing: { before: boslukOnce + 15, after: 10 }
                    })
                );
            }

            paragraflar.push(
                new Paragraph({
                    children: [
                        new TextRun({ text: `🚏 ${item.durakAdi} `, bold: true, size: durakBaslikBoyutu, color: "1e40af" }),
                        new TextRun({ text: `(${item.yolcular.length} Yolcu)`, bold: true, size: durakBaslikBoyutu - 2, color: "0284c7" })
                    ],
                    spacing: { before: boslukOnce, after: 10 }
                })
            );

            const tableRows = [
                new TableRow({
                    children: [
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "K.", bold: true, size: yaziBoyutu })] })], width: { size: 10, type: WidthType.PERCENTAGE } }),
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "YOLCU ADI", bold: true, size: yaziBoyutu })] })], width: { size: 55, type: WidthType.PERCENTAGE } }),
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "TELEFON", bold: true, size: yaziBoyutu })] })], width: { size: 35, type: WidthType.PERCENTAGE } }),
                    ]
                })
            ];

            item.yolcular.forEach(y => {
                tableRows.push(
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: String(y.koltukNo), size: yaziBoyutu, bold: true })] })] }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: y.adSoyad, size: yaziBoyutu })] })], width: { size: 55, type: WidthType.PERCENTAGE } }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: y.telefon || "-", size: yaziBoyutu - 1 })] })], width: { size: 35, type: WidthType.PERCENTAGE } }),
                        ]
                    })
                );
            });

            paragraflar.push(
                new Table({
                    rows: tableRows,
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders: {
                        top: { style: BorderStyle.SINGLE, size: 1, color: "cbd5e1" },
                        bottom: { style: BorderStyle.SINGLE, size: 1, color: "cbd5e1" },
                        left: { style: BorderStyle.NONE },
                        right: { style: BorderStyle.NONE },
                        insideHorizontal: { style: BorderStyle.DOTTED, size: 1, color: "e2e8f0" },
                        insideVertical: { style: BorderStyle.NONE },
                    }
                })
            );

            paragraflar.push(new Paragraph({ text: "", spacing: { after: 15 } }));
        });

        return paragraflar;
    }

    const anaTablo = new Table({
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        children: sutunIcerigiUret(solBlok),
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }
                    }),
                    new TableCell({
                        children: sutunIcerigiUret(sagBlok),
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }
                    })
                ]
            })
        ],
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE } }
    });

    const doc = new Document({
        sections: [{
            properties: {
                page: {
                    margin: { top: sayfaMargin, bottom: sayfaMargin, left: sayfaMargin, right: sayfaMargin }
                }
            },
            children: [
                new Paragraph({
                    children: [
                        new TextRun({ text: "ÜSTÜNBUS TURİZM - RESMİ GÜZERGAH BİNİŞ VE DURAK LİSTESİ", bold: true, size: 18, color: "0f172a" })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 20 }
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: `Tur: ${turAdi} (${aktifSayfa})  |  `, bold: true, size: 13 }),
                        new TextRun({ text: `Tarih: ${hareketTarihi} ${hareketSaati}  |  `, size: 13 }),
                        new TextRun({ text: `Güzergah: Mersin ➔ Tarsus ➔ Adana  |  `, size: 13 }),
                        new TextRun({ text: `Yolcu: ${toplamYolcu}`, bold: true, color: "16a34a", size: 13 })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 50 }
                }),
                anaTablo,
                new Paragraph({
                    children: [
                        new TextRun({ text: "* Lütfen misafirleri yalnızca teyit edilen durak noktalarından alınız. İyi yolculuklar dileriz!", italics: true, size: 11, color: "64748b" })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 35 }
                })
            ]
        }]
    });

    try {
        const blob = await Packer.toBlob(doc);
        const dosyaIsmi = `${turAdi.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ]/g, "_")}_Resmi_Durak_Listesi.docx`;

        // FileSaver yüklüyse onu kullan, değilse tarayıcı indirme tetikle (Fallback)
        if (typeof window.saveAs === "function") {
            window.saveAs(blob, dosyaIsmi);
        } else {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = dosyaIsmi;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        }
    } catch (e) {
        console.error("DOCX İndirme Hatası:", e);
        alert("Word belgesi oluşturulurken hata oluştu: " + e.message);
    }
}

/* ============================================================
   ACENTE-REHBER SÖZLEŞME MODÜLÜ
   ============================================================ */
const TABAN_UCRETLER = {
    gunluk: 5566,
    paket: 6708,
    transfer: 2790
};

const SOZLESME_API_BASE = YKES_API_BASE; // aynı Vercel köprüsü

let guvenlikKilidiAcik = false;
let aktifSeciliGece = 0;
let aktifHesaplananGunSayisi = 1;
let cikisBildirimZamanlayici = null;

// Şifre girilmediğinde görünen maskeli boş şablon
let REHBER_HAVUZU = {
    selcuk_ustun: {
        adSoyad: "SELÇUK ÜSTÜN",
        tur: "bolgesel",
        tcKimlik: "***********",
        ruhsatNo: "*****",
        sicilNo: "**-****",
        bolgeler: ["İÇ ANADOLU", "KARADENİZ", "DOĞU ANADOLU", "GÜNEYDOĞU ANADOLU"],
        diller: "TR(TÜRKÇE)",
        adres: "********************",
        telefon: "05** *** ** **",
        eposta: "selcukustun@yahoo.com",
        oda: "ANRO"
    },
    mustafa_postlu: {
        adSoyad: "MUSTAFA POSTLU",
        tur: "bolgesel",
        tcKimlik: "***********",
        ruhsatNo: "*****",
        sicilNo: "****",
        bolgeler: ["MARMARA", "EGE", "AKDENİZ", "KARADENİZ", "İÇ ANADOLU"],
        diller: "TR(TÜRKÇE)",
        adres: "İSTANBUL",
        telefon: "05** *** ** **",
        eposta: "mustafapostlu@gmail.com",
        oda: "İRO"
    },
    berkan_yildirim: {
        adSoyad: "BERKAN YILDIRIM",
        tur: "ulkesel",
        tcKimlik: "***********",
        ruhsatNo: "******",
        sicilNo: "**-**-****",
        bolgeler: [],
        diller: "TR / İNG (TÜRKÇE - İNGİLİZCE)",
        adres: "ADANA",
        telefon: "05** *** ** **",
        eposta: "berkanyildirim@gmail.com",
        oda: "ADRO"
    }
};

const ILK_MASKELI_HAVUZ = JSON.parse(JSON.stringify(REHBER_HAVUZU));

// STANDART TUR PROGRAMI ŞABLONLARI
const STANDART_TURLAR = {
    kapadokya: {
        baslik: "KAPADOKYA TURU PROGRAMI",
        detay: "GÜVERCİNLİK VADİSİ, AŞK VADİSİ, YER ALTI ŞEHRİ, DERVENT VADİSİ, ONYX TAŞ ATÖLYESİ, PAŞABAĞLARI",
        gece: 0
    },
    ankara: {
        baslik: "ANKARA KÜLTÜR TURU PROGRAMI",
        detay: "KURTULUŞ SAVAŞI MÜZESİ (I. TBMM BİNASI), CUMHURİYET MÜZESİ (II. TBMM BİNASI), ETNOĞRAFYA MÜZESİ, ANITKABİR",
        gece: 0
    },
    mardin: {
        baslik: "MARDİN & MİDYAT KÜLTÜR TURU",
        detay: "MİDYAT KONUKEVİ (SILA KONAĞI), TARİHİ SOKAKLAR, TELKARİCİLER ÇARŞISI, DEYRULZAFARAN MANASTIRI VEYA MOR GABRİEL MANASTIRI, KASIMİYE MEDRESESİ, ESKİ MARDİN EVLERİ, TARİHİ ULU CAMİİ",
        gece: 0
    },
    gaziantep: {
        baslik: "GAZİANTEP KÜLTÜR VE LEZZET TURU",
        detay: "GAZİANTEP HAYVANAT BAHÇESİ, ZEUGMA MOZAİK MÜZESİ , PANORAMA 25 ARALIK MÜZESİ, TARİHİ BAKIRCILAR ÇARŞISI VE ALMECİ PAZARI",
        gece: 0
    },
    eskisehir: {
        baslik: "ESKİŞEHİR KÜLTÜR TURU PROGRAMI",
        detay: "TARİHİ ODUNPAZARI EVLERİ, KURŞUNLU KÜLLİYESİ VE CAM ATÖLYELERİ, YILMAZ BÜYÜKERŞEN BALMUMU HEYKELLER MÜZESİ, PORSUK ÇAYI TEKNE TURU, SAZOVA PARKI (MASAL ŞATOSU)",
        gece: 0
    },
    sanliurfa: {
        baslik: "ŞANLIURFA & GÖBEKLİTEPE TURU",
        detay: "GÖBEKLİTEPE ÖREN YERİ, BALIKLIGÖL (HALİL-ÜR RAHMAN), AYN ZELİHA GÖLÜ, RIZVANİYE CAMİİ, ŞANLIURFA ARKEOLOJİ MÜZESİ, TARİHİ KAPALI ÇARŞI VE GÜMRÜK HANI",
        gece: 0
    }
};

function hizliTurUygula(turKey) {
    const tur = STANDART_TURLAR[turKey];
    if (!tur) return;

    document.getElementById("form_turBaslik").value = tur.baslik;
    document.getElementById("form_programDetay").value = tur.detay;

    // Buton stillerini güncelle
    document.querySelectorAll("#sozlesmeCard .hizli-btn-grup .hizli-btn").forEach(b => {
        if (b.id && b.id.startsWith("btnTur_")) b.classList.remove("active");
    });
    const aktifBtn = document.getElementById(`btnTur_${turKey}`);
    if (aktifBtn) aktifBtn.classList.add("active");

    turSuresiSec(tur.gece);
}

function sozlesmeyiYazdir() {
    const secilenMod = document.getElementById("sel_rehberMod").value;
    
    if (secilenMod !== "manuel" && !guvenlikKilidiAcik) {
        alert("⚠️ Kişisel veriler kilitli, yazdıramazsın!\nLütfen önce yönetici şifresini girip kilidi açın veya 'Manuel Rehber Gir' modunu kullanın.");
        document.getElementById("authPassword")?.focus();
        return;
    }

    // Sadece sözleşme sayfaları yazdırılsın (style.css içindeki body.sozlesme-yazdir kuralları)
    document.body.classList.add("sozlesme-yazdir");
    const yazdirmaTemizle = () => {
        document.body.classList.remove("sozlesme-yazdir");
        window.removeEventListener("afterprint", yazdirmaTemizle);
    };
    window.addEventListener("afterprint", yazdirmaTemizle);
    window.print();
}

async function verileriGuvenliCoz() {
    const sifreInput = document.getElementById("authPassword");
    const btn = document.getElementById("btnAuthGiris");
    const pass = sifreInput.value.trim();

    if (!pass) {
        sifreInput.focus();
        return;
    }

    btn.disabled = true;
    btn.className = "btn-main btn-orange";
    btn.innerHTML = `<span class="spinner"></span> Kontrol Ediliyor...`;

    try {
        const res = await fetch(`${SOZLESME_API_BASE}/api/rehber-bilgisi`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${pass}`
            }
        });

        if (res.status === 401) {
            await new Promise(r => setTimeout(r, 600));
            btn.className = "btn-main btn-danger-anim";
            btn.textContent = "❌ Hatalı Şifre!";
            sifreInput.value = "";

            await new Promise(r => setTimeout(r, 1400));
            btn.className = "btn-main btn-orange";
            btn.innerHTML = "🔓 Kilidi Aç";
            btn.disabled = false;
            sifreInput.focus();
            return;
        }

        if (!res.ok) {
            throw new Error("Sunucuya bağlanılamadı (" + res.status + ")");
        }

        const data = await res.json();
        if (data.success && data.rehberler) {
            await new Promise(r => setTimeout(r, 600));
            btn.className = "btn-main btn-success-anim";
            btn.innerHTML = "✅ Giriş Onaylandı";

            await new Promise(r => setTimeout(r, 900));

            REHBER_HAVUZU = data.rehberler;
            guvenlikKilidiAcik = true;

            if (cikisBildirimZamanlayici) clearTimeout(cikisBildirimZamanlayici);
            const metinEl = document.getElementById("kilitDurumuMetin");
            metinEl.innerText = "Kişisel Veri Kilidi Açık 🔓";
            metinEl.style.color = "#16a34a";
            sifreInput.style.display = "none";
            btn.style.display = "none";

            document.getElementById("btnAuthCikis").style.display = "inline-flex";

            rehberSecimiDegisti();
        } else {
            throw new Error("Geçersiz veri");
        }

    } catch (err) {
        btn.className = "btn-main btn-danger-anim";
        btn.textContent = "❌ Sunucu Bağlantı Hatası!";
        await new Promise(r => setTimeout(r, 1500));
        btn.className = "btn-main btn-orange";
        btn.innerHTML = "🔓 Kilidi Aç";
        btn.disabled = false;
        console.error(err);
    }
}

function guvenliOturumuKapat() {
    guvenlikKilidiAcik = false;
    REHBER_HAVUZU = JSON.parse(JSON.stringify(ILK_MASKELI_HAVUZ));

    const metinEl = document.getElementById("kilitDurumuMetin");
    metinEl.innerText = "🔒 Oturum başarıyla kapatıldı. Tüm kişisel veriler yeniden kilitlendi.";
    metinEl.style.color = "#92400e";

    if (cikisBildirimZamanlayici) clearTimeout(cikisBildirimZamanlayici);
    cikisBildirimZamanlayici = setTimeout(() => {
        metinEl.innerText = "Hassas Veriler Kilitli 🔒";
        metinEl.style.color = "#92400e";
    }, 5000);

    const sifreInput = document.getElementById("authPassword");
    sifreInput.value = "";
    sifreInput.style.display = "inline-block";

    const btnGiris = document.getElementById("btnAuthGiris");
    btnGiris.className = "btn-main btn-orange";
    btnGiris.innerHTML = "🔓 Kilidi Aç";
    btnGiris.disabled = false;
    btnGiris.style.display = "inline-flex";

    document.getElementById("btnAuthCikis").style.display = "none";

    rehberSecimiDegisti();
}

function rehberSecimiDegisti(kullaniciSecti = false) {
    const secilenMod = document.getElementById("sel_rehberMod").value;

    if (secilenMod === "manuel") {
        document.getElementById("in_rehberAd").value = "";
        document.getElementById("in_rehberTc").value = "";
        document.getElementById("in_rehberRuhsat").value = "";
        document.getElementById("in_rehberSicil").value = "";
        document.getElementById("in_rehberDil").value = "TR(TÜRKÇE)";
        document.getElementById("in_rehberAdres").value = "";
        document.getElementById("in_rehberTel").value = "";
        document.getElementById("in_rehberEposta").value = "";
        document.getElementById("in_rehberOda").selectedIndex = 0;
        document.getElementById("sel_rehberTuru").value = "bolgesel";

        document.querySelectorAll("#bolgeSecimAlani input[type='checkbox']").forEach(cb => {
            cb.checked = false;
        });

        // Kullanıcı "Manuel Rehber" seçtiyse tur başlığı ve gezilecek yerler de boşalsın
        // (kilit aç/kapat gibi otomatik çağrılarda kullanıcının yazdığı tur bilgisi silinmez)
        if (kullaniciSecti) {
            document.getElementById("form_turBaslik").value = "";
            document.getElementById("form_programDetay").value = "";
            document.querySelectorAll("#sozlesmeCard .hizli-btn-grup .hizli-btn").forEach(b => {
                if (b.id && b.id.startsWith("btnTur_")) b.classList.remove("active");
            });
        }

        rehberTuruDegisti();
        dokumanaYansit();
        document.getElementById("in_rehberAd").focus();
        return;
    }

    const profil = REHBER_HAVUZU[secilenMod];
    if (profil) {
        document.getElementById("in_rehberAd").value = profil.adSoyad;
        document.getElementById("in_rehberTc").value = profil.tcKimlik;
        document.getElementById("in_rehberRuhsat").value = profil.ruhsatNo;
        document.getElementById("in_rehberSicil").value = profil.sicilNo;
        document.getElementById("in_rehberDil").value = profil.diller;
        document.getElementById("in_rehberAdres").value = profil.adres;
        document.getElementById("in_rehberTel").value = profil.telefon;
        document.getElementById("in_rehberEposta").value = profil.eposta;
        document.getElementById("in_rehberOda").value = profil.oda;
        document.getElementById("sel_rehberTuru").value = profil.tur;

        const checkBoxes = document.querySelectorAll("#bolgeSecimAlani input[type='checkbox']");
        checkBoxes.forEach(cb => {
            cb.checked = profil.bolgeler.includes(cb.value);
        });

        rehberTuruDegisti();
    }
}

function bolgeSecimiDegisti() {
    const kutular = Array.from(document.querySelectorAll("#bolgeSecimAlani input[type='checkbox']"));
    const hepsiSecili = kutular.length === 7 && kutular.every(cb => cb.checked);

    if (hepsiSecili) {
        // 7 bölgenin tamamı seçildiyse rehber otomatik olarak Ülkesel olur
        document.getElementById("sel_rehberTuru").value = "ulkesel";
        rehberTuruDegisti();
        return;
    }
    dokumanaYansit();
}

function rehberTuruDegisti() {
    const tur = document.getElementById("sel_rehberTuru").value;
    const bolgeAlani = document.getElementById("bolgeSecimAlani");

    if (tur === "ulkesel") {
        bolgeAlani.style.display = "none";
    } else {
        bolgeAlani.style.display = "block";
    }
    dokumanaYansit();
}

function formatTarihTR(isoStr) {
    if (!isoStr) return "";
    const p = isoStr.split("-");
    return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : isoStr;
}

function sozlesmeParaFormatla(sayi) {
    return new Intl.NumberFormat('tr-TR').format(sayi) + " TL";
}

function toplamUcretiHesapla() {
    const yevmiye = parseFloat(document.getElementById("form_gunlukYevmiye").value) || 0;
    const toplamTutar = yevmiye * aktifHesaplananGunSayisi;
    document.getElementById("form_toplamUcret").value = toplamTutar;
    dokumanaYansit();
}

function yevmiyeDegisti() {
    toplamUcretiHesapla();
}

function toplamUcretManuelDegisti() {
    const toplamTutar = parseFloat(document.getElementById("form_toplamUcret").value) || 0;
    const yeniYevmiye = Math.round(toplamTutar / (aktifHesaplananGunSayisi || 1));
    document.getElementById("form_gunlukYevmiye").value = yeniYevmiye;
    dokumanaYansit();
}

function hesaplaVeUygulaHizmetTuru(geceFarki) {
    const select = document.getElementById("form_hizmetTuru");

    if (geceFarki <= 0) {
        aktifHesaplananGunSayisi = 1;
        select.value = "gunluk";
        document.getElementById("form_gunlukYevmiye").value = TABAN_UCRETLER.gunluk;
    } else {
        aktifHesaplananGunSayisi = geceFarki + 1;
        select.value = "paket";
        document.getElementById("form_gunlukYevmiye").value = TABAN_UCRETLER.paket;
    }

    document.getElementById("form_gunSayisiGosterge").value = `${aktifHesaplananGunSayisi} Gün`;

    [0, 1, 2, 3].forEach(g => {
        const btn = document.getElementById(`btnSure${g}`);
        if (btn) btn.classList.toggle("active", g === geceFarki);
    });

    toplamUcretiHesapla();
}

function turSuresiSec(geceSayisi) {
    aktifSeciliGece = geceSayisi;
    const baslangicStr = document.getElementById("form_turBaslangic").value;
    if (!baslangicStr) {
        hesaplaVeUygulaHizmetTuru(aktifSeciliGece);
        return;
    }

    const baslangicDate = new Date(baslangicStr);
    const bitisDate = new Date(baslangicDate);
    bitisDate.setDate(bitisDate.getDate() + aktifSeciliGece);

    document.getElementById("form_turBitis").value = bitisDate.toISOString().split("T")[0];
    hesaplaVeUygulaHizmetTuru(aktifSeciliGece);
}

function turTarihiDegisti() {
    const baslangicStr = document.getElementById("form_turBaslangic").value;
    if (!baslangicStr) {
        dokumanaYansit();
        return;
    }

    const baslangicDate = new Date(baslangicStr);
    const bitisDate = new Date(baslangicDate);
    bitisDate.setDate(bitisDate.getDate() + aktifSeciliGece);

    document.getElementById("form_turBitis").value = bitisDate.toISOString().split("T")[0];
    hesaplaVeUygulaHizmetTuru(aktifSeciliGece);
}

function turBitisTarihiDegisti() {
    const baslangicStr = document.getElementById("form_turBaslangic").value;
    const bitisStr = document.getElementById("form_turBitis").value;
    if (!baslangicStr || !bitisStr) {
        dokumanaYansit();
        return;
    }

    const d1 = new Date(baslangicStr);
    const d2 = new Date(bitisStr);
    const farkGun = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    aktifSeciliGece = farkGun > 0 ? farkGun : 0;

    hesaplaVeUygulaHizmetTuru(aktifSeciliGece);
}

function hizmetTuruManuelDegisti() {
    const tur = document.getElementById("form_hizmetTuru").value;
    document.getElementById("form_gunlukYevmiye").value = TABAN_UCRETLER[tur] || 5566;
    toplamUcretiHesapla();
}

function dokumanaYansit() {
    const secilenMod = document.getElementById("sel_rehberMod").value;
    const manuelMi = (secilenMod === "manuel");

    const inAd = document.getElementById("in_rehberAd").value.trim();
    const inTc = document.getElementById("in_rehberTc").value.trim();
    const inRuhsat = document.getElementById("in_rehberRuhsat").value.trim();
    const inSicil = document.getElementById("in_rehberSicil").value.trim();
    const inDil = document.getElementById("in_rehberDil").value.trim();
    const inAdres = document.getElementById("in_rehberAdres").value.trim();
    const inTel = document.getElementById("in_rehberTel").value.trim();
    const inEposta = document.getElementById("in_rehberEposta").value.trim();
    const inOda = document.getElementById("in_rehberOda").value;

    // Boşsa tire koyma, boş bırak
    if (manuelMi || guvenlikKilidiAcik) {
        document.getElementById("doc_rehberAd").innerText = inAd;
        document.getElementById("doc_sigRehberAd").innerText = inAd;
        document.getElementById("doc_rehberTc").innerText = inTc;
        document.getElementById("doc_rehberRuhsat").innerText = inRuhsat;
        document.getElementById("doc_rehberSicil").innerText = inSicil;
        document.getElementById("doc_rehberDil").innerText = inDil;
        document.getElementById("doc_rehberAdres").innerText = inAdres;
        document.getElementById("doc_rehberTel").innerText = inTel;
        document.getElementById("doc_rehberEposta").innerText = inEposta;
    } else {
        // Şifre girilmemiş hazır profil ise maskeli tut
        document.getElementById("doc_rehberAd").innerText = inAd;
        document.getElementById("doc_sigRehberAd").innerText = inAd;
        document.getElementById("doc_rehberTc").innerText = inTc || "***********";
        document.getElementById("doc_rehberRuhsat").innerText = inRuhsat || "*****";
        document.getElementById("doc_rehberSicil").innerText = inSicil || "**-****";
        document.getElementById("doc_rehberDil").innerText = inDil;
        document.getElementById("doc_rehberAdres").innerText = inAdres || "********************";
        document.getElementById("doc_rehberTel").innerText = inTel || "05** *** ** **";
        document.getElementById("doc_rehberEposta").innerText = inEposta || "***@***.com";
    }

    document.getElementById("doc_rehberOda").innerText = inOda;

    const rehberTuru = document.getElementById("sel_rehberTuru").value;
    if (rehberTuru === "ulkesel") {
        document.getElementById("doc_rehberBolge").innerText = "ÜLKESEL REHBER";
    } else {
        const seciliBolgeler = [];
        document.querySelectorAll("#bolgeSecimAlani input[type='checkbox']:checked").forEach(cb => {
            seciliBolgeler.push(cb.value);
        });
        document.getElementById("doc_rehberBolge").innerText = seciliBolgeler.length > 0
            ? `BÖLGESEL (${seciliBolgeler.join(", ")})`
            : "";
    }

    // Tarihlerin ikisi de boşsa sözleşmede tarih alanı boş kalır
    const baslangic = formatTarihTR(document.getElementById("form_turBaslangic").value);
    const bitis = formatTarihTR(document.getElementById("form_turBitis").value);
    document.getElementById("doc_turTarih").innerText = (!baslangic && !bitis)
        ? ""
        : `${baslangic || bitis} - ${bitis || baslangic}`;

    document.getElementById("doc_kisiSayisi").innerText = document.getElementById("form_kisiSayisi").value || "46";
    document.getElementById("doc_turBaslik").innerText = document.getElementById("form_turBaslik").value;
    document.getElementById("doc_dil").innerText = document.getElementById("form_dil").value;

    const toplamUcret = parseFloat(document.getElementById("form_toplamUcret").value) || 0;
    const toplamMetin = sozlesmeParaFormatla(toplamUcret);
    const secilenHizmet = document.getElementById("form_hizmetTuru").value;
    const adetStr = `${aktifHesaplananGunSayisi}`;

    ["transfer", "gece", "gunluk", "paket", "yurtdisi"].forEach(tur => {
        const cellCnt = document.getElementById(`cell_cnt_${tur}`);
        const cellFee = document.getElementById(`cell_fee_${tur}`);
        if (cellCnt) cellCnt.innerHTML = "";
        if (cellFee) cellFee.innerText = "";
    });

    if (secilenHizmet === "gunluk") {
        document.getElementById("cell_cnt_gunluk").innerText = adetStr;
        document.getElementById("cell_fee_gunluk").innerText = toplamMetin;
    } else if (secilenHizmet === "paket") {
        document.getElementById("cell_cnt_paket").innerText = adetStr;
        document.getElementById("cell_fee_paket").innerText = toplamMetin;
    } else if (secilenHizmet === "transfer") {
        document.getElementById("cell_cnt_transfer").innerText = adetStr;
        document.getElementById("cell_fee_transfer").innerText = toplamMetin;
    }

    document.getElementById("cell_cnt_toplam").innerText = adetStr;
    document.getElementById("cell_fee_toplam").innerText = toplamMetin;
    document.getElementById("doc_toplamUcret").innerText = toplamMetin;

    const imzaTarih = formatTarihTR(document.getElementById("form_sozlesmeTarih").value) || "26.10.2026";
    document.getElementById("doc_imzaTarih").innerText = imzaTarih;

    const detay = document.getElementById("form_programDetay").value.trim();
    const virgulIndex = detay.lastIndexOf(",", 75);
    if (virgulIndex > 20 && detay.length > 70) {
        document.getElementById("doc_programSatir1").innerText = detay.substring(0, virgulIndex + 1);
        document.getElementById("doc_programSatir2").innerText = detay.substring(virgulIndex + 1).trim();
    } else {
        document.getElementById("doc_programSatir1").innerText = detay;
        document.getElementById("doc_programSatir2").innerText = "";
    }
}

window.addEventListener("DOMContentLoaded", () => {
    const bugun = new Date().toISOString().split("T")[0];
    document.getElementById("form_sozlesmeTarih").value = bugun;
    document.getElementById("form_turBaslangic").value = bugun;
    document.getElementById("form_turBitis").value = bugun;

    rehberSecimiDegisti();
    hesaplaVeUygulaHizmetTuru(0);
    dokumanaYansit();
});

/* ============================================================
   ARAÇ KİRA SÖZLEŞMESİ MODÜLÜ
   ============================================================ */
(function () {
    const AK_OPT_SRC = ["SRC-1 (Uluslararası/Yurtiçi Yolcu)", "SRC-2 (Yurtiçi Yolcu)", "SRC-1 & SRC-2"];
    const AK_OPT_FUEL = [["ACENTA'ya ait", "ACENTA'ya Ait (Standart)"], ["müşteriye ait", "Müşteriye Ait"], ["TAŞIMACI'ya ait", "Taşımacıya Ait"]];
    // [id, etiket, tip, ek ayarlar]  (w2: tam satır, ro: salt okunur, v: varsayılan, ph: placeholder)
    const AK_FORM = [
        ["Acenta & Şirket Bilgileri", [
            ["corp", "Ticari Ünvan (Şirket)", "text", { w2: 1, ro: 1, v: "Öz Üstüner Turizm Taş. Gayr. Dan. Tar. Akar. San. Ve Tic. Ltd. Şti." }],
            ["agency", "Acenta Markası", "text", { ro: 1, v: "Öz Üstünbus Turizm ve Seyahat Acentası" }],
            ["tursab", "TÜRSAB Belge No", "text", { ro: 1, v: "A-12982" }],
            ["rep", "Yetkili Temsilci", "text", { v: "EMİN ÜSTÜN" }],
            ["aphone", "Acenta Telefon (Sabit)", "text", { ro: 1, v: "0850 532 80 00 & 0532 560 89 19" }],
            ["aaddr", "Acenta Resmi Adresi", "text", { w2: 1, ro: 1, v: "Şehitler Tepesi Mah. 3631 Sk. Kılınç Apt. No:5A Tarsus / MERSİN" }]]],
        ["Taşımacı (Firma / Şahıs)", [
            ["carrier", "Taşımacı Ad Soyad / Şirket Unvanı", "text", { w2: 1, ph: "Örn: Akdeniz Turizm Taşımacılık Ltd. Şti. veya Ad Soyad" }],
            ["cid", "TC No / Vergi No", "text", { ph: "TC / Vergi No" }],
            ["cphone", "İletişim Telefonu", "tel", { ph: "0 (5xx) xxx xx xx" }],
            ["caddr", "Tebligat Adresi", "text", { w2: 1, ph: "Açık adres, İlçe / İl" }]]],
        ["Otobüs ve Görevli Şoför", [
            ["plate", "Otobüs Plakası", "text", { ph: "33 TUR 01", up: 1 }],
            ["cap", "Koltuk Kapasitesi", "text", { ph: "46 + 1" }],
            ["brand", "Marka / Model", "text", { w2: 1, ph: "Mercedes Travego 15 SHD" }],
            ["driver", "Görevli Şoför Adı Soyadı", "text", { ph: "Şoför Adı Soyadı" }],
            ["dphone", "Şoför Cep Telefonu", "tel", { ph: "0 (5xx) xxx xx xx" }],
            ["src", "SRC Belgesi", "select", { opts: AK_OPT_SRC, v: AK_OPT_SRC[1] }],
            ["asst", "Yedek Şoför / Muavin", "text", { ph: "Yedek şoför adı (Opsiyonel)" }]]],
        ["Güzergah & Tarihler", [
            ["origin", "Kalkış Yeri & Buluşma Noktası", "text", { w2: 1, ph: "Örn: Mersin Tevfik Sırrı Gür Meydanı" }],
            ["dest", "Varış / Tur Programı", "text", { w2: 1, ph: "Örn: Kapadokya - Ürgüp - Göreme - Mersin" }],
            ["sdate", "Başlangıç Tarihi", "date", {}], ["stime", "Başlangıç Saati", "time", { v: "07:00" }],
            ["edate", "Bitiş Tarihi", "date", {}], ["etime", "Bitiş Saati", "time", { v: "21:00" }]]],
        ["Kira Bedeli & Ödeme Koşulları", [
            ["price", "Toplam Kira Bedeli (TL)", "number", { ph: "Örn: 45000", price: 1 }],
            ["words", "Yazı İle Tutar (Otomatik)", "text", { ph: "Otomatik yazılır" }],
            ["pay", "Ödeme & Mahsup Esası", "text", { ro: 1, v: "Kartla Akaryakıt + Havale / Nakit" }],
            ["fuel", "Seyir Giderleri (Madde 3.4)", "select", { opts: AK_OPT_FUEL, v: AK_OPT_FUEL[0][0] }],
            ["iban", "Taşımacı IBAN / Banka Hesabı", "text", { w2: 1, ph: "TR.. ...." }]]]
    ];

    let canvas = null, ctx = null, drawing = false, lx = 0, ly = 0, hazir = false;
    const $ = id => document.getElementById("ak_" + id);
    const D = id => document.getElementById("akd_" + id);
    const val = id => ($(id).value || "").trim();

    function formuKur() {
        document.getElementById("ak-form").innerHTML = AK_FORM.map((s, i) =>
            `<div class="ak-sec"><h3><b>${i + 1}</b>${s[0]}</h3><div class="ak-f">` +
            s[1].map(([id, lab, tip, o]) => {
                const h = o.price ? 'oninput="akFiyat()"' : (tip === "select" ? 'onchange="akGuncelle()"' : 'oninput="akGuncelle()"');
                const at = `id="ak_${id}" ${o.ro ? "readonly" : h}` + (o.up ? ' style="text-transform:uppercase;font-weight:700"' : "");
                const alan = tip === "select"
                    ? `<select ${at}>${o.opts.map(x => { const v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return `<option value="${v}"${v === o.v ? " selected" : ""}>${l}</option>`; }).join("")}</select>`
                    : `<input type="${tip}" ${at} ${o.ph ? `placeholder="${o.ph}"` : ""} ${o.v ? `value="${o.v}"` : ""} autocomplete="off">`;
                return `<div${o.w2 ? ' class="w2"' : ""}><label>${lab}</label>${alan}</div>`;
            }).join("") + `</div></div>`).join("");
    }

    function sayiYaziya(num) {
        if (!num || isNaN(num)) return "";
        const b = ["", "Bir", "İki", "Üç", "Dört", "Beş", "Altı", "Yedi", "Sekiz", "Dokuz"];
        const o = ["", "On", "Yirmi", "Otuz", "Kırk", "Elli", "Altmış", "Yetmiş", "Seksen", "Doksan"];
        const bas = ["", "Bin", "Milyon", "Milyar"];
        let n = Math.floor(Math.abs(num));
        if (n === 0) return "Sıfır Türk Lirası";
        const grup = v => {
            const y = Math.floor(v / 100), on = Math.floor((v % 100) / 10), bi = v % 10;
            return ((y > 0 ? (y === 1 ? "" : b[y] + " ") + "Yüz " : "") + (on ? o[on] + " " : "") + (bi ? b[bi] + " " : "")).trim();
        };
        const p = []; let i = 0;
        while (n > 0) {
            const g = n % 1000;
            if (g > 0) p.unshift(i === 1 && g === 1 ? "Bin" : (grup(g) + (bas[i] ? " " + bas[i] : "")).trim());
            n = Math.floor(n / 1000); i++;
        }
        return p.join(" ") + " Türk Lirası";
    }

    const trTarih = s => { const p = (s || "").split("-"); return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : "...../...../20.."; };

    function varsayilanTarihler() {
        const t = new Date(), n = new Date(); n.setDate(t.getDate() + 2);
        $("sdate").value = t.toISOString().split("T")[0];
        $("edate").value = n.toISOString().split("T")[0];
    }

    // Sayfaya dinamik sığdırma: yazı boyutu A4'e sığan en büyük değere ayarlanır, önizleme genişliğe göre ölçeklenir
    let fitBekle = 0;
    function fitNow() {
        const p = document.getElementById("ak-paper"), w = p && p.parentElement;
        if (!p || !w || !w.clientWidth) return;
        let lo = 5, hi = 11;
        for (let i = 0; i < 12; i++) {
            const m = (lo + hi) / 2;
            p.style.setProperty("--akfs", m + "pt");
            if (p.scrollHeight > p.clientHeight + 1) hi = m; else lo = m;
        }
        p.style.setProperty("--akfs", lo + "pt");
        const s = Math.min(1, w.clientWidth / p.offsetWidth);
        p.style.transform = s < 1 ? `scale(${s})` : "";
        p.style.marginLeft = Math.max(0, (w.clientWidth - p.offsetWidth * s) / 2) + "px";
        w.style.height = (p.offsetHeight * s) + "px";
    }
    window.akFit = function () {
        cancelAnimationFrame(fitBekle);
        fitBekle = requestAnimationFrame(fitNow);
    };

    window.akGuncelle = function () {
        if (!hazir) return;
        D("sign_agent").textContent = val("rep") || "EMİN ÜSTÜN";
        const c = val("carrier");
        D("carrier").textContent = c || ".......................................................................................................";
        D("sign_carrier").textContent = c || "-";
        D("plate").textContent = val("plate") || "-";
        D("bus").textContent = `${val("brand") || "-"} / ${val("cap") ? val("cap") + " Kişilik" : "-"}`;
        D("driver").textContent = val("driver") || "-";
        const src = $("src").value;
        D("contact").textContent = `${val("dphone") || "-"} ${src ? "(" + src + ")" : ""}`;
        const a = val("asst");
        D("asst").textContent = a;
        D("asst_box").classList.toggle("hid", !a);
        D("route").textContent = `${val("origin") || "Kalkış Noktası"} ➔ ${val("dest") || "Varış/Tur Güzergahı"} (Hareket: ${$("stime").value})`;
        D("fuel").textContent = $("fuel").value;
        const cinfo = [
            "TC/Vergi No: " + (val("cid") || ".................."),
            "Tel: " + (val("cphone") || ".................."),
            "Adres: " + (val("caddr") || "..............................................")
        ];
        D("cinfo").textContent = " (" + cinfo.join(" - ") + ")";
        const pr = val("price"), w = val("words"), ib = val("iban");
        D("price").textContent = `${pr ? Number(pr).toLocaleString("tr-TR") : ".........."} TL (${w || "..................................................."})`;
        D("iban").textContent = ib ? ` (Taşımacı IBAN: ${ib})` : "";
        D("d1").textContent = trTarih($("sdate").value);
        D("d2").textContent = trTarih($("edate").value);
        akFit();
    };

    window.akFiyat = function () {
        const raw = $("price").value, n = parseFloat(raw);
        if (!isNaN(n) && n > 0) $("words").value = sayiYaziya(n);
        else if (!raw) $("words").value = "";
        akGuncelle();
    };

    window.akOrnek = function () {
        const s = (k, v) => { $(k).value = v; };
        s("carrier", "Terasus Turizm Taş. Oto. İnş. Bilg. Prog. Faal. İth. Ve İhr. San. Ve Tic. Ltd. Şti. - Selçuk Üstün"); s("cid", "8391193039");
        s("cphone", "0 (505) 842 33 33"); s("caddr", "Şehitmustafa Mah. Şehit Cengiz Topel Cad. İçelli Pasajı No:11/103 Tarsus / MERSİN");
        s("plate", "33 EU 101"); s("brand", "Mercedes-Benz Travego 15 SHD"); s("cap", "46 + 1 Kişilik");
        s("driver", "Mehmet Göze"); s("dphone", "0 (533) 352 34 73"); s("src", "SRC-2 (Yurtiçi Yolcu)"); s("asst", "Veis Eren");
        s("origin", "Tarsus Kleopatra Kapısı Önü (06:30 Hareket)");
        s("dest", "Tarsus ➔ Pozantı ➔ Niğde ➔ Kapadokya (Ürgüp-Göreme-Avanos) ➔ Tarsus");
        s("price", "48500"); s("iban", "TR03 0011 1000 0000 0164 5934 49"); s("fuel", "ACENTA'ya ait");
        varsayilanTarihler(); akFiyat();
    };

    window.akTemizle = function () {
        ["carrier", "cid", "cphone", "caddr", "plate", "brand", "cap", "driver", "dphone", "asst", "origin", "dest", "price", "words", "iban"].forEach(k => { $(k).value = ""; });
        $("src").value = "SRC-2 (Yurtiçi Yolcu)"; $("fuel").value = "ACENTA'ya ait";
        akImzaTemizle(); varsayilanTarihler(); akGuncelle();
    };

    window.akYazdir = function () {
        fitNow();
        document.body.classList.add("arackira-yazdir");
        const temizle = () => { document.body.classList.remove("arackira-yazdir"); window.removeEventListener("afterprint", temizle); };
        window.addEventListener("afterprint", temizle);
        window.print();
    };

    function imzaKur() {
        canvas = document.getElementById("ak-pad");
        ctx = canvas.getContext("2d");
        const boyutla = () => {
            if (!canvas.offsetWidth) return;
            const r = Math.max(window.devicePixelRatio || 1, 1);
            canvas.width = canvas.offsetWidth * r; canvas.height = canvas.offsetHeight * r;
            ctx.scale(r, r); ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.strokeStyle = "#0f172a";
        };
        boyutla();
        window.addEventListener("resize", boyutla);
        const pos = e => {
            const rc = canvas.getBoundingClientRect(), t = e.touches ? e.touches[0] : e;
            return { x: t.clientX - rc.left, y: t.clientY - rc.top };
        };
        const basla = e => { drawing = true; const p = pos(e); lx = p.x; ly = p.y; };
        const ciz = e => {
            if (!drawing) return; e.preventDefault();
            const p = pos(e);
            ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(p.x, p.y); ctx.stroke();
            lx = p.x; ly = p.y;
        };
        const bitir = () => {
            if (!drawing) return; drawing = false;
            const im = D("sig"); im.src = canvas.toDataURL("image/png"); im.classList.remove("hid");
        };
        canvas.addEventListener("mousedown", basla); canvas.addEventListener("mousemove", ciz);
        window.addEventListener("mouseup", bitir);
        canvas.addEventListener("touchstart", basla, { passive: false });
        canvas.addEventListener("touchmove", ciz, { passive: false });
        window.addEventListener("touchend", bitir);
    }

    window.akImzaTemizle = function () {
        if (!ctx || !canvas) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const im = D("sig"); im.src = ""; im.classList.add("hid");
    };

    // Sekme açıldığında çağrılır (tuval görünür olduğunda ölçülebilsin diye ilk açılışta kurulur)
    window.aracKiraInit = function () {
        if (!hazir) { formuKur(); hazir = true; varsayilanTarihler(); imzaKur(); window.addEventListener("resize", akFit); }
        akGuncelle();
    };
})();

/* ============================================================
   TUR PROGRAMI OLUŞTURUCU MODÜLÜ
   ============================================================ */
// Logo Önbelleği (Tek sefer decode edilip bellekte tutulur, baskı önizlemesinde sayfa geçişlerini hızlandırır)
const CACHED_LOGOS = {
    ustunbus: "icons/ustunbuslogo.png",
    tursab: "icons/tursab-logo.png"
};

function preloadAndCacheLogos() {
    const cacheOne = (key, src, maxH) => {
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const scale = Math.min(1, maxH / img.height);
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                CACHED_LOGOS[key] = canvas.toDataURL("image/png");
                renderPages();
            } catch (e) {
                // file:// protokolünde canvas taint olursa orijinal yolu koru
            }
        };
        img.src = src;
    };
    cacheOne("ustunbus", "icons/ustunbuslogo.png", 140);
    cacheOne("tursab", "icons/tursab-logo.png", 130);
}

// Hazır Tur Şablonları Veritabanı
const PRESET_TEMPLATES = {
    ankara_eskisehir: {
        title: "ANKARA - ESKİŞEHİR TURU",
        days: [
            {
                label: "1. GÜN",
                stops: [
                    "Anıtkabir",
                    "I. TBMM (Kurtuluş Savaşı Müzesi)",
                    "II. TBMM (Cumhuriyet Müzesi)",
                    "Öğle Yemeği",
                    "Etnografya Müzesi",
                    "Otele Geçiş"
                ]
            },
            {
                label: "2. GÜN",
                stops: [
                    "Odunpazarı Evleri & Kurşunlu Külliyesi",
                    "Balmumu Heykel Müzesi",
                    "Öğle Yemeği",
                    "Sazova Parkı Masal Şatosu",
                    "Porsuk Çayı Serbest Zaman"
                ]
            }
        ],
        included: [
            "Konforlu Ulaşım",
            "Profesyonel Rehberlik",
            "Zorunlu Koltuk Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Müze Giriş Ücretleri",
            "Öğle Yemekleri",
            "Kişisel Harcamalar",
            "Otel Ücreti (Grup Kendi Otel İmkanını Sağlayacaktır.)"
        ]
    },

    dogu_karadeniz: {
        title: "4 GECE 5 GÜN - DOĞU KARADENİZ TURU (Boydan Boya Doya Doya Doğu Karadeniz)",
        days: [
            {
                label: "1. GÜN",
                stops: [
                    "Sümela Manastırı",
                    "Trabzon Atatürk Evi",
                    "Trabzon Ayasofya Camii",
                    "Çeçeva (Haremtepe) Çay Bahçeleri",
                    "Ayder Otele Geçiş, Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "2. GÜN",
                stops: [
                    "Ayder Yaylası & Gelin Tülü Şelalesi",
                    "Huser Sis Denizi (Bulut Denizi)",
                    "Fırtına Vadisi & Çinçiva Köprüsü",
                    "Zil Kale & Palovit Şelalesi",
                    "Zipline & Rafting & Salıncak Aktiviteleri",
                    "Rize Bezi Atölyesi",
                    "Otele Geçiş ve Akşam Yemeği"
                ]
            },
            {
                label: "3. GÜN",
                stops: [
                    "Borçka Karagöl",
                    "Batum: Poseidon Heykeli & Piazza Meydanı",
                    "Batum: St. Nicholas Kilisesi & Medea Anıtı",
                    "Batum: Ali ve Nino Heykeli & Tekne Turu (Ekstra)",
                    "Otele Yerleşme ve Akşam Yemeği"
                ]
            },
            {
                label: "4. GÜN",
                stops: [
                    "Çay Fabrikası",
                    "Uzungöl",
                    "Sürmene Bıçağı",
                    "Yöresel Lezzetler & Ürünler Mağazası",
                    "Ordu Teleferik",
                    "Otele Geçiş, Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "5. GÜN",
                stops: [
                    "Samsun: İlk Adım Anıtı, Bandırma Vapuru & Atatürk Heykeli",
                    "Trabzon Ekmeği Satış Noktası",
                    "Amasya Yalıboyu Evleri",
                    "Kral Kaya Mezarları",
                    "Ferhat ile Şirin Parkı"
                ]
            }
        ],
        included: [
            "Konforlu Ulaşım",
            "4 Gece Otelde Konaklama",
            "Otelde Alınan 4 Sabah Kahvaltısı ve 4 Akşam Yemeği",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Öğle Yemekleri",
            "Kişisel Harcamalar",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Minibüsler ile Yapılan Yayla ve Batum Transfer Ücretleri",
            "Batum Yurt Dışı Çıkış Harç Ücreti"
        ]
    },

    dogu_anadolu: {
        title: "3 GECE 4 GÜN - BÜYÜK DOĞU ANADOLU TURU (Boydan Boya Doya Doya Doğu Anadolu)",
        days: [
            {
                label: "1. GÜN - VAN",
                stops: [
                    "Ahlat Selçuklu Mezarlığı",
                    "Adır Adası & Akdamar Adası (Akdamar Kilisesi)",
                    "Van Kedi Evi",
                    "Van Kalesi (Panoramik)",
                    "Van Telkari Sanatı Atölyesi",
                    "Van'da Otele Geçiş, Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "2. GÜN - VAN - AĞRI - IĞDIR - KARS",
                stops: [
                    "Muradiye Şelalesi",
                    "Doğubayazıt & İshak Paşa Sarayı",
                    "Ağrı Dağı Panoramik Seyir",
                    "Iğdır Tuz Mağaraları",
                    "Kars'ta Otele Geçiş, Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "3. GÜN - KARS - SARIKAMIŞ - ERZURUM",
                stops: [
                    "Ani Harabeleri",
                    "Kümbet Camii (12 Havariler Kilisesi)",
                    "Kanlı Tabya & Kars Kalesi (Panoramik)",
                    "Sarıkamış Şehitlik Alanı ve Serbest Zaman",
                    "Erzurum'da Otele Geçiş, Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "4. GÜN - ERZURUM",
                stops: [
                    "Çifte Minareli Medrese & Üç Kümbetler",
                    "Erzurum Kalesi (Panoramik)",
                    "Taşhan (Rüstem Paşa Bedesteni) & Oltu Taşı Atölyeleri",
                    "Erzurum Merkez Gezisi & Meşhur Cağ Kebabı Molası (Ekstra)",
                    "Program Sonunda Dönüş Yolculuğu"
                ]
            }
        ],
        included: [
            "Lüks Turizm Araçları ile Ulaşım",
            "3 Gece Otel Konaklaması",
            "3 Sabah Kahvaltısı ve 3 Akşam Yemeği",
            "Profesyonel Rehberlik Hizmeti",
            "Araç İçi İkramlar ☕🍪",
            "Seyahat Sigortası & Çevre Gezileri"
        ],
        excluded: [
            "İlk Gün Sabah Kahvaltısı",
            "Öğle Yemekleri",
            "Tüm Müze ve Ören Yeri Giriş Ücretleri",
            "Akdamar Adası Tekne Ücreti",
            "Cağ Kebabı ve Ekstra Yiyecek-İçecekler",
            "Kişisel Harcamalar"
        ]
    },

    bati_karadeniz: {
        title: "BATI KARADENİZ TURU (1 Gece • 2 Gün)",
        days: [
            {
                label: "1. GÜN - SAFRANBOLU & AMASRA",
                stops: [
                    "Safranbolu: Safran Lokumlarının Tadımı ve Alışveriş",
                    "Eski Safranbolu Sokakları",
                    "Amasra: Amastris Kalesi",
                    "Çekiciler Çarşısı'nda Serbest Zaman",
                    "Tarihi Kemere Köprüsü",
                    "4★ Devrek Otel Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "2. GÜN - BOLU",
                stops: [
                    "Yedigöller Milli Parkı",
                    "Gölcük Gölü",
                    "Mersin’e Dönüş Yolculuğu"
                ]
            }
        ],
        included: [
            "Lüks Araçlarla Ulaşım",
            "Araçta Sıcak & Soğuk İkramlar ☕🍪",
            "1 Gece Otelde Yarım Pansiyon Konaklama",
            "Otelde Akşam Yemeği ve Sabah Kahvaltısı",
            "Profesyonel Rehberlik Hizmeti",
            "Koltuk & Seyahat Sigortası"
        ],
        excluded: [
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Öğle Yemekleri",
            "Yedigöller Transferi",
            "Tüm Kişisel Harcamalar"
        ]
    },

    bursa_golyazi: {
        title: "BURSA – GÖLYAZI – TRİLYE – MUDANYA – CUMALIKIZIK TURU",
        days: [
            {
                label: "1. GÜN",
                stops: [
                    "Gölyazı (Uluabat Gölü & Ağlayan Çınar)",
                    "Trilye (Tarihi Rum Evleri)",
                    "Mudanya (Sahil & Mudanya Mütarekesi Evi)",
                    "Otele Yerleşme – Konaklama"
                ]
            },
            {
                label: "2. GÜN",
                stops: [
                    "Bursa Merkez (Ulu Camii, Koza Han & Kapalı Çarşı)",
                    "Tophane (Osman Gazi & Orhan Gazi Türbeleri)",
                    "Cumalıkızık (Tarihi Köy Gezisi)",
                    "Dönüş Yolculuğu"
                ]
            },
            {
                label: "🚍 KALKIŞ NOKTALARIMIZ",
                stops: [
                    "17:00 Mersin Vipol",
                    "17:10 Mersin Forum",
                    "17:15 Eski Devlet Hastanesi",
                    "18:00 Tarsus",
                    "19:00 Duygu Kafe Adana"
                ]
            }
        ],
        included: [
            "1 Gece Otel Konaklama",
            "1 Akşam Yemeği & 1 Sabah Kahvaltısı",
            "Konforlu Ulaşım (Lüks Araçlarla)",
            "Rehberlik Hizmeti",
            "Zorunlu Seyahat Sigortası"
        ],
        excluded: [
            "Öğle Yemekleri",
            "Kişisel Harcamalar",
            "Müze & Ören Yeri Giriş Ücretleri"
        ]
    },

    eskisehir_gunubirlik: {
        title: "GÜNÜBİRLİK ESKİŞEHİR TURU",
        days: [
            {
                label: "ESKİŞEHİR",
                stops: [
                    "Sazova Parkı (Masal Şatosu & Korsan Gemisi)",
                    "Odunpazarı Evleri",
                    "Yılmaz Büyükerşen Balmumu Heykeller Müzesi",
                    "Kurşunlu Külliyesi",
                    "Atlıhan El Sanatları Çarşısı",
                    "Devrim Arabası",
                    "Porsuk Çayı Serbest Zaman",
                    "Dönüş Yolculuğu"
                ]
            }
        ],
        included: [
            "Lüks Araçlarla Ulaşım",
            "Profesyonel Rehberlik Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Öğle Yemekleri",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar"
        ]
    },

    gaziantep_gunubirlik: {
        title: "GÜNÜBİRLİK GAZİANTEP TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Gaziantep Hayvanat Bahçesi",
                    "Zeugma Mozaik Müzesi",
                    "Panorama 25 Aralık Müzesi",
                    "Öğle Yemeği",
                    "Gaziantep Şehir Merkezi (Serbest Zaman)",
                    "Tarihi Bakırcılar Çarşısı"
                ]
            }
        ],
        included: [
            "Konforlu Ulaşım",
            "Profesyonel Rehberlik Hizmeti",
            "Zorunlu Koltuk Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Öğle Yemeği",
            "Kişisel Harcamalar",
            "Sıra Gecesi"
        ]
    },

    gap_turu: {
        title: "GAP TURU (DİYARBAKIR – MARDİN – MİDYAT – BALIKLIGÖL – GÖBEKLİTEPE – ŞANLIURFA)",
        days: [
            {
                label: "1. GÜN - MİDYAT & MARDİN",
                stops: [
                    "Midyat Devlet Konukevi & Gümüşçüler Çarşısı",
                    "Deyrulzaferan Manastırı",
                    "Mezopotamya Ovası Manzarası",
                    "Kasımiye Medresesi",
                    "Eski Mardin Evleri & Tarihi Postane",
                    "Otel Konaklama ve Akşam Yemeği"
                ]
            },
            {
                label: "2. GÜN - DİYARBAKIR & ŞANLIURFA",
                stops: [
                    "Diyarbakır: Hasanpaşa Hanı & Ulu Cami",
                    "Diyarbakır: Hevsel Bahçeleri, On Gözlü Köprü & Cahit Sıtkı Tarancı Evi",
                    "Şanlıurfa: Göbeklitepe & Urfa Kalesi",
                    "Şanlıurfa: Balıklıgöl & Ayn-ı Zeliha Gölü",
                    "Şanlıurfa: Halil-ür Rahman Camii, Hz. İbrahim Makamı & Rızvaniye Camii"
                ]
            }
        ],
        included: [
            "Konforlu Ulaşım",
            "Araç İçi İkramlar ☕🍪",
            "Profesyonel Rehberlik & Refakat Hizmeti",
            "1 Gece Otel Konaklama, 1 Akşam Yemeği ve 1 Sabah Kahvaltısı",
            "Zorunlu Koltuk Sigortası"
        ],
        excluded: [
            "İlk Gün Sabah Kahvaltısı",
            "Öğle Yemekleri",
            "Kişisel Harcamalar",
            "Sıra Gecesi",
            "Müze ve Ören Yerleri Giriş Ücretleri"
        ]
    },

    kapikaya_varda: {
        title: "GÜNÜBİRLİK KAPIKAYA KANYONU – VARDA KÖPRÜSÜ TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Kapıkaya Kanyonu",
                    "Tarihi Varda (Alman) Köprüsü",
                    "Yerköprü Mesire Alanı",
                    "Doğayla İç İçe Serbest Zaman ve Fotoğraf Molası"
                ]
            }
        ],
        included: [
            "Gidiş-Dönüş Konforlu Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Koltuk ve Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar",
            "Programda Belirtilmeyen Ekstra Hizmetler"
        ]
    },

    belemedik: {
        title: "GÜNÜBİRLİK BELEMEDİK TABİAT PARKI TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Belemedik Tabiat Parkı",
                    "Tarihi Demiryolu Hattı ve Alman Yapıları",
                    "Doğa Yürüyüşü, Fotoğraf ve Serbest Zaman"
                ]
            }
        ],
        included: [
            "Gidiş-Dönüş Konforlu Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Kişisel Harcamalar",
            "Belirtilmeyen Ekstra Hizmetler"
        ]
    },

    kapadokya_gunubirlik: {
        title: "GÜNÜBİRLİK KAPADOKYA TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Sıcak Hava Balonu Seyir Noktası",
                    "Paşabağları (Rahipler Vadisi)",
                    "Avanos Çanak Çömlek Yapım Atölyesi",
                    "Onyx Taş Atölyesi",
                    "Avanos Sallanan Köprü",
                    "ATV Turu (Ekstra)",
                    "Öğle Yemeği Molası",
                    "Yöresel Tatlar ve Çerez Alışverişi",
                    "Yeraltı Şehri",
                    "Güvercinlik Vadisi"
                ]
            }
        ],
        included: [
            "Konforlu Araçlarla Gidiş-Dönüş Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪",
            "Programda Belirtilen Panoramik ve Seyir Noktaları"
        ],
        excluded: [
            "ATV Turu",
            "Sıcak Hava Balonu Uçuşu",
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Yöresel Ürün ve Çerez Alışverişleri",
            "Kişisel Harcamalar ve Belirtilmeyen Ekstra Aktiviteler"
        ]
    },

    malatya_darende_gokpinar: {
        title: "GÜNÜBİRLİK MALATYA – DARENDE – GÖKPINAR GÖLÜ TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Zeynel Abidin Türbesi",
                    "Darende Somuncu Baba Külliyesi",
                    "Tohma Kanyonu ve Balıklı Göl",
                    "Gürün Gökpınar Gölü"
                ]
            }
        ],
        included: [
            "Gidiş-Dönüş Konforlu Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar"
        ]
    },

    konya_sebi_arus: {
        title: "GÜNÜBİRLİK KONYA ŞEB-İ ARUS TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Konya Şehir Gezisi",
                    "Mevlânâ Müzesi",
                    "Tarihi Sille Köyü",
                    "Konya Tropikal Kelebek Bahçesi",
                    "Şeb-i Arus Sema Töreni"
                ]
            }
        ],
        included: [
            "Gidiş-Dönüş Konforlu Ulaşım",
            "Şeb-i Arus Sema Töreni Bileti",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Koltuk Ferdi Kaza Sigortası",
            "Otobüs İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar"
        ]
    },

    nemrut_diyarbakir_misis: {
        title: "GÜNÜBİRLİK NEMRUT GÜNEŞ DOĞUŞU – DİYARBAKIR – MİSİS KÖPRÜSÜ TURU",
        days: [
            {
                label: "NEMRUT DAĞI & NİSSİBİ KÖPRÜSÜ",
                stops: [
                    "Nemrut Dağı Zirvesi ve Güneşin Doğuşu",
                    "Kommagene Krallığı Tümülüsü ve Dev Heykeller",
                    "Nissibi Köprüsü (Kahvaltı ve Fotoğraf Molası)"
                ]
            },
            {
                label: "DİYARBAKIR & MİSİS KÖPRÜSÜ",
                stops: [
                    "Diyarbakır Surları",
                    "Hevsel Bahçeleri",
                    "Diyarbakır Ulu Camii",
                    "On Gözlü Köprü",
                    "Hasanpaşa Hanı",
                    "Tarihi Çarşı ve Sokaklarda Serbest Zaman",
                    "Misis (Yakapınar) Köprüsü"
                ]
            }
        ],
        included: [
            "Lüks Araçlarla Gidiş-Dönüş Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Nemrut Dağı Minibüs Transfer Ücreti",
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar"
        ]
    },

    istanbul_turu: {
        title: "2 GECE 3 GÜN – İSTANBUL TURU",
        days: [
            {
                label: "1. GÜN – TARİHİ YARIMADA & EYÜP SULTAN",
                stops: [
                    "Pierre Loti Tepesi",
                    "Eyüp Sultan Camii ve Türbesi",
                    "Sultanahmet Camii",
                    "Ayasofya-i Kebir Cami-i Şerifi",
                    "Yerebatan Sarnıcı",
                    "Topkapı Sarayı",
                    "Otele Geçiş ve Konaklama"
                ]
            },
            {
                label: "2. GÜN – BEYOĞLU, EMİNÖNÜ & BOĞAZ TURU",
                stops: [
                    "Galata Kulesi",
                    "İstiklal Caddesi",
                    "Taksim Meydanı",
                    "Eminönü ve Mısır Çarşısı (Serbest Zaman)",
                    "İstanbul Boğaz Turu",
                    "Otele Geçiş ve Konaklama"
                ]
            },
            {
                label: "3. GÜN – PRENS ADALARI & ÇAMLICA",
                stops: [
                    "Adalar Turu (Büyükada ve Heybeliada)",
                    "Çamlıca Tepesi",
                    "Mersin’e Dönüş Yolculuğu"
                ]
            }
        ],
        included: [
            "Karayolu Ulaşımları",
            "2 Gece Otel Konaklaması",
            "Otelde 2 Sabah Kahvaltısı",
            "Profesyonel Rehberlik Hizmeti",
            "Seyahat Sağlık ve Ferdi Kaza Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "İlk Gün Sabah Kahvaltısı, Öğle ve Akşam Yemekleri",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Boğaz Tekne Turu",
            "Kişisel Harcamalar"
        ]
    },

    canakkale_bursa: {
        title: "1 GECE 2 GÜN – ÇANAKKALE & BURSA TURU",
        days: [
            {
                label: "1. GÜN – ÇANAKKALE",
                stops: [
                    "Eceabat",
                    "Seyit Onbaşı Anıtı",
                    "Şahindere Şehitliği",
                    "Çanakkale Şehitler Abidesi",
                    "Yahya Çavuş Şehitliği",
                    "57. Alay Şehitliği",
                    "Conkbayırı",
                    "Truva Atı",
                    "Aynalı Çarşı",
                    "Otele Geçiş, Akşam Yemeği ve Konaklama"
                ]
            },
            {
                label: "2. GÜN – BURSA",
                stops: [
                    "Osman Gazi ve Orhan Gazi Türbeleri",
                    "Tarihi Saat Kulesi ve Tophane",
                    "Bursa Ulu Camii",
                    "Tarihi Koza Han",
                    "Dönüş Yolculuğu"
                ]
            }
        ],
        included: [
            "Konforlu Araçlarla Ulaşım",
            "1 Gece Otel Konaklaması",
            "Otelde 1 Akşam Yemeği ve 1 Sabah Kahvaltısı",
            "Bölgeye Özel Profesyonel Rehberlik Hizmeti",
            "Seyahat ve Koltuk Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "1. Gün Sabah Kahvaltısı",
            "Öğle Yemekleri",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar"
        ]
    },

    sivas_divrigi: {
        title: "GÜNÜBİRLİK SİVAS – DİVRİĞİ TURU",
        days: [
            {
                label: "SİVAS MERKEZ",
                stops: [
                    "Sivas Tarihi Kent Meydanı",
                    "Çifte Minareli Medrese",
                    "Şifaiye Medresesi",
                    "Sivas Atatürk ve Kongre Müzesi"
                ]
            },
            {
                label: "DİVRİĞİ",
                stops: [
                    "Divriği Ulu Camii ve Darüşşifası",
                    "Divriği Kalesi",
                    "Divriği Tarihi Konakları ve Evleri",
                    "Divriği Cam Teras ve Seyir Noktası",
                    "Divriği Şehir Merkezi"
                ]
            }
        ],
        included: [
            "Lüks Araçlarla Gidiş-Dönüş Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar",
            "Belirtilmeyen Ekstra Ücretler"
        ]
    },

    sultansazligi_kapuzbasi: {
        title: "GÜNÜBİRLİK SULTANSAZLIĞI – KAPUZBAŞI ŞELALELERİ TURU",
        days: [
            {
                label: "GÜNÜBİRLİK GEZİ PROGRAMI",
                stops: [
                    "Sultansazlığı Milli Parkı (Kuş Cenneti)",
                    "Kapuzbaşı Şelaleleri",
                    "Kapuzbaşı Şelaleleri Serbest Zaman ve Fotoğraf Molası",
                    "Mersin’e Dönüş Yolculuğu"
                ]
            },
            {
                label: "🚍 KALKIŞ NOKTALARIMIZ",
                stops: [
                    "05:00 Mersin Vipol",
                    "05:10 Mersin Forum",
                    "05:15 Eski Devlet Hastanesi",
                    "06:00 Tarsus"
                ]
            }
        ],
        included: [
            "Lüks Araçlarla Gidiş-Dönüş Ulaşım",
            "Profesyonel Rehberlik Hizmeti",
            "Üstünbus Turizm Refakati",
            "Zorunlu Seyahat Sigortası",
            "Araç İçi Sıcak ve Soğuk İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Tüm Kişisel Harcamalar"
        ]
    },

    mardin_midyat_gunubirlik: {
        title: "GÜNÜBİRLİK MARDİN – MİDYAT TURU",
        days: [
            {
                label: "MİDYAT & MARDİN GEZİ PROGRAMI",
                stops: [
                    "Midyat Konukevi (Sıla Konağı)",
                    "Tarihi Midyat ve Mardin Sokakları",
                    "Telkâriciler Çarşısı",
                    "Deyrulzafaran Manastırı veya Mor Gabriel Manastırı",
                    "Kasımiye Medresesi",
                    "Eski Mardin Evleri",
                    "Mardin Ulu Camii"
                ]
            }
        ],
        included: [
            "Gidiş-Dönüş Konforlu Ulaşım",
            "Profesyonel Rehberlik ve Refakat Hizmeti",
            "Zorunlu Koltuk ve Seyahat Sigortası",
            "Araç İçi İkramlar ☕🍪"
        ],
        excluded: [
            "Sabah Kahvaltısı ve Öğle Yemeği",
            "Müze ve Ören Yeri Giriş Ücretleri",
            "Kişisel Harcamalar"
        ]
    }
};

// Uygulama Durumu (State)
let tourData = {
    title: "",
    images: [],
    imageHeight: 135,
    days: [],
    included: [],
    excluded: []
};

let renderTimer = null;

// Sayfa Açılışında Başlatma
window.addEventListener("DOMContentLoaded", () => {
    preloadAndCacheLogos();
    resetForm();
});

// Yazarken gereksiz yeniden çizimleri önleyen hafif zamanlayıcı
function scheduleRenderPages() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderPages, 60);
}

// Baskı penceresi açılırken ağır editör DOM'unu geçici gizleyip sıfır gecikme sağla
function fastPrint() {
    renderPages();
    const editorEl = document.getElementById("editorPanel");
    if (editorEl) editorEl.style.display = "none";
    document.body.classList.add("turprogrami-yazdir");
    const temizle = () => {
        document.body.classList.remove("turprogrami-yazdir");
        if (editorEl) editorEl.style.display = "";
        window.removeEventListener("afterprint", temizle);
    };
    window.addEventListener("afterprint", temizle);
    requestAnimationFrame(() => {
        window.print();
    });
}

// Hazır Şablon Yükleme
function loadPresetTemplate(key) {
    if (!key) {
        resetForm();
        return;
    }
    if (!PRESET_TEMPLATES[key]) return;
    const tpl = JSON.parse(JSON.stringify(PRESET_TEMPLATES[key]));
    tourData = {
        title: tpl.title,
        images: tourData.images || [],
        imageHeight: tourData.imageHeight || 135,
        days: tpl.days,
        included: tpl.included,
        excluded: tpl.excluded
    };
    syncFormFromState();
}

// Görselleri Hafif Boyuta Sıkıştırarak Yükleme
function compressImageFile(file, maxWidth = 800, quality = 0.75) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function handleImagesUpload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    for (const file of files) {
        const compressedDataUrl = await compressImageFile(file);
        tourData.images.push(compressedDataUrl);
    }

    renderImagesEditor();
    renderPages();
    event.target.value = "";
}

function removeImage(idx) {
    tourData.images.splice(idx, 1);
    renderImagesEditor();
    renderPages();
}

function clearImages() {
    tourData.images = [];
    renderImagesEditor();
    renderPages();
}

function updateImageHeight(val) {
    tourData.imageHeight = parseInt(val, 10) || 135;
    document.getElementById("imgHeightLabel").textContent = `${tourData.imageHeight}px`;
    scheduleRenderPages();
}

function renderImagesEditor() {
    const container = document.getElementById("editorThumbs");
    if (!container) return;
    container.innerHTML = "";
    tourData.images.forEach((src, idx) => {
        const div = document.createElement("div");
        div.className = "thumb-item";
        div.innerHTML = `
          <img src="${src}" alt="Tur Görseli ${idx + 1}" />
          <button type="button" class="thumb-remove" title="Görseli kaldır" onclick="removeImage(${idx})">×</button>
        `;
        container.appendChild(div);
    });
}

function resetForm() {
    tourData = {
        title: "",
        images: [],
        imageHeight: 135,
        days: [{ label: "1. GÜN", stops: [""] }],
        included: [],
        excluded: []
    };
    const presetSelect = document.getElementById("presetTemplatesSelect");
    if (presetSelect) presetSelect.value = "";
    syncFormFromState();
}

// Gün ve Durak İşlemleri
function addDay() {
    const nextNum = tourData.days.length + 1;
    tourData.days.push({ label: `${nextNum}. GÜN`, stops: [""] });
    renderEditor();
    renderPages();
}

function removeDay(dayIdx) {
    tourData.days.splice(dayIdx, 1);
    renderEditor();
    renderPages();
}

function updateDayLabel(dayIdx, val) {
    tourData.days[dayIdx].label = val;
    scheduleRenderPages();
}

function addStop(dayIdx) {
    tourData.days[dayIdx].stops.push("");
    renderEditor();
    renderPages();
}

function updateStop(dayIdx, stopIdx, val) {
    tourData.days[dayIdx].stops[stopIdx] = val;
    scheduleRenderPages();
}

function removeStop(dayIdx, stopIdx) {
    tourData.days[dayIdx].stops.splice(stopIdx, 1);
    renderEditor();
    renderPages();
}

function moveStop(dayIdx, stopIdx, dir) {
    const stops = tourData.days[dayIdx].stops;
    const target = stopIdx + dir;
    if (target < 0 || target >= stops.length) return;
    [stops[stopIdx], stops[target]] = [stops[target], stops[stopIdx]];
    renderEditor();
    renderPages();
}

// Hizmet Maddeleri İşlemleri
function addService(type, text) {
    if (text && tourData[type].includes(text)) return;
    tourData[type].push(text);
    renderEditor();
    renderPages();
}

function updateService(type, idx, val) {
    tourData[type][idx] = val;
    scheduleRenderPages();
}

function removeService(type, idx) {
    tourData[type].splice(idx, 1);
    renderEditor();
    renderPages();
}

// Formu State'ten Çizme
function syncFormFromState() {
    const titleInput = document.getElementById("tourTitleInput");
    if (!titleInput) return;
    titleInput.value = tourData.title || "";
    const h = tourData.imageHeight || 135;
    document.getElementById("imgHeightRange").value = h;
    document.getElementById("imgHeightLabel").textContent = `${h}px`;
    if (!Array.isArray(tourData.images)) tourData.images = [];
    renderImagesEditor();
    renderEditor();
    renderPages();
}

function renderEditor() {
    // Günler
    const daysContainer = document.getElementById("daysContainer");
    if (!daysContainer) return;
    daysContainer.innerHTML = "";
    tourData.days.forEach((day, dIdx) => {
        const card = document.createElement("div");
        card.className = "day-card";

        let stopsHtml = "";
        day.stops.forEach((stop, sIdx) => {
            stopsHtml += `
            <div class="stop-row">
              <span>📌</span>
              <input type="text" value="${escapeHtml(stop)}" placeholder="Gezilecek nokta..."
                oninput="updateStop(${dIdx}, ${sIdx}, this.value)" />
              <div class="move-btns">
                <button type="button" class="btn btn-secondary btn-sm" title="Yukarı" onclick="moveStop(${dIdx}, ${sIdx}, -1)">↑</button>
                <button type="button" class="btn btn-secondary btn-sm" title="Aşağı" onclick="moveStop(${dIdx}, ${sIdx}, 1)">↓</button>
                <button type="button" class="btn btn-danger" title="Sil" onclick="removeStop(${dIdx}, ${sIdx})">×</button>
              </div>
            </div>
          `;
        });

        card.innerHTML = `
          <div class="day-header">
            <input type="text" value="${escapeHtml(day.label)}" oninput="updateDayLabel(${dIdx}, this.value)" />
            <button type="button" class="btn btn-secondary btn-sm" onclick="addStop(${dIdx})">+ Durak</button>
            <button type="button" class="btn btn-danger" onclick="removeDay(${dIdx})">Günü Sil</button>
          </div>
          ${stopsHtml}
        `;
        daysContainer.appendChild(card);
    });

    // Dahil Olanlar
    const incContainer = document.getElementById("includedContainer");
    if (incContainer) {
        incContainer.innerHTML = "";
        tourData.included.forEach((item, idx) => {
            incContainer.innerHTML += `
              <div class="stop-row">
                <span>✅</span>
                <input type="text" value="${escapeHtml(item)}" placeholder="Hizmet yazın..."
                  oninput="updateService('included', ${idx}, this.value)" />
                <button type="button" class="btn btn-danger" onclick="removeService('included', ${idx})">×</button>
              </div>
            `;
        });
    }

    // Dahil Olmayanlar
    const excContainer = document.getElementById("excludedContainer");
    if (excContainer) {
        excContainer.innerHTML = "";
        tourData.excluded.forEach((item, idx) => {
            excContainer.innerHTML += `
              <div class="stop-row">
                <span>❎</span>
                <input type="text" value="${escapeHtml(item)}" placeholder="Hariç tutulan madde..."
                  oninput="updateService('excluded', ${idx}, this.value)" />
                <button type="button" class="btn btn-danger" onclick="removeService('excluded', ${idx})">×</button>
              </div>
            `;
        });
    }
}

// YARDIMCI HTML ŞABLONLARI
function getHeaderHtml() {
    const cleanTitle = (tourData.title || "").trim() || "TUR PROGRAMI";
    let galleryHtml = "";
    if (tourData.images && tourData.images.length > 0) {
        const h = tourData.imageHeight || 135;
        galleryHtml = `
          <div class="doc-gallery">
            ${tourData.images.map(src => `<div class="doc-gallery-item"><img src="${src}" style="height:${h}px;" alt="Tur Görseli" /></div>`).join("")}
          </div>
        `;
    }
    return `
        <div class="doc-header">
          <img src="${CACHED_LOGOS.ustunbus}" class="doc-logo-left" alt="Öz Üstünbus Turizm" />
          <img src="${CACHED_LOGOS.tursab}" class="doc-logo-right" alt="TÜRSAB" />
        </div>
        ${galleryHtml}
        <div class="doc-title">✨ ${escapeHtml(cleanTitle)} ✨</div>
      `;
}

function getDisclaimerHtml() {
    return `
        <div class="doc-disclaimer">
          <strong>ÖNEMLİ BİLGİLENDİRME:</strong> Acenta ve görevli profesyonel turist rehberi; hava muhalefeti, yol ve trafik durumu, müze ve ören yerlerinin tadilat, restorasyon veya kapalı olma halleri ile olağanüstü ve mücbir sebepler gibi operasyonel gerekliliklerin ortaya çıkması durumunda, tur içeriğini ve gezilecek yerlerin bütünlüğünü bozmamak kaydıyla gezi güzergâhında, ziyaret sıralamasında ve program saatlerinde değişiklik yapma hakkını saklı tutar. (1618 Sayılı Kanun ve Paket Tur Sözleşmeleri Yönetmeliği uyarınca düzenlenmiştir.)
        </div>
      `;
}

function getFooterHtml() {
    return `
        <footer class="doc-footer">
          <img src="${CACHED_LOGOS.tursab}" class="footer-logo-left" alt="TÜRSAB" />
          <div class="footer-info">
            <div class="footer-phones">0850 532 80 00 - 0532 560 89 19</div>
            <div class="footer-address">Şehitler Tepesi Mah. 3631 Sk. Kılınç Apt. No:5A Tarsus / Mersin</div>
          </div>
          <img src="${CACHED_LOGOS.ustunbus}" class="footer-logo-right" alt="Öz Üstünbus Turizm" />
        </footer>
      `;
}

// OTOMATİK A4 SAYFALAMA MOTORU (Tüm Başlık ve Gün Grupları Bütün Olarak Taşınır)
function renderPages() {
    const titleInput = document.getElementById("tourTitleInput");
    const container = document.getElementById("pagesPreviewContainer");
    const staging = document.getElementById("measureStaging");
    if (!titleInput || !container || !staging) return;

    tourData.title = titleInput.value;

    // 1. BÖLÜNMEZ ATOMİK GRUP BLOKLARI OLUŞTURMA
    const atomicGroups = [];

    const activeDays = tourData.days
        .map(d => ({
            label: d.label.trim(),
            stops: d.stops.filter(s => s.trim() !== "")
        }))
        .filter(d => d.label !== "" || d.stops.length > 0);

    activeDays.forEach((day, idx) => {
        const mainHeading = (idx === 0)
            ? `<div class="doc-section-heading">🌏 Gezilecek Noktalar:</div>`
            : "";
        const dayTitle = day.label
            ? `<div class="doc-day-title">📅 ${escapeHtml(day.label)}</div>`
            : "";
        const stopsHtml = day.stops
            .map(s => `<div class="doc-item-row">📌 ${escapeHtml(s)}</div>`)
            .join("");

        atomicGroups.push(`
          <div class="atomic-group">
            ${mainHeading}
            ${dayTitle}
            ${stopsHtml}
          </div>
        `);
    });

    const validInc = tourData.included.filter(i => i.trim() !== "");
    if (validInc.length > 0) {
        const incItems = validInc.map(item => `<div class="doc-service-row">✅ ${escapeHtml(item)}</div>`).join("");
        atomicGroups.push(`
          <div class="atomic-group">
            <div class="doc-section-heading">🌟 Fiyata Dâhil Olan Hizmetler:</div>
            ${incItems}
          </div>
        `);
    }

    const validExc = tourData.excluded.filter(i => i.trim() !== "");
    if (validExc.length > 0) {
        const excItems = validExc.map(item => `<div class="doc-service-row">❎ ${escapeHtml(item)}</div>`).join("");
        atomicGroups.push(`
          <div class="atomic-group">
            <div class="doc-section-heading">🍽️ Fiyata Dâhil Olmayanlar:</div>
            ${excItems}
          </div>
        `);
    }

    // 2. Ölçüm sahnesinde yükseklikleri tek seferde hesapla
    staging.innerHTML = `
        <div id="mHeader">${getHeaderHtml()}</div>
        <div id="mDisclaimer">${getDisclaimerHtml()}</div>
        <div id="mFooter">${getFooterHtml()}</div>
        <div id="mGroups">${atomicGroups.join("")}</div>
      `;

    const TOTAL_SHEET_INNER_PX = 1044;
    const headerHeight = document.getElementById("mHeader").offsetHeight + 6;
    const disclaimerHeight = document.getElementById("mDisclaimer").offsetHeight;
    const footerHeight = document.getElementById("mFooter").offsetHeight + 6;

    const groupEls = Array.from(document.getElementById("mGroups").children);
    const groupHeights = groupEls.map(el => el.offsetHeight + 11);

    // 3. Bütünlüğü bozmadan sayfalara dağıtma
    const pages = [];
    let currentPageGroups = [];
    let currentUsedHeight = headerHeight;

    for (let i = 0; i < atomicGroups.length; i++) {
        const h = groupHeights[i];
        const isLastGroup = (i === atomicGroups.length - 1);
        const reservedBottom = isLastGroup ? (disclaimerHeight + footerHeight) : footerHeight;

        if (currentPageGroups.length > 0 && (currentUsedHeight + h + reservedBottom > TOTAL_SHEET_INNER_PX)) {
            pages.push(currentPageGroups);
            currentPageGroups = [];
            currentUsedHeight = 0;
        }

        currentPageGroups.push(atomicGroups[i]);
        currentUsedHeight += h;
    }

    pages.push(currentPageGroups);

    if (currentUsedHeight + disclaimerHeight + footerHeight > TOTAL_SHEET_INNER_PX && currentPageGroups.length > 1) {
        const lastPage = pages[pages.length - 1];
        const movedGroup = lastPage.pop();
        pages.push([movedGroup]);
    }

    // 4. Gerçek A4 Sayfalarını Ekrana Bas
    const fragment = document.createDocumentFragment();
    pages.forEach((pageGroups, idx) => {
        const isFirstPage = (idx === 0);
        const isLastPage = (idx === pages.length - 1);

        const sheet = document.createElement("div");
        sheet.className = "a4-sheet";

        sheet.innerHTML = `
          <div class="sheet-body">
            ${isFirstPage ? getHeaderHtml() : ""}
            ${pageGroups.join("")}
          </div>
          <div class="sheet-bottom">
            ${isLastPage ? getDisclaimerHtml() : ""}
            ${getFooterHtml()}
          </div>
        `;
        fragment.appendChild(sheet);
    });

    container.innerHTML = "";
    container.appendChild(fragment);
    document.getElementById("pageCountBadge").textContent = `Toplam: ${pages.length} Sayfa`;
    staging.innerHTML = "";
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}