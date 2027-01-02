<div align="center">

# dsh-install-audit

**DeepSeek Harness प्लगइन्स के लिए इंस्टॉल-पूर्व तथ्य ऑडिटर: इंस्टॉल स्क्रिप्ट, रनटाइम हुक, फ़ाइल/नेटवर्क सतह और `cordis.patch.yml` होस्ट ओवरराइड की जांच करता है।**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | **हिन्दी** | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [मार्केट विवरण](docs/MARKET-en.md)

</div>

> **अप्रचलित (`DEPRECATED 2026-12-06`)**: यह पैकेज केवल संगतता के लिए रखा गया है और डिफ़ॉल्ट प्लगइन सूची से छिपा रहता है (`listedByDefault: false`)। नए उपयोगकर्ताओं को **`dsh-policy-ledger`** अपनाना चाहिए।

`dsh-install-audit` (Cordis पंक्ति ID `perrylink-install-audit`) इंस्टॉल से पहले स्थानीय निर्देशिका, `.tgz` या npm पैकेज का स्थिर स्कैन कर 0–100 स्कोर तथा `pass` / `review` / `block` अनुशंसा देता है।

## त्वरित शुरुआत

1. स्थानीय निर्देशिका या टारबॉल पर सीधे CLI चलाएँ:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. `install_audit` टूल के रूप में DSH में जोड़ने के लिए (केवल संगतता रखरखाव; नए सेटअप के लिए `dsh-policy-ledger` चुनें):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. पहला प्रॉम्प्ट आज़माएँ:

> `/abs/path/to/plugin` पर `install_audit` चलाएँ और इंस्टॉल स्क्रिप्ट, रनटाइम हुक व `cordis.patch.yml` ओवरराइड जांचें।

## मुख्य क्षमताएँ

- **इंस्टॉल-स्क्रिप्ट पहचान**: `preinstall`, `install`, और `postinstall` को गंभीर (critical) मानता है।
- **रनटाइम व होस्ट सतह जांच**: `child_process`, `exec`, `spawn`, `eval`, `new Function`, `process.env`, फ़ाइल लेखन व बाहरी URL चिह्नित करता है।
- **Cordis पैच पंक्ति ऑडिट**: `insert` को होस्ट-लक्षित `override` / `remove` से अलग करता है।
- **निर्धारित स्कोरिंग और रिपोर्ट**: 100 अंक से शुरू (40/20/8/2 कटौती), टर्मिनल, `--json` और `--html --out` रिपोर्ट (एग्ज़िट कोड `0`/`1`/`2`)।

## कमांड, टूल और UI

| सतह | नाम | उपयोग |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | स्थानीय निर्देशिका, `.tgz` या npm स्पेक ऑडिट (`--allow-network`, `--json`, `--html --out`) |
| एजेंट टूल | `install_audit` | DSH के भीतर `{ "path": "/abs/path/to/plugin" }` का ऑफ़लाइन ऑडिट |

पूर्ण CLI विकल्प और गंभीरता तालिका [docs/configuration.md](docs/configuration.md) में देखें।

## कॉन्फ़िगरेशन

`package.json` में `listedByDefault: false` घोषित है; `cordis.patch.yml` में स्कैन सीमा कॉन्फ़िगर की जा सकती है:

| कुंजी | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `maxFiles` | `500` | `install_audit` द्वारा प्रति स्थानीय प्लगइन निर्देशिका स्कैन की जाने वाली अधिकतम फ़ाइलें |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## सुरक्षा सीमाएँ और संगतता

- **तथ्य रिपोर्ट, मैलवेयर निर्णय नहीं**: संकेत केवल मानवीय समीक्षा के लिए हैं; स्वच्छ रिपोर्ट सुरक्षा की गारंटी नहीं देती।
- **ऑफ़लाइन रनटाइम टूल**: DSH के भीतर `install_audit` कभी नेटवर्क का उपयोग नहीं करता; केवल CLI `--allow-network` बिना स्क्रिप्ट चलाए अस्थायी पैक जांचता है।
- **कोई होस्ट प्री-इंस्टॉल ब्लॉक हुक नहीं**: प्लगइन इंस्टॉल से पहले मैन्युअल रूप से ऑडिट चलाएँ।
- **संगतता व माइग्रेशन**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, शून्य रनटाइम निर्भरता। `2026-12-06` को अप्रचलित — `dsh-policy-ledger` पर जाएँ ([docs/family.md](docs/family.md))।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत जारी। विवरण के लिए [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/MARKET-zh.md](docs/MARKET-zh.md) देखें।
