import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { Loader } from '../../../components/common/Loader';
import {
  enrollAdminTotp,
  generateAdminTotpSecret,
  adminLogout,
  subscribeToAdminSession,
  toArabicError,
} from '../../../services/firebaseAdmin';

export const AdminMfaEnrollment = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState(undefined);
  const [enrollment, setEnrollment] = useState(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => subscribeToAdminSession(setSession), []);

  const handleStart = async () => {
    setError('');
    setLoading(true);
    try {
      setEnrollment(await generateAdminTotpSecret());
    } catch (err) {
      setError(toArabicError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!enrollment) return;
    setError('');
    setLoading(true);
    try {
      await enrollAdminTotp(enrollment.secret, verificationCode.trim());
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(toArabicError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setError('');
    setLoading(true);
    try {
      await adminLogout();
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(toArabicError(err));
    } finally {
      setLoading(false);
    }
  };

  if (session === undefined) return <Loader variant="screen" label="جاري التحقق من الجلسة" />;
  if (!session) return <Navigate to="/admin/login" replace />;
  if (session.hasTotpFactor) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', backgroundColor: 'var(--color-primary)', padding: 16 }}>
        <Card style={{ width: '100%', maxWidth: 480, padding: 32, textAlign: 'center' }}>
          <h2>تطبيق المصادقة مفعّل</h2>
          <p className="text-helper">أُضيف عامل مصادقة لهذا الحساب. استخدم الرمز من تطبيق المصادقة عند تسجيل الدخول.</p>
          <Button onClick={() => navigate('/admin')}>العودة إلى لوحة الإدارة</Button>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', backgroundColor: 'var(--color-primary)', padding: 16 }}>
      <Card style={{ width: '100%', maxWidth: 520, padding: 32 }}>
        <h2 style={{ color: 'var(--color-primary)', marginTop: 0 }}>إعداد المصادقة الثنائية</h2>
        <p className="text-helper">
          اربط حساب الإدارة بتطبيق مصادقة يدعم رموز TOTP، مثل Google Authenticator أو Microsoft Authenticator.
          {session.mfaRequired && ' هذا الإعداد مطلوب لهذا الحساب قبل استخدام لوحة الإدارة.'}
          {' '}لا يغيّر التطبيق قيمة mfaRequired؛ يضبطها فريق الخلفية بعد إتمام التسجيل.
        </p>
        {!enrollment ? (
          <Button onClick={handleStart} isLoading={loading}>إنشاء رمز الإعداد</Button>
        ) : (
          <form onSubmit={handleEnroll} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <QRCodeSVG value={enrollment.qrCodeUrl} size={220} level="M" includeMargin />
            <p className="text-helper" style={{ textAlign: 'center' }}>
              امسح رمز QR من تطبيق المصادقة، أو أدخل المفتاح يدوياً:
            </p>
            <code dir="ltr" style={{ padding: 12, maxWidth: '100%', overflowWrap: 'anywhere', background: 'var(--color-background)', borderRadius: 8 }}>
              {enrollment.secretKey}
            </code>
            <Input
              label="رمز التحقق (6 أرقام)"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              required
            />
            <Button type="submit" isLoading={loading} disabled={verificationCode.length !== 6}>
              تأكيد وتفعيل
            </Button>
          </form>
        )}
        {error && <div role="alert" style={{ color: 'var(--color-error)', marginTop: 16 }}>{error}</div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
          <Button variant="outline" disabled={loading} onClick={() => navigate('/admin')}>العودة إلى لوحة الإدارة</Button>
          <Button variant="outline" disabled={loading} onClick={handleLogout}>تسجيل الخروج</Button>
        </div>
      </Card>
    </div>
  );
};
