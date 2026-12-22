/**
 * Automated Marathi (मराठी) WhatsApp Message Templates for Parents
 * Triggered asynchronously without requiring parent portal accounts.
 */

export interface AbsenceTemplateParams {
  studentName: string;
  rollNo: string;
  batchLabel: string;
  date: string;
  academyName?: string;
}

export interface FeeReminderTemplateParams {
  studentName: string;
  rollNo: string;
  batchLabel: string;
  pendingAmount: number;
  dueDate: string;
  academyName?: string;
}

export const ABSENCE_ALERT_TEMPLATE_PREVIEW = `नमस्कार पालक,
XTN Academy कडून महत्त्वाची सूचना.
आपला/आपली पाल्य {{student_name}} (रोल क्र.: {{roll_no}}, बॅच: {{batch}}) आज दिनांक {{date}} रोजी वर्गात गैरहजर होता/होती.
कृपया काही अडचण असल्यास वर्गाशी संपर्क साधा.
— XTN Academy`;

export const FEE_DUE_TEMPLATE_PREVIEW = `नमस्कार पालक,
XTN Academy कडून फी संदर्भात स्मरणपत्र.
आपला/आपली पाल्य {{student_name}} (रोल क्र.: {{roll_no}}, बॅच: {{batch}}) यांची रुपये {{pending_amount}} इतकी फी बाकी आहे.
अंतिम तारीख: {{due_date}}.
कृपया वेळेवर फी जमा करावी. आधीच भरली असल्यास या संदेशाकडे दुर्लक्ष करा.
— XTN Academy`;

export function buildAbsenceAlertMessage(params: AbsenceTemplateParams): string {
  const academy = params.academyName ?? 'XTN Academy';
  return [
    'नमस्कार पालक,',
    `${academy} कडून महत्त्वाची सूचना.`,
    `आपला/आपली पाल्य ${params.studentName} (रोल क्र.: ${params.rollNo}, बॅच: ${params.batchLabel}) आज दिनांक ${params.date} रोजी वर्गात गैरहजर होता/होती.`,
    'कृपया काही अडचण असल्यास वर्गाशी संपर्क साधा.',
    `— ${academy}`,
  ].join('\n');
}

export function buildFeeDueReminderMessage(
  params: FeeReminderTemplateParams,
): string {
  const academy = params.academyName ?? 'XTN Academy';
  const formattedAmount = new Intl.NumberFormat('en-IN').format(
    params.pendingAmount,
  );
  return [
    'नमस्कार पालक,',
    `${academy} कडून फी संदर्भात स्मरणपत्र.`,
    `आपला/आपली पाल्य ${params.studentName} (रोल क्र.: ${params.rollNo}, बॅच: ${params.batchLabel}) यांची रुपये ${formattedAmount} इतकी फी बाकी आहे.`,
    `अंतिम तारीख: ${params.dueDate}.`,
    'कृपया वेळेवर फी जमा करावी. आधीच भरली असल्यास या संदेशाकडे दुर्लक्ष करा.',
    `— ${academy}`,
  ].join('\n');
}

export function buildWhatsAppHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
