import { get, put } from '@vercel/blob';

const DESIGN_BLOB_PATH = 'khu-pho-35/current-design.json';
const MAX_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4 MB safety limit (Vercel body limit is 4.5 MB)

interface SavedDesignPayload {
  version: number;
  preset: {
    id: string;
    name: string;
    width: number;
    height: number;
    desc: string;
  };
  bgColor: string;
  canvas: Record<string, unknown>;
  updatedAt: string;
}

const NO_CACHE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

function isValidDesignInput(body: unknown): body is Omit<SavedDesignPayload, 'updatedAt' | 'version'> {
  if (!body || typeof body !== 'object') return false;
  const obj = body as Record<string, unknown>;

  if (!obj.preset || typeof obj.preset !== 'object') return false;
  const preset = obj.preset as Record<string, unknown>;
  if (
    typeof preset.id !== 'string' ||
    typeof preset.name !== 'string' ||
    typeof preset.width !== 'number' ||
    typeof preset.height !== 'number' ||
    preset.width < 100 ||
    preset.width > 4096 ||
    preset.height < 100 ||
    preset.height > 4096
  ) {
    return false;
  }

  if (typeof obj.bgColor !== 'string' || obj.bgColor.length > 32) return false;
  if (!obj.canvas || typeof obj.canvas !== 'object') return false;

  return true;
}

export async function GET() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return new Response(
      JSON.stringify({ exists: false, data: null, error: 'Cloud storage chưa được cấu hình.' }),
      { status: 503, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const result = await get(DESIGN_BLOB_PATH, {
      access: 'public',
      useCache: false,
    });

    if (!result || result.statusCode !== 200 || !result.stream) {
      return new Response(JSON.stringify({ exists: false, data: null }), {
        status: 200,
        headers: NO_CACHE_HEADERS,
      });
    }

    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text) as SavedDesignPayload;

    return new Response(JSON.stringify({ exists: true, data: parsed }), {
      status: 200,
      headers: NO_CACHE_HEADERS,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.toLowerCase().includes('not found') || message.includes('404')) {
      return new Response(JSON.stringify({ exists: false, data: null }), {
        status: 200,
        headers: NO_CACHE_HEADERS,
      });
    }
    console.error('GET /api/design error:', err);
    return new Response(
      JSON.stringify({ exists: false, data: null, error: 'Không thể tải bản thiết kế đã lưu.' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Cloud storage chưa được cấu hình.' }),
      { status: 503, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Dung lượng thiết kế quá lớn (tối đa 4MB). Hãy giảm kích thước ảnh chèn thêm.',
        }),
        { status: 413, headers: NO_CACHE_HEADERS }
      );
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      return new Response(
        JSON.stringify({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    if (!isValidDesignInput(parsedBody)) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Cấu trúc dữ liệu thiết kế không hợp lệ.' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const updatedAt = new Date().toISOString();
    const payload: SavedDesignPayload = {
      version: 1,
      preset: {
        id: parsedBody.preset.id.slice(0, 64),
        name: parsedBody.preset.name.slice(0, 80),
        width: Math.round(parsedBody.preset.width),
        height: Math.round(parsedBody.preset.height),
        desc: typeof parsedBody.preset.desc === 'string' ? parsedBody.preset.desc.slice(0, 64) : '',
      },
      bgColor: parsedBody.bgColor,
      canvas: parsedBody.canvas,
      updatedAt,
    };

    await put(DESIGN_BLOB_PATH, JSON.stringify(payload), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0,
    });

    return new Response(JSON.stringify({ ok: true, updatedAt }), {
      status: 200,
      headers: NO_CACHE_HEADERS,
    });
  } catch (err) {
    console.error('POST /api/design error:', err);
    return new Response(
      JSON.stringify({ ok: false, error: 'Lỗi máy chủ khi lưu bản thiết kế.' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
