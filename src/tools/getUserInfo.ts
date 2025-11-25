import { UserInfo } from "../types/textPostTypes.js";

export const Get_UserInfo = async (): Promise<UserInfo> => {
    const accessToken = process.env.THREADS_ACCESS_TOKEN;
    const response = await fetch(`https://graph.threads.net/v1.0/me?fields=id,username,name,threads_profile_picture_url,threads_biography,is_verified&access_token=${accessToken}`);
    const data = await response.json();
    return data as UserInfo;
}