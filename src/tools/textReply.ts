import { PostContainerResponse } from "../types/textPostTypes.js";
import { PostPublishResponse } from "../types/textPostTypes.js";
import { PostResultError } from "../types/textPostTypes.js";
import { PostResultSuccess } from "../types/textPostTypes.js";
import { Get_UserInfo } from "./getUserInfo.js";
import { parseThreadsResponse } from "./threadsApi.js";

export const Reply_Text = async ({ message, reply_id }: { message: string, reply_id: string }): Promise<PostResultSuccess | PostResultError> => {
    const access_token = process.env.THREADS_ACCESS_TOKEN;
    const buildErrorResult = (error: string): PostResultError => ({
        status: "failed",
        error
    });
    const withDetail = (fallback: string, detail?: string | null): PostResultError => {
        return buildErrorResult(detail ? `${fallback}: ${detail}` : fallback);
    };

    if (!access_token) {
        return buildErrorResult("THREADS_ACCESS_TOKEN is not set");
    }

    try {
        const response_user_info = await Get_UserInfo();
        const user_id = response_user_info.id;

        const base_url = `https://graph.threads.net/v1.0/${user_id}/threads`;

        const payload = {
            "media_type": "TEXT",
            "text": message,
            "reply_to_id": reply_id,
            "access_token": access_token
        }

        const container_response = await fetch(base_url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });
        const container_parsed = await parseThreadsResponse<PostContainerResponse>(container_response);
        if (!container_parsed.ok) {
            return withDetail("Failed to create container", container_parsed.error);
        }
        const container_result = container_parsed.data;

        if (!container_result.id) {
            return withDetail("Failed to create container", "Missing container id");
        }

        const publish_url = `https://graph.threads.net/${user_id}/threads_publish`;

        const publish_response = await fetch(publish_url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "creation_id": container_result.id,
                "access_token": access_token
            })
        });
        const publish_parsed = await parseThreadsResponse<PostPublishResponse>(publish_response);
        if (!publish_parsed.ok) {
            return withDetail("Failed to publish post reply", publish_parsed.error);
        }
        const publish_result = publish_parsed.data;

        if (publish_result.id) {
            const success_result: PostResultSuccess = {
                status: "success",
                id: publish_result.id
            };
            return success_result;
        } else {
            return withDetail("Failed to publish post reply", "Missing publish id");
        }

    } catch (e) {
        const detail = e instanceof Error ? e.message : String(e);
        return buildErrorResult(detail || "Unknown error");
    }
}
