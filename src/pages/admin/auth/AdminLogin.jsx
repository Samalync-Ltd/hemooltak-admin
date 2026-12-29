import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  adminLogin,
  completeAdminMfaSignIn,
  getAdminMfaResolver,
  toArabicError,
} from '../../../services/firebaseAdmin';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mfaResolver, setMfaResolver] = useState(null);
  const [verificationCode, setVerificationCode] = useState('');
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('الرجاء إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);
    try {
      const session = await adminLogin(email, password);
      navigate(session.mfaRequired && !session.hasTotpFactor ? '/admin/mfa-enroll' : '/admin');
    } catch (err) {
      const resolver = getAdminMfaResolver(err);
      if (resolver) {
        setMfaResolver(resolver);
        setError('');
        return;
      }
      const code = err.code || '';
      setError(code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')
        ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
        : toArabicError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await completeAdminMfaSignIn(mfaResolver, verificationCode.trim());
      navigate('/admin');
    } catch (err) {
      setError(toArabicError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = mfaResolver ? handleMfaSignIn : handleLogin;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--color-primary)' // Use Hemooltak primary color
    }}>
      <Card style={{ width: '100%', maxWidth: 400, padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h2 style={{ color: 'var(--color-primary)' }}>بوابة الإدارة</h2>
          <p className="text-helper">قم بتسجيل الدخول للوصول إلى لوحة التحكم</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && (
            <div style={{ padding: 12, backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--color-error)', borderRadius: 8, fontSize: 14 }}>
              {error}
            </div>
          )}

          {mfaResolver ? (
            <Input
              label="رمز تطبيق المصادقة (6 أرقام)"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              required
            />
          ) : (
            <>
              <Input
                label="البريد الإلكتروني"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hemooltak.com"
                maxLength={254}
                required
              />

              <Input
                label="كلمة المرور"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                maxLength={128}
                required
              />
            </>
          )}

          <Button type="submit" variant="primary" isLoading={loading} style={{ marginTop: 8 }}>
            {loading ? 'جاري التحقق' : mfaResolver ? 'تأكيد الرمز' : 'تسجيل الدخول'}
          </Button>
          {mfaResolver && (
            <Button type="button" variant="outline" disabled={loading} onClick={() => { setMfaResolver(null); setVerificationCode(''); }}>
              العودة لتسجيل الدخول
            </Button>
          )}
        </form>
      </Card>
    </div>
  );
};
