import { Moment } from "moment";

export type NoticeInfo = {
    key?:number;
    title:string;
    content:string;
    sender:string;
    detachment?:number[];
    confirmed?:boolean;
};

export type ModalFooterProps = {
    onOk?:()=>void;
    onCancel?:()=>void;
    href?:string;
};

export type ModalArgs = {
    content:React.ReactNode;
    href?:string;
    footer?:React.ReactNode;
};

export type ModalRef = {
    openModal:(args:ModalArgs) => void;
    setIsModalOpen:(open:boolean) => void;
};

export type UserInfo = {
    id?:number;
    username?: string;
    email?: string;
    student_id?: string;
    phone_number?: string;
    password?: string;
    verification_code?: string;
    user_permission?: string;
};

export type DetachmentInfo = {
    id?: number;
    name?: string;
    date?: Moment[];
    start_date?: string;
    end_date?: string;
    detachment_leader: string[];
    detachment_member: string[];
    valid?: boolean;
    research_content?: string;
    member_num?: number;
    province?: string;
    city?: string;
};

export type ConnectionInfo = {
    id: number;
    detachment_name: string;
    leader: string;
    theme: string;
    duration: string;
    location: string;
    enterprise: string;
    government: string;
    venue: string;
};

export type ApprovalInfo = {
    id?: number;
    link?: string;
    sender_name?: string;
    status?: string;
    message?: string;
    reviewer?:{
        username?: string;
    };
};

export type ApprovalManageInfo = {
    "user-id"?:number[];
    username?:string[];
};

export type ApprovalReviewerInfo = {
    order?:number;
    reviewer?:UserInfo
}

export type HandbookInfo = {
    id?:number;
    title?:string;
    document_id?:string;
    url?:string;
    created_at?:string;
};

export type LetterInfo = {
    id?:number;
    filename?:string;
    sender?:UserInfo;
};

export type LetterStatusInfo = {
    letter?:LetterInfo;
    status?:string;
    reply?:LetterInfo;
};

export type LogInfo = {
    id?: number;
    date?: string;
    content?: string;
};

export type LogsInfo = {
    detachment?: DetachmentInfo;
    logs?: LogInfo[];
};

export type QuestionInfo = {
    question_idx?: number;
    question_text?: string;
    question_type?: string;
    options?: string[];
    min_score?: number;
    max_score?: number;
    step?: number;
    answer?: string | string[] | number;
};

export type VoteInfo = {
    id?: number;
    title?: string;
    permissions?: string[];
    questions?: QuestionInfo[];
    is_published?: boolean;
    is_closed?: boolean;
};

export type VoteAnswerInfo = {
    id?: number;
    answers?: QuestionInfo[];
};

export type VoteSubmissionInfo = {
    user_id?: number;
    answers?: QuestionInfo[];
};

export type UserGetByIdResponse = {
    user_info?:UserInfo;
    error?:string;
};

export type VoteGetResponse = {
    count?: number;
    next?: string;
    previous?: string;
    results?: VoteInfo[];
    error?: string;
};

export type VoteResultResponse = {
    results?:VoteSubmissionInfo[];
    error?:string;
};

export type UserInfoResponse = {
    message?:string;
    error?:string;
    "user-info"?:UserInfo;
};

export type MessageErrorResponse = {
    message?: string;
    error?: string;
};

export type UserSendEmailResponse = MessageErrorResponse;

export type UserRegisterResponse = MessageErrorResponse;

export type UserLoginResponse = {
    message?: string;
    user_info?: UserInfo;
    error?: string;
};

export type UserGetResponse = {
    count?:number;
    next?:string;
    previous?:string;
    results?:UserInfo[];
    error?:string;
};

export type UserModifyPermissionResponse = MessageErrorResponse;

export type DetachmentListResponse = {
    detachment?: DetachmentInfo[];
    error?: string;
};
export type DetachmentCreateResponse = MessageErrorResponse;
export type DetachmentDeactiveResponse = MessageErrorResponse;
export type DetachmentModifyResponse = MessageErrorResponse;
export type DetachmentDeleteResponse = MessageErrorResponse;
export type NoticeConfirmResponse = MessageErrorResponse;
export type NoticeSendResponse = MessageErrorResponse;

export type NoticeGetResponse = {
    notice?: NoticeInfo[];
    error?: string;
};

export type BaseGetListResponse = {
    count?:number;
    next?:string;
    previous?:string;
    error?:string;
};

export type NoticeQueryResponse = {
    results?:NoticeInfo[];
} & BaseGetListResponse;

export type NoticeQueryConfirmResponse = {
    title?:string;
    all_user?:string[];
    confirmed_user?:string[];
    error?:string;
};

export type ConnectionQueryResponse = {
    results?:ConnectionInfo[];
} & BaseGetListResponse;

export type ConnectionUploadRespose = MessageErrorResponse;

export type ApprovalSendResponse = MessageErrorResponse;

export type UserGetAllAdminResponse = {
    "all-admin"?:UserInfo[];
    error?:string;
};

export type ApprovalModifyResponse = MessageErrorResponse;
export type ApprovalPassResponse = MessageErrorResponse;
export type ApprovalApproveResponse = MessageErrorResponse;
export type ApprovalRejectResponse = MessageErrorResponse;
export type ApprovalManageResponse = MessageErrorResponse;

export type HandbookGetLinkResponse = {
    handbook?: HandbookInfo[];
    error?:string;
};

export type HandbookCreateResponse = HandbookInfo & MessageErrorResponse;
export type HandbookAddCoauthorResponse = MessageErrorResponse;
export type HandbookDeleteResponse = MessageErrorResponse;

export type UserFeishuBindResponse = {
    auth_url?:string;
    error?:string;
};

export type LetterTemplateUploadRespose = MessageErrorResponse;
export type LetterUploadRespose = MessageErrorResponse;
export type LetterDeleteRespose = MessageErrorResponse;

export type DetachmentOperationResponse =
    DetachmentDeactiveResponse |
    DetachmentModifyResponse |
    DetachmentDeleteResponse;

export type ListInfo = 
    NoticeInfo |
    ConnectionInfo |
    DetachmentInfo |
    ApprovalInfo |
    LetterInfo |
    ApprovalReviewerInfo |
    LogsInfo;

export type GetListResponse<ItemType extends ListInfo> = {
    results?:ItemType[];
} & BaseGetListResponse;

export type RequestResponse =
    UserSendEmailResponse |
    UserRegisterResponse |
    UserLoginResponse |
    DetachmentCreateResponse |
    DetachmentListResponse |
    DetachmentDeactiveResponse |
    DetachmentModifyResponse |
    DetachmentDeleteResponse |
    NoticeGetResponse |
    NoticeConfirmResponse |
    ConnectionQueryResponse;
