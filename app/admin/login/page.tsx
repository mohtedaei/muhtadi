'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Feather,
  Loader2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL } from '@/lib/firebase';
import {
  signInAdminWithGoogle,
  signOutAdmin,
  verifyAdminAccess,
} from '@/lib/cms-firestore';

export default function AdminLoginPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (!user) {
        setIsAuthorized(false);
        setCheckingAuth(false);
        return;
      }
      try {
        const ok = await verifyAdminAccess(user);
        setIsAuthorized(ok);
        if (ok) {
          router.replace('/admin');
        }
      } catch {
        setIsAuthorized(false);
      } finally {
        setCheckingAuth(false);
      }
    });
    return () => unsub();
  }, [router]);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setSigningIn(true);
    try {
      const user = await signInAdminWithGoogle();
      const ok = await verifyAdminAccess(user);
      setIsAuthorized(ok);
      if (ok) {
        router.replace('/admin');
      } else {
        setErrorMsg(
          `الحساب المسجل (${user.email ?? 'بدون بريد'}) غير مصرح له بإدارة الموقع. يرجى استخدام حساب المشرف المصرح له.`
        );
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        if (code === 'auth/unauthorized-domain') {
          setErrorMsg(
            `النطاق (${host}) غير مضاف ضمن Authorized Domains في Firebase Console → Authentication → Settings.`
          );
        } else if (code === 'auth/popup-blocked') {
          setErrorMsg(
            'المتصفح حظر النافذة المنبثقة. يرجى السماح بالنوافذ المنبثقة ثم المحاولة مجدداً.'
          );
        } else {
          setErrorMsg(
            `تعذر إتمام تسجيل الدخول عبر Google (${code || 'خطأ غير معروف'}).`
          );
        }
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg('');
    await signOutAdmin();
    setCurrentUser(null);
    setIsAuthorized(false);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F4F6F8] px-4 py-8 sm:px-6">
      {/* Top quick links */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A3634] text-[#D4A338] shadow-xs">
            <Feather className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0A3634]">لوحة الإدارة الذكية</p>
            <p className="text-xs text-[#6B7280]">
              موقع العلامة الشيخ عبدالعظيم المهتدي البحراني
            </p>
          </div>
        </div>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#0A3634] transition-colors hover:border-[#0A3634] hover:bg-[#EDF5F3]"
        >
          <span>معاينة الموقع الرئيسي</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Center Auth Card */}
      <div className="mx-auto my-8 w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="bg-[#0A3634] px-6 py-7 text-white">
          <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1 text-xs font-medium text-[#D4A338]">
            <ShieldCheck className="h-4 w-4" />
            <span>بوابة المشرفين وإدارة المحتوى</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold">تسجيل الدخول إلى لوحة التحكم</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#CFE0DF]">
            التحقق الآمن عبر Firebase Authentication لإدارة الأقسام العلمية والاستفسارات
            وسجل النشاطات الرقابية.
          </p>
        </div>

        <div className="space-y-4 p-6">
          {checkingAuth ? (
            <div className="flex items-center justify-center gap-3 py-8 text-sm font-bold text-[#0A3634]">
              <Loader2 className="h-5 w-5 animate-spin text-[#D4A338]" />
              <span>جارٍ التحقق من جلسة المشرف...</span>
            </div>
          ) : currentUser && isAuthorized ? (
            <div className="space-y-4 text-center">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                تم التحقق من صلاحية الحساب: <span dir="ltr">{currentUser.email}</span>
              </div>
              <button
                type="button"
                onClick={() => router.replace('/admin')}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D4A338] px-4 py-3 text-sm font-bold text-[#0A3634] transition-colors hover:bg-[#C5942B]"
              >
                <span>الدخول إلى لوحة التحكم الآن</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-[#D1E3DF] bg-[#EDF5F3] p-3.5 text-xs leading-relaxed text-[#0A3634]">
                <strong className="font-bold">حماية سحابية مفعلة:</strong> سجل الدخول
                بحساب Google المصرح له (<span dir="ltr">{BOOTSTRAPPED_ADMIN_EMAIL}</span>{' '}
                أو المشرفين المعتمدين) للوصول المباشر إلى قاعدة البيانات.
              </div>

              {currentUser && !isAuthorized && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-900">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>حساب غير مصرح له</span>
                  </div>
                  <p className="mt-1">
                    الحساب الحالي (<span dir="ltr">{currentUser.email}</span>) لا يملك
                    صلاحيات الإشراف على الموقع.
                  </p>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-[11px] font-bold text-rose-800 hover:bg-rose-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>تسجيل الخروج وتبديل الحساب</span>
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleLogin}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#D4A338] px-4 py-3.5 text-sm font-extrabold text-[#0A3634] transition-colors hover:bg-[#C5942B] disabled:opacity-60"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ فتح نافذة التحقق...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>تسجيل الدخول عبر حساب Google</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-[#6B7280]">
        لوحة الإدارة الذكية · مرتبطة بقاعدة البيانات السحابية Cloud Firestore
      </p>
    </div>
  );
}
