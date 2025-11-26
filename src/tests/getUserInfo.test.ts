import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Get_UserInfo } from '../tools/getUserInfo.js';
import { UserInfo } from '../types/userInfoTypes.js';

// fetchをグローバルでモック
const mockFetch = vi.fn();
global.fetch = mockFetch;

// 成功レスポンスのヘルパー関数
const createSuccessResponse = (data: UserInfo) => ({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: async () => data,
});

// エラーレスポンスのヘルパー関数
const createErrorResponse = (status: number, statusText: string, errorData: object = {}) => ({
    ok: false,
    status,
    statusText,
    json: async () => errorData,
});

describe('Get_UserInfo', () => {
    const mockAccessToken = 'test_access_token_12345';
    
    beforeEach(() => {
        // テスト前に環境変数をセット
        process.env.THREADS_ACCESS_TOKEN = mockAccessToken;
        vi.clearAllMocks();
    });

    afterEach(() => {
        // テスト後に環境変数をクリア
        delete process.env.THREADS_ACCESS_TOKEN;
    });

    it('正しいURLでAPIを呼び出すこと', async () => {
        const mockUserInfo: UserInfo = {
            id: '123456789',
            username: 'testuser',
            name: 'Test User',
            threads_biography: 'This is a test bio',
        };

        mockFetch.mockResolvedValueOnce(createSuccessResponse(mockUserInfo));

        await Get_UserInfo();

        // fetchが正しいURLで呼ばれたか確認
        expect(mockFetch).toHaveBeenCalledTimes(1);
        expect(mockFetch).toHaveBeenCalledWith(
            `https://graph.threads.net/v1.0/me?fields=id,username,name,threads_profile_picture_url,threads_biography,is_verified&access_token=${mockAccessToken}`
        );
    });

    it('APIからのレスポンスを正しく返すこと', async () => {
        const mockUserInfo: UserInfo = {
            id: '123456789',
            username: 'testuser',
            name: 'Test User',
            threads_biography: 'This is a test bio',
        };

        mockFetch.mockResolvedValueOnce(createSuccessResponse(mockUserInfo));

        const result = await Get_UserInfo();

        // 返り値が正しいか確認
        expect(result).toEqual(mockUserInfo);
        expect(result.id).toBe('123456789');
        expect(result.username).toBe('testuser');
        expect(result.name).toBe('Test User');
        expect(result.threads_biography).toBe('This is a test bio');
    });

    it('ネットワークエラー時にエラーをスローすること', async () => {
        mockFetch.mockRejectedValueOnce(new Error('Network error'));

        await expect(Get_UserInfo()).rejects.toThrow('Network error');
    });

    it('UserInfo型のオブジェクトを返すこと', async () => {
        const mockUserInfo: UserInfo = {
            id: '987654321',
            username: 'another_user',
            name: 'Another User',
            threads_biography: 'Another bio',
        };

        mockFetch.mockResolvedValueOnce(createSuccessResponse(mockUserInfo));

        const result = await Get_UserInfo();

        // 必要なプロパティが存在するか確認
        expect(result).toHaveProperty('id');
        expect(result).toHaveProperty('username');
        expect(result).toHaveProperty('name');
        expect(result).toHaveProperty('threads_biography');
    });

    // 新しいエラーハンドリングのテスト
    it('アクセストークンが未設定の場合にエラーをスローすること', async () => {
        delete process.env.THREADS_ACCESS_TOKEN;

        await expect(Get_UserInfo()).rejects.toThrow('THREADS_ACCESS_TOKEN is not set');
    });

    it('HTTPステータスエラー（401）の場合にエラーをスローすること', async () => {
        const errorData = { error: { message: 'Invalid access token' } };
        mockFetch.mockResolvedValueOnce(createErrorResponse(401, 'Unauthorized', errorData));

        await expect(Get_UserInfo()).rejects.toThrow('API request failed: 401 Unauthorized');
    });

    it('HTTPステータスエラー（500）の場合にエラーをスローすること', async () => {
        mockFetch.mockResolvedValueOnce(createErrorResponse(500, 'Internal Server Error'));

        await expect(Get_UserInfo()).rejects.toThrow('API request failed: 500 Internal Server Error');
    });

    it('Threads APIエラーレスポンスの場合にエラーをスローすること', async () => {
        const apiErrorResponse = {
            error: { message: 'Rate limit exceeded' }
        };
        mockFetch.mockResolvedValueOnce({
            ok: true,
            status: 200,
            statusText: 'OK',
            json: async () => apiErrorResponse,
        });

        await expect(Get_UserInfo()).rejects.toThrow('Threads API error: Rate limit exceeded');
    });
});

// 統合テスト（実際のAPIを呼び出す場合）
// 環境変数 THREADS_ACCESS_TOKEN が設定されている場合のみ実行
describe.skipIf(!process.env.THREADS_ACCESS_TOKEN_REAL)('Get_UserInfo 統合テスト', () => {
    beforeEach(() => {
        // 実際のfetchを使用するためモックをリセット
        global.fetch = globalThis.fetch;
        process.env.THREADS_ACCESS_TOKEN = process.env.THREADS_ACCESS_TOKEN_REAL;
    });

    it('実際のAPIからユーザー情報を取得できること', async () => {
        const result = await Get_UserInfo();

        // 基本的な構造の確認
        expect(result).toHaveProperty('id');
        expect(result).toHaveProperty('username');
        expect(typeof result.id).toBe('string');
        expect(typeof result.username).toBe('string');
        
        console.log('取得したユーザー情報:', result);
    });
});

