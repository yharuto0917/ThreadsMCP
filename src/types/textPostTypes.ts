export interface PostContainerResponse {
    id: string; // Threads Media Container ID
}

export interface PostPublishResponse {
    id: string | null; // Threads Media ID
}

export interface PostResultSuccess extends PostPublishResponse{
    status: "success";
    id: string;
}

export interface PostResultError {
    status: "failed";
    error: string; // Error message
}
