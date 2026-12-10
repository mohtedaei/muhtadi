import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_CMS_STATE } from '@/lib/cms-defaults';
import type { CmsState, IncomingInquiryItem } from '@/lib/cms-types';

const STORE_PATH = path.join(process.cwd(), '.cms-store.json');

async function readCmsStore(): Promise<CmsState> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    return {
      ...DEFAULT_CMS_STATE,
      ...parsed,
      settings: {
        ...DEFAULT_CMS_STATE.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return DEFAULT_CMS_STATE;
  }
}

async function writeCmsStore(state: CmsState): Promise<void> {
  await fs.writeFile(STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

function nowLabel(): string {
  try {
    return new Date().toLocaleString('ar-BH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date().toISOString();
  }
}

export async function GET() {
  const data = await readCmsStore();
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      type?: 'save' | 'addInquiry' | 'purgeCache' | 'resetDefaults';
      state?: CmsState;
      inquiry?: Omit<IncomingInquiryItem, 'status'>;
    };

    if (body.type === 'resetDefaults') {
      const resetState: CmsState = {
        ...DEFAULT_CMS_STATE,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            action: 'استعادة البيانات الافتراضية',
            section: 'النظام العام',
            details: 'تمت إعادة ضبط جميع الأقسام إلى النسخة الأصلية للموقع.',
            actor: 'المشرف العام',
            timestamp: nowLabel(),
            kind: 'update',
          },
        ],
      };
      await writeCmsStore(resetState);
      return NextResponse.json(resetState);
    }

    if (body.type === 'purgeCache') {
      const current = await readCmsStore();
      const next: CmsState = {
        ...current,
        settings: {
          ...current.settings,
          cacheVersion: current.settings.cacheVersion + 1,
          lastCachePurgeAt: new Date().toISOString(),
        },
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            action: 'تفريغ الكاش وتحديث الموقع',
            section: 'الكاش والأداء',
            details: `تحديث نسخة البيانات إلى الإصدار #${current.settings.cacheVersion + 1} وإرسال إشعار مزامنة للواجهة الأمامية.`,
            actor: 'المشرف العام',
            timestamp: nowLabel(),
            kind: 'cache' as const,
          },
          ...current.auditLogs,
        ].slice(0, 60),
      };
      await writeCmsStore(next);
      return NextResponse.json(next);
    }

    if (body.type === 'addInquiry' && body.inquiry) {
      const current = await readCmsStore();
      const newInq: IncomingInquiryItem = {
        ...body.inquiry,
        status: 'جديد',
      };
      const next: CmsState = {
        ...current,
        inquiries: [newInq, ...current.inquiries],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            action: 'استلام استفسار جديد من الواجهة',
            section: 'الاستفسارات الواردة',
            details: `${newInq.senderName}: «${newInq.question.slice(0, 60)}${newInq.question.length > 60 ? '...' : ''}»`,
            actor: 'زائر الموقع',
            timestamp: nowLabel(),
            kind: 'inquiry' as const,
          },
          ...current.auditLogs,
        ].slice(0, 60),
      };
      await writeCmsStore(next);
      return NextResponse.json(next);
    }

    if (body.type === 'save' && body.state) {
      await writeCmsStore(body.state);
      return NextResponse.json(body.state);
    }

    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to update CMS store' }, { status: 500 });
  }
}
