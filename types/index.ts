export interface FoodSuggestion {
    id: string;
    client_idempotency_key: string;
    source_user_id: string;
    ten_quan: string;
    ten_mon: string | null;
    dia_chi: string;
    thanh_pho: string;
    latitude: number | null;
    longitude: number | null;
    status: 'pending' | 'approved' | 'rejected';
    raw_ai_data: string | null;
    rejection_reason: string | null;
    admin_note: string | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    merged_food_id: string | null;
    client_created_at: string;
    server_received_at: string;
    approved_at: string | null;
    user_name: string | null;
    user_avatar_url: string | null;
}

export interface PaginationInfo {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface SuggestionsResponse {
    data: FoodSuggestion[];
    pagination: PaginationInfo;
}

export interface ContributionStats {
    user_id: string;
    total_submitted: number;
    total_approved: number;
    total_rejected: number;
    contribution_points: number;
    level: number;
    last_contributed_at: string | null;
    updated_at: string;
}

export interface MissingDataItem {
    query_text: string;
    count: number;
    district: string | null;
}

export interface ApproveRequest {
    suggestion_ids: string[];
    admin_id?: string;
}

export interface RejectRequest {
    reason?: string;
    note?: string;
    admin_id?: string;
}
