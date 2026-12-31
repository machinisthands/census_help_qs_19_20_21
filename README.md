# സെൻസസ് കോഡ് സഹായി

## GitHub Pages
1. പുതിയ public repository ഉണ്ടാക്കി `index.html` അപ്‌ലോഡ് ചെയ്യുക.
2. Settings → Pages → Deploy from a branch → `main` / root → Save.
3. കുറച്ച് കഴിഞ്ഞ് `https://<username>.github.io/<repo>/` തുറക്കുക.

## Firebase (വോട്ട് സേവ് ചെയ്യാൻ, നിർബന്ധമല്ല)
1. console.firebase.google.com-ൽ project, Web app, Firestore database ഉണ്ടാക്കുക.
2. കിട്ടുന്ന config `index.html`-ലെ `const FIREBASE=null;`-ൽ `null`-ന് പകരം ഒട്ടിക്കുക.
3. Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /votes/{id} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasOnly(['yes','no'])
        && request.resource.data.get('yes',0) - (resource == null ? 0 : resource.data.get('yes',0)) in [0,1]
        && request.resource.data.get('no',0) - (resource == null ? 0 : resource.data.get('no',0)) in [0,1];
    }
  }
}
```

## AI ബന്ധിപ്പിക്കാൻ
1. `codes.json`, `index.html` എന്നിവ GitHub-ൽ ഇടുക.
2. console.anthropic.com-ൽ API key എടുക്കുക (പണം കൊടുക്കണം). **ഒരു monthly spend limit വെക്കുക.**
3. Cloudflare → Workers → Create Worker → `worker.js`-ലെ കോഡ് ഒട്ടിച്ച് Deploy ചെയ്യുക.
4. Worker → Settings → Variables: `ANTHROPIC_API_KEY` (Secret), `SITE` = `https://<username>.github.io` (അവസാനം / വേണ്ട), `CODES_URL` = codes.json-ന്റെ പൂർണ്ണ ലിങ്ക്.
5. Worker-ന്റെ URL `index.html`-ലെ `const AI_URL="";`-ൽ ഇടുക.

API key ഒരിക്കലും GitHub-ൽ ഇടരുത്. SITE പരിശോധന ദുരുപയോഗം പൂർണ്ണമായി തടയില്ല; spend limit നിർബന്ധം.
