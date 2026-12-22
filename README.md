# XTN Academy — अंतर्गत कोचिंग क्लास ERP प्रणाली

इयत्ता १२ वी पर्यंतच्या कोचिंग क्लाससाठी **मराठी (Marathi)** भाषेतील अंतर्गत ERP प्रणाली.  
फक्त **शिक्षक (Teacher)** आणि **विद्यार्थी (Student)** यांच्यासाठी मर्यादित. पालकांना WhatsApp द्वारे स्वयंचलित संदेश पाठवले जातात.

## कार्यप्रणाली (Modules)

- **लॉगिन पोर्टल:** शिक्षक लॉगिन, विद्यार्थी लॉगिन आणि पासवर्ड रीसेट (Forgot Password).
- **शिक्षक डॅशबोर्ड:**
  - आजच्या बॅचेस, प्रलंबित हजेरी व अलीकडील अपलोड्सचा सारांश
  - बॅच व तारखेनुसार हजेरी (`हजर` / `गैरहजर`) — जतन केल्यावर गैरहजर विद्यार्थ्यांच्या पालकांसाठी मराठी WhatsApp संदेश तयार होतात
  - अभ्यास साहित्य वितरण (PDF / इमेज फाइल अपलोड आणि Google Drive लिंक्स)
  - फी बाकी व्यवस्थापन आणि वैयक्तिक / बॅच WhatsApp स्मरणपत्रे
  - मराठी WhatsApp टेम्पलेट्स व संदेश नोंदी
- **विद्यार्थी डॅशबोर्ड:**
  - वैयक्तिक हजेरी टक्केवारी आणि दिवसनिहाय नोंद
  - बॅचनुसार अभ्यास साहित्य व Google Drive लिंक्स
  - एकूण फी, जमा, बाकी, अंतिम तारीख आणि मागील व्यवहार

## प्रकल्प रचना

```text
├── backend/
│   ├── README.md
│   └── API_INTEGRATION.md      # WhatsApp Business API व Google Drive दस्तऐवज
└── src/
    ├── app/App.tsx             # Role-based flat routing (Teacher / Student)
    ├── config/
    │   ├── mr.ts               # मराठी UI शब्दकोश (Label dictionary)
    │   ├── site.ts
    │   └── whatsappTemplates.ts # मराठी WhatsApp संदेश टेम्पलेट्स
    ├── mocks/erpData.ts
    ├── services/erpService.ts
    └── pages/
        ├── LoginPage.tsx
        ├── TeacherDashboard.tsx
        └── StudentDashboard.tsx
```

## सुरू करण्याची पद्धत

```bash
npm install
npm run dev
```

`.env.example` मधील `VITE_API_BASE_URL` व `VITE_USE_MOCK_API` सेट करून लाइव्ह Django REST API जोडता येईल.
