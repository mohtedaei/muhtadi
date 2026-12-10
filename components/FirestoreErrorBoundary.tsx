'use client';

import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'حدث خلل غير متوقع أثناء الاتصال بقاعدة البيانات.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed.error?.toLowerCase().includes('permission')) {
        readable =
          'تعذر إتمام العملية لعدم توفر صلاحية الوصول المطلوبة في قاعدة البيانات.';
      } else if (parsed.error?.toLowerCase().includes('offline')) {
        readable = 'يتعذر الاتصال بالخادم حالياً، يرجى التحقق من اتصال الإنترنت.';
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-[280px] items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center shadow-xs"
        >
          <div className="max-w-md space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#B45309]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-base font-bold text-[#0A3634]">
              تعذر تحميل البيانات من السحابة
            </h2>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0A3634] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#082B29]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
