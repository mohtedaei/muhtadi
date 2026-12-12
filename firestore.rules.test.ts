/**
 * Phase 0 Security Test Specification for Firestore Security Rules.
 * Run against the Firebase Emulator Suite (`@firebase/rules-unit-testing`)
 * to assert all 12 Dirty Dozen adversarial payloads fail with PERMISSION_DENIED.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Unauthenticated write to site_content/main is denied',
    operation: 'set',
    path: 'site_content/main',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Unverified admin email cannot bypass email_verified gate',
    operation: 'set',
    path: 'site_content/main',
    auth: { uid: 'spoof-1', email: 'primary-admin@example.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Non-admin cannot self-register into admins/{uid}',
    operation: 'set',
    path: 'admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Inquiry creation with ghost field adminReply is denied',
    operation: 'create',
    path: 'inquiries/inq-ghost',
    auth: null,
    payload: {
      id: 'inq-ghost',
      senderName: 'زائر',
      category: 'العقيدة والفكر',
      question: 'سؤال اختباري يتجاوز الحد الأدنى للأحرف المطلوبة',
      status: 'جديد',
      adminReply: 'injected',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Inquiry creation bypassing status=جديد is denied',
    operation: 'create',
    path: 'inquiries/inq-status',
    auth: null,
    payload: {
      id: 'inq-status',
      senderName: 'زائر',
      category: 'العقيدة والفكر',
      question: 'سؤال اختباري يتجاوز الحد الأدنى للأحرف المطلوبة',
      status: 'منشور',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Inquiry creation with spoofed client timestamp is denied',
    operation: 'create',
    path: 'inquiries/inq-time',
    auth: null,
    payload: {
      id: 'inq-time',
      senderName: 'زائر',
      category: 'العقيدة والفكر',
      question: 'سؤال اختباري يتجاوز الحد الأدنى للأحرف المطلوبة',
      status: 'جديد',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Unauthenticated list query on inquiries is denied',
    operation: 'list',
    path: 'inquiries',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. Non-admin authenticated get on inquiries/{id} is denied',
    operation: 'get',
    path: 'inquiries/inq-1',
    auth: { uid: 'guest-1', email: 'guest@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Invalid document ID characters are rejected by isValidId()',
    operation: 'create',
    path: 'inquiries/bad$id!',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Oversized inquiry question (> 2000 chars) is rejected',
    operation: 'create',
    path: 'inquiries/inq-big',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Audit log update is denied even for verified admins',
    operation: 'update',
    path: 'audit_logs/aud-1',
    auth: { uid: 'admin-1', email: 'primary-admin@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Unauthenticated list enumeration on site_content is denied',
    operation: 'list',
    path: 'site_content',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
];
