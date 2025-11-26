import { UserInfo } from "../types/userInfoTypes.js";

export const Get_UserInfo = async (): Promise<UserInfo> => {
    const accessToken = process.env.THREADS_ACCESS_TOKEN;
    
    // アクセストークンが設定されていない場合
    if (!accessToken) {
        throw new Error('THREADS_ACCESS_TOKEN is not set');
    }

    try {
        const response = await fetch(`https://graph.threads.net/v1.0/me?fields=id,username,name,threads_biography&access_token=${accessToken}`);
        
        // HTTPステータスエラーのチェック
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`API request failed: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        
        // レスポンスにエラーが含まれている場合（Threads API固有のエラー形式）
        if (data.error) {
            throw new Error(`Threads API error: ${data.error.message || JSON.stringify(data.error)}`);
        }

        return data as UserInfo;
    } catch (error) {
        // ネットワークエラーなどの場合
        if (error instanceof Error) {
            throw error;
        }
        throw new Error(`Unknown error occurred: ${String(error)}`);
    }
}