# API व Integration आवश्यकता दस्तऐवज (Backend Planning)

प्रकल्प: **XTN Academy — अंतर्गत कोचिंग क्लास ERP (इयत्ता १२ वी पर्यंत)**  
दिनांक: २२ डिसेंबर २०२६

---

## 1. प्रमाणीकरण (Authentication — फक्त शिक्षक व विद्यार्थी)

- **No Parent / Super-Admin Web Portal.** पालकांसाठी फक्त WhatsApp संदेश सेवा.
- `POST /api/v1/auth/login/` — `{ role: "teacher" | "student", identifier, password }` → JWT (`access`, `refresh`, `user`).
- `POST /api/v1/auth/password-reset/request/` — नोंदणीकृत मोबाईल किंवा ईमेलवर OTP / रीसेट लिंक.
- `POST /api/v1/auth/password-reset/confirm/` — `{ token, otp, new_password }`.

---

## 2. WhatsApp Business API Integration (Automated Parent Alerts)

### प्रदाता पर्याय
- **Meta WhatsApp Cloud API** (प्रत्यक्ष) किंवा अधिकृत BSP (Gupshup / Interakt / AiSensy).

### आवश्यक Environment Variables (`.env`)
```env
WHATSAPP_API_BASE_URL=https://graph.facebook.com/v21.0
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=
WHATSAPP_ABSENCE_TEMPLATE_NAME=xtn_absence_alert_mr
WHATSAPP_FEE_TEMPLATE_NAME=xtn_fee_reminder_mr
```

### मंजूर मराठी टेम्पलेट्स (Meta Template Approval)
1. **Absence Alert (`xtn_absence_alert_mr`)** — Category: `UTILITY`, Language: `mr`
   - Body parameters: `{{1}} student_name`, `{{2}} roll_no`, `{{3}} batch`, `{{4}} date`
   - Trigger: शिक्षकाने `POST /api/v1/attendance/submit/` केल्यावर **सर्व `गैरहजर` (Absent) विद्यार्थ्यांसाठी त्वरित asynchronous Celery job**.
2. **Fee Due Reminder (`xtn_fee_reminder_mr`)** — Category: `UTILITY`, Language: `mr`
   - Body parameters: `{{1}} student_name`, `{{2}} roll_no`, `{{3}} batch`, `{{4}} pending_amount`, `{{5}} due_date`
   - Trigger:
     - Manual: `POST /api/v1/notifications/fee-reminder/` (एक किंवा पूर्ण बॅच)
     - Scheduled (Celery Beat): अंतिम तारखेच्या ३ दिवस आधी आणि दर ७ दिवसांनी थकीत खात्यांसाठी.

### Webhook & Delivery Tracking
- `GET / POST /api/v1/webhooks/whatsapp/` — `sent`, `delivered`, `read`, `failed` स्थिती अद्यतन.
- Data model `NotificationLog`:
  - `id`, `student_id`, `parent_phone`, `type (absence | fee_reminder)`, `template_name`, `rendered_message_mr`, `provider_message_id`, `status`, `created_at`.

### Error Handling & Compliance
- मोबाईल क्रमांक E.164 फॉरमॅटमध्ये (`+91XXXXXXXXXX`) जतन करा.
- अयशस्वी संदेशांसाठी exponential backoff सह ३ वेळा retry.
- Opt-out flag (`whatsapp_opt_in`) विद्यार्थी/पालक नोंदीवर ठेवा.

---

## 3. Google Drive Resource Links व File Upload Integration

### अभ्यास साहित्य (`StudyMaterial`)
- समर्थित प्रकार:
  1. **Direct Upload** (`PDF`, `JPG`, `PNG`, कमाल आकार `20 MB`) → Object Storage (S3 / Cloud Storage) मध्ये सेव्ह करून signed URL देणे.
  2. **Google Drive URL** (`drive.google.com/file/d/...` किंवा `drive.google.com/drive/folders/...`).

### आवश्यक Validation व Metadata Extraction
- `POST /api/v1/materials/` — `{ title, grade, subject, batch_id, source_type: "file" | "drive", drive_url?, file? }`
- Google Drive URL साठी:
  - फक्त `https://drive.google.com/` आणि `https://docs.google.com/` allow-list.
  - File ID extract करून `preview_url` आणि `download_url` तयार करणे.
  - पर्यायी: Google Drive API v3 (`GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON`) वापरून title/mimeType/sharing permission (`anyone with link` किंवा संस्था domain) तपासणे.
- Student Access:
  - `GET /api/v1/student/materials/` — विद्यार्थ्याला फक्त त्याच्या बॅच आणि इयत्तेशी संबंधित साहित्य दिसेल.

---

## 4. Core REST Endpoints Summary

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/teacher/summary/` | Teacher | आजच्या बॅचेस, प्रलंबित हजेरी, अलीकडील अपलोड्स |
| `GET` | `/api/v1/attendance/?batch_id=&date=` | Teacher | बॅच व तारखेनुसार रोस्टर |
| `POST` | `/api/v1/attendance/submit/` | Teacher | हजेरी जतन + गैरहजर WhatsApp trigger |
| `GET` / `POST` | `/api/v1/materials/` | Teacher | अभ्यास साहित्य यादी / अपलोड / Drive लिंक |
| `DELETE` | `/api/v1/materials/:id/` | Teacher | साहित्य काढून टाका |
| `GET` | `/api/v1/fees/pending/?batch_id=` | Teacher | बॅचनुसार बाकी फी यादी |
| `POST` | `/api/v1/notifications/fee-reminder/` | Teacher | एक किंवा बॅच फी स्मरणपत्रे पाठवा |
| `GET` | `/api/v1/notifications/logs/` | Teacher | पाठवलेल्या WhatsApp संदेशांची यादी |
| `GET` | `/api/v1/student/attendance/` | Student | वैयक्तिक टक्केवारी व दिवसनिहाय नोंद |
| `GET` | `/api/v1/student/materials/` | Student | स्वतःच्या बॅचचे साहित्य |
| `GET` | `/api/v1/student/fees/` | Student | फी विवरण, अंतिम तारीख व व्यवहार |
