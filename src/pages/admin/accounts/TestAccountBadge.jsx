import React from 'react';
import { Card } from '../../../components/common/Card';

/**
 * Test accounts (INTEGRATION.md §22): a launch script deletes every account
 * marked here and keeps every other one, so marking is the risky direction —
 * it asks first; unmarking doesn't.
 */
export const TestAccountBadge = () => (
  <span style={{
    display: 'inline-block', marginInlineStart: 8, padding: '2px 8px', borderRadius: 999,
    fontSize: 12, fontWeight: 700, verticalAlign: 'middle',
    color: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, 0.1)', border: '1px solid rgba(124, 58, 237, 0.35)',
  }}>
    تجريبي
  </span>
);

export const TestAccountCard = ({ account, busy, onChange }) => {
  const marked = account.isTestAccount;
  const toggle = () => {
    if (!marked && !window.confirm('سيُحذف هذا الحساب نهائياً عند الإطلاق، مع كل بياناته. علِّمه فقط إن كان حساباً للاختبار أو العرض، وليس سائقاً أو شاحناً حقيقياً. متابعة؟')) return;
    onChange(!marked);
  };
  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0 }}>حساب تجريبي</h3>
          <div className="text-helper" style={{ marginTop: 4 }}>
            {marked
              ? `يُحذف هذا الحساب عند الإطلاق.${account.testAccountSetAt ? ` عُلِّم في ${account.testAccountSetAt.toLocaleString('ar-SA')}.` : ''}`
              : 'الحسابات المعلَّمة كتجريبية تُحذف عند الإطلاق. الحسابات غير المعلَّمة لا تُحذف.'}
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: busy ? 'wait' : 'pointer', fontWeight: 600 }}>
          <span>{marked ? 'مفعّل' : 'غير مفعّل'}</span>
          <input
            type="checkbox"
            role="switch"
            aria-label="حساب تجريبي"
            checked={marked}
            disabled={busy}
            onChange={toggle}
            style={{ width: 40, height: 22, accentColor: '#7c3aed', cursor: 'inherit' }}
          />
        </label>
      </div>
    </Card>
  );
};
