(function () {
    let testId = "8000"; 
    let testName = "Header Banner - Additional Processing Time"; 

    const styleElement = document.createElement('style');
    styleElement.type = 'text/css';
    const cssRules = `
    .dk-msg__belowHeader {
        background: var(--blurple);
        color: var(--reverse-text-color);
        display: block;
        font-size: 14px;
        padding:12px 20px;
        text-align: center;
    }
    .evg-belowHeader-message.evg-additionalProcessing-msg {
        display:none;
    }
    .dk-ordering .dk-msg__belowHeader {
        display:none;
    }
    @media print {
        .dk-msg__belowHeader {
            display:none;
        } 
    }
    `;
    styleElement.textContent = cssRules;
    document.head.appendChild(styleElement);

    __dktst.waitForEl('#header', () => {
        if(!document.querySelector('#additionalProcessingMsg')) {
            let msgPhrase = '';

            if(currentLang === 'cs') {
                msgPhrase = '<span><b>Upozornění:</b> Vzhledem k velkému objemu objednávek může jejich zpracování trvat až 4 další pracovní dny.</span>';
            } else if(currentLang === 'da') {
                msgPhrase = '<span><b>Bemærk:</b> På grund af høj ordrevolumen kan behandling af ordrer tage op til 4 ekstra hverdage.</span>';
            } else if(currentLang === 'nl') {
                msgPhrase = '<span><b>Opgelet:</b> Vanwege het grote aantal bestellingen kan de verwerking van bestellingen tot 4 extra werkdagen in beslag nemen.</span>';
            } else if(currentLang === 'fi') {
                msgPhrase = '<span><b>Huomaa:</b> Suuren tilausmäärän vuoksi tilausten käsittelyyn saattaa kulua enimmillään 4 ylimääräistä arkipäivää.</span>';
            } else if(currentLang === 'fr') {
                msgPhrase = '<span><b>Attention:</b> En raison du volume important de commandes, le traitement des commandes peut nécessiter jusqu\'à 4 jours ouvrables supplémentaires.</span>';
            } else if(currentLang === 'de') {
                msgPhrase = '<span><b>Hinweis:</b> Aufgrund der hohen Auftragslage kann die Bearbeitung Ihrer Bestellung bis zu 4 zusätzliche Werktage in Anspruch nehmen.</span>';
            } else if(currentLang === 'he') {
                msgPhrase = '<span><b>התרעת משלוחים</b>  - אנא הביאו בחשבון שעלולים להיות עיכובים במשלוחים עקב התנאים הנוכחיים באזור.</span>';
                // msgPhrase = '<span><b>אנא שימו לב:</b>  עקב סיכון מוגבר לחיובי-יתר של חברות המשלוחים, השעינו זמנית את סף המשלוח החינמי שלנו עם DHL. ייתכנו עיכובים במשלוחים עקב התנאים הנוכחיים באזור.</span>';
            } else if(currentLang === 'hu') {
                msgPhrase = '<span><b>Figyelem:</b> A megrendelések nagy mennyisége miatt előfordulhat, hogy a feldolgozásukhoz akár 4 további munkanapra is szükség lehet.</span>';
            } else if(currentLang === 'it') {
                msgPhrase = '<span><b>Attenzione:</b> A causa dell\'elevato volume degli ordini, l\'elaborazione potrebbe richiedere fino a 4 giorni lavorativi aggiuntivi.</span>';
            } else if(currentLang === 'ja') {
                msgPhrase = '<span><b>注意:</b> ご注文が集中しているため、注文処理に追加で最大4営業日を要する場合がございます。お客様にはご不便をおかけいたしますが、何卒ご理解賜りますようお願い申し上げます。</span>';
            } else if(currentLang === 'ko') {
                msgPhrase = '<span><b>주의:</b> 현재 주문량이 많아 주문 처리에 영업일 기준 최대 4일이 추가로 소요될 수 있습니다.</span>';
            } else if(currentLang === 'no') {
                // msgPhrase = '<span><b>Advarsel:</b> På grunn av høyt ordrevolum kan det ta opptil tre virkedager å behandle ordrer.</span>';
                msgPhrase = '<span><b>Advarsel:</b> På grunn av høyt ordrevolum kan det ta opptil fire ekstra virkedager å behandle ordrer.</span>';
            } else if(currentLang === 'pl') {
                msgPhrase = '<span><b>Uwaga:</b> Ze względu na dużą liczbę składanych zamówień, realizacja zamówień może wymagać nawet 4 dodatkowych dni roboczych.</span>';
            } else if(currentLang === 'pt') {
                msgPhrase = '<span><b>Atenção:</b> Devido ao grande volume de pedidos, o processamento pode levar até 4 dias úteis a mais.</span>';
            } else if(currentLang === 'ro') {
                msgPhrase = '<span><b>Atenție:</b> Ca urmare a volumului mare de comenzi, poate fi nevoie de până la 4 zile lucrătoare în plus pentru procesarea acestora.</span>';
            } else if(currentLang === 'es') {
                msgPhrase = '<span><b>Atención:</b> Debido al alto volumen de pedidos, es posible que se requiera hasta 4 días hábiles adicionales para procesar los pedidos.</span>';
            } else if(currentLang === 'sv') {
                // msgPhrase = '<span><b>Obs:</b> På grund av höga beställningsvolymer, kan beställningar kräva upp till tre extra vardagar för bearbetning.</span>';
                msgPhrase = '<span><b>Obs:</b> På grund av höga beställningsvolymer, kan beställningar kräva upp till fyra extra vardagar för bearbetning.</span>';
            } else if(currentLang === 'th') {
                msgPhrase = '<span><b>ความสนใจ:</b> เนื่องจากปริมาณคำสั่งซื้อจำนวนมาก การดำเนินการคำสั่งซื้ออาจใช้เวลาเพิ่มขึ้นสูงสุด 4 วันทำการ</span>';
            } else if(currentLang === 'zh') {
                if(currentSite === 'cn') {
                    msgPhrase = '<span><b>友情提示：</b> 由于订单量激增，发货时效将受到不同程度的影响。</span>';
                } else if(currentSite === 'tw') {
                    // msgPhrase = '<span><b>請注意:</b> 由於目前訂單量大，您的訂單可能最多需要增加三個工作天進行處理。</span>';
                    msgPhrase = '<span><b>請注意:</b> 由於目前訂單量大，您的訂單可能最多需要增加四個工作天進行處理。</span>';
                } else {
                    msgPhrase = '<span><b>注意:</b> 当前订单量大，订单处理或需额外 1 - 4 个工作日，我们将尽快处理。</span>';
                }
            } else {
                if(currentSite === 'il' && currentLang === 'en') {
                    msgPhrase = '<span><b>Shipping Alert:</b> Please note shipment delays may occur due to current conditions in the region.</span>';
                    // msgPhrase = '<span><b>Please note:</b> Due to elevated risk carrier surcharges, we have temporarily suspended our DHL free shipping threshold. Shipment delays may occur due to current conditions in the region.</span>';
                } else if (currentSite === "cn" && currentLang === 'en') {
                    msgPhrase = '<span><b>Friendly reminder:</b> Due to the surge in order volume, the delivery time will be affected to varying degrees.</span>';
                }
                else {
                    msgPhrase = '<span><b>ATTENTION:</b> Due to high order volume, orders may require up to 4 additional business days to process.</span>';
                }
            }
            const headerEl = document.getElementById('header');
            let headerBannerMsg = document.createElement('div');
            headerBannerMsg.id = 'additionalProcessingMsg';
            headerBannerMsg.classList.add('dk-msg__belowHeader');
            headerBannerMsg.innerHTML = msgPhrase;
            headerEl.insertAdjacentElement('afterend', headerBannerMsg);
        }            
    });
    __dktst.setTrackDynamicVariable(testId, testName, "Message")
})();