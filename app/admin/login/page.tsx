'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  Feather,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInfoMsg(
      'في المرحلة الأولى المفتوحة للمعاينة، يمكنك الدخول مباشرة إلى لوحة التحكم؛ وسيتم تفعيل التحقق عبر Firebase Auth في المرحلة الثانية.'
    );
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
            إدارة الأقسام العلمية، القوائم، الاستفسارات الواردة، وسجل النشاطات الرقابية.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#92400E]">
            <strong className="font-bold">تنبيه المرحلة الأولى:</strong> هذه الواجهة
            جاهزة للربط مع نظام التحقق (Firebase Authentication) في المرحلة الثانية،
            ويمكنك الدخول حالياً للمعاينة والإدارة المباشرة.
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold text-[#374151]"
            >
              البريد الإلكتروني الإداري
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@almuhtadi.org"
                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] py-2.5 pr-10 pl-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0A3634] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[#374151]"
            >
              كلمة المرور
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] py-2.5 pr-10 pl-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0A3634] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {infoMsg && (
            <p className="rounded-lg bg-[#EDF5F3] px-3 py-2 text-xs font-medium text-[#0A3634]">
              {infoMsg}
            </p>
          )}

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => router.push('/admin')}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D4A338] px-4 py-3 text-sm font-bold text-[#0A3634] transition-colors hover:bg-[#C5942B]"
            >
              <span>الدخول إلى لوحة التحكم الآن</span>
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#F9FAFB]"
            >
              <span>معاينة إشعار تفعيل المرحلة الثانية</span>
            </button>
          </div>
        </form>
      </div>

      <p className="text-center text-xs text-[#6B7280]">
        لوحة الإدارة الذكية · جميع التغييرات مرتبطة مباشرة بمحتوى الموقع
      </p>
    </div>
  );
}
