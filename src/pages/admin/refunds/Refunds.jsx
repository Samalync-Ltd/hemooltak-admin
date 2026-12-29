import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { SkeletonRows } from '../../../components/common/Loader';
import { PaymentPurposeAr } from '../../../constants/enums';
import {
  getCommissionRefunds, getPaymentRefunds,
  adminMarkCommissionRefunded, adminMarkPaymentRefunded, toArabicError,
} from '../../../services/firebaseAdmin';

const money = (n) => `${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} ر.س`;
const date = (d) => (d ? d.toLocaleString('ar-SA') : '—');
const th = { padding: '12px 16px' };
const td = { padding: '16px' };

/**
 * Money owed back (INTEGRATION.md §20.5). The admin refunds it by hand in
 * the MyFatoorah dashboard, then records it here.
 */
export const Refunds = () => {
  const [commissions, setCommissions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // { kind: 'commission' | 'payment', id } — the row whose note form is open.
  const [target, setTarget] = useState(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState('');
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [c, p] = await Promise.all([getCommissionRefunds(), getPaymentRefunds()]);
      setCommissions(c);
      setPayments(p);
    } catch (err) {
      console.error(err);
      setError(toArabicError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const open = (kind, id) => {
    setTarget({ kind, id });
    setNote('');
    setFormError('');
    setDone('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const text = note.trim();
    if (target.kind === 'payment' && !text) {
      setFormError('يرجى كتابة ملاحظة، مثل رقم مرجع الاسترجاع في ماي فاتورة.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (target.kind === 'commission') await adminMarkCommissionRefunded(target.id, text);
      else await adminMarkPaymentRefunded(target.id, text);
      setDone('تم تسجيل الاسترجاع.');
      setTarget(null);
      await load();
    } catch (err) {
      setFormError(toArabicError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const noteForm = (kind, id) => target?.kind === kind && target.id === id && (
    <tr>
      <td colSpan={6} style={{ padding: 16, background: 'var(--color-bg, #f8fafc)' }}>
        <form onSubmit={submit} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 260px' }}>
            <Input
              label={kind === 'payment' ? 'ملاحظة (مطلوبة)' : 'ملاحظة (اختيارية)'}
              placeholder="مثال: رقم مرجع الاسترجاع 12345"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
            />
          </div>
          <Button type="submit" isLoading={submitting}>{submitting ? 'جاري التسجيل' : 'تأكيد'}</Button>
          <Button type="button" variant="outline" onClick={() => setTarget(null)} disabled={submitting}>تراجع</Button>
        </form>
        {formError && <div style={{ color: 'var(--color-error)', marginTop: 8 }}>{formError}</div>}
      </td>
    </tr>
  );

  const shipmentLink = (shipmentId, label) => (
    <a
      href={`/admin/shipments/${shipmentId}`}
      onClick={(e) => { e.preventDefault(); navigate(`/admin/shipments/${shipmentId}`); }}
      style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}
    >
      {label}
    </a>
  );

  const empty = (text) => <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>{text}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>المبالغ المستحقة الاسترجاع</h2>
        <Button variant="outline" onClick={load}>تحديث</Button>
      </div>
      <p className="text-helper" style={{ margin: 0 }}>يتم الاسترجاع يدوياً من لوحة ماي فاتورة، ثم يُسجَّل هنا.</p>
      {done && <div style={{ color: 'var(--color-success)', fontWeight: 600 }}>{done}</div>}
      {error && <div style={{ color: 'var(--color-error)' }}>{error}</div>}

      <Card>
        <h3 style={{ marginTop: 0 }}>عمولات رحلات تُسترجع للناقل</h3>
        <p className="text-helper">ألغى الشاحن الرحلة بعد أن دفع الناقل العمولة.</p>
        {loading ? <SkeletonRows rows={3} columns={6} label="جاري التحميل" /> : commissions.length === 0 ? empty('لا توجد عمولات مستحقة الاسترجاع') : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: 14 }}>
                  <th style={th}>الرحلة</th><th style={th}>الناقل</th><th style={th}>المبلغ</th>
                  <th style={th}>تاريخ الدفع</th><th style={th}>تاريخ الإلغاء</th><th style={th}>الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {commissions.map((r) => (
                  <React.Fragment key={r.id}>
                    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ ...td, fontSize: 13 }}>{r.shipmentId ? shipmentLink(r.shipmentId, r.id) : r.id}</td>
                      <td style={td}>{r.carrierName}</td>
                      <td style={{ ...td, fontWeight: 600 }}>{money(r.amount)}</td>
                      <td style={td}>{date(r.paidAt)}</td>
                      <td style={td}>{date(r.cancelledAt)}</td>
                      <td style={td}><Button onClick={() => open('commission', r.id)}>تم الاسترجاع</Button></td>
                    </tr>
                    {noteForm('commission', r.id)}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <h3 style={{ marginTop: 0 }}>مدفوعات لم تُطبَّق</h3>
        <p className="text-helper">دُفعت ولم يمكن تطبيقها، مثل عمولة دُفعت بعد إلغاء الرحلة.</p>
        {loading ? <SkeletonRows rows={3} columns={6} label="جاري التحميل" /> : payments.length === 0 ? empty('لا توجد مدفوعات مستحقة الاسترجاع') : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: 14 }}>
                  <th style={th}>رقم العملية</th><th style={th}>المستخدم</th><th style={th}>النوع</th>
                  <th style={th}>المبلغ</th><th style={th}>التاريخ</th><th style={th}>الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <React.Fragment key={p.id}>
                    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ ...td, fontSize: 13 }}>{p.id}</td>
                      <td style={td}>
                        <a
                          href={`/admin/accounts/${p.uid}`}
                          onClick={(e) => { e.preventDefault(); navigate(`/admin/accounts/${p.uid}`); }}
                          style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}
                        >
                          {p.userName}
                        </a>
                      </td>
                      <td style={td}>{PaymentPurposeAr[p.purpose] || p.purpose}</td>
                      <td style={{ ...td, fontWeight: 600 }}>{money(p.amount)}</td>
                      <td style={td}>{date(p.paidAt)}</td>
                      <td style={td}><Button onClick={() => open('payment', p.id)}>تم الاسترجاع</Button></td>
                    </tr>
                    {noteForm('payment', p.id)}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
