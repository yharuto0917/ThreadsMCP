type ThreadsApiResult<T> =
    | { ok: true; data: T }
    | { ok: false; error: string };

const readResponseBody = async (response: Response): Promise<unknown> => {
    const text = await response.text();
    if (!text) {
        return null;
    }
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
};

const normalizeDetail = (value: unknown): string | null => {
    if (value === null || value === undefined) {
        return null;
    }
    if (typeof value === "string") {
        return value;
    }
    if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
        return String(value);
    }
    try {
        return JSON.stringify(value);
    } catch {
        return String(value);
    }
};

const extractThreadsError = (body: unknown): string | null => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return null;
    }
    if (!("error" in body)) {
        return null;
    }
    const errorValue = (body as { error?: unknown }).error;
    if (!errorValue) {
        return "Unknown error";
    }
    if (typeof errorValue === "string") {
        return errorValue;
    }
    if (typeof errorValue === "object" && errorValue !== null && "message" in errorValue) {
        const message = (errorValue as { message?: unknown }).message;
        if (typeof message === "string") {
            return message;
        }
    }
    return normalizeDetail(errorValue) ?? "Unknown error";
};

export const parseThreadsResponse = async <T>(response: Response): Promise<ThreadsApiResult<T>> => {
    const body = await readResponseBody(response);

    if (!response.ok) {
        const detail = extractThreadsError(body) ?? normalizeDetail(body);
        const suffix = detail ? ` - ${detail}` : "";
        return {
            ok: false,
            error: `API request failed: ${response.status} ${response.statusText}${suffix}`
        };
    }

    const threadsError = extractThreadsError(body);
    if (threadsError) {
        return {
            ok: false,
            error: `Threads API error: ${threadsError}`
        };
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        const detail = normalizeDetail(body);
        return {
            ok: false,
            error: `Unexpected response format${detail ? `: ${detail}` : ""}`
        };
    }

    return { ok: true, data: body as T };
};
