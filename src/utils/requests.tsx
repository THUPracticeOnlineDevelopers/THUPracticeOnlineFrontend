import { ApprovalInfo, ApprovalManageInfo, DetachmentInfo, HandbookInfo, LetterInfo, LogInfo, NoticeInfo, UserInfo, VoteAnswerInfo, VoteInfo } from "./types";
import { env } from "./envs";

export const backendBase = env.REACT_APP_DEVELOP ?
    env.REACT_APP_DEVELOP_BACKEND_BASE_URL:
    env.REACT_APP_BACKEND_BASE_URL;

const jsonHeader = {"Content-Type": "application/json"};
async function jsonRequest(url:string,method:string,body:string)
    :Promise<Response> {
    const response = await fetch(url,{
        method: method,
        headers: jsonHeader,
        body: body,
        credentials: "include",
    });
    return response;
}

async function requestWithErrorHandler(request:()=>Promise<Response>)
    :Promise<Response> {
    try {
        const response:Response = await request();
        if(!response.ok && !env.REACT_APP_RESPONSE_STATUS_CODE.includes(response.status)) {
            throw await response.text();
        }
        return response;
    }
    catch(e) {
        console.log("catch error",e);
        return new Response(
            JSON.stringify({error: `网络错误（可能的错误来源：${e}）`}),
            {
                status: 500,
                headers: {"Content-Type": "application/json"}
            }
        );
    }
}

const sendInfoRequest = async <Info,/**/>(url:string,info:Info):Promise<Response> =>
    await requestWithErrorHandler(()=>jsonRequest(url,"POST",JSON.stringify(info)));

const getRequest = async (url:string):Promise<Response> =>
    await requestWithErrorHandler(()=>fetch(url,{method:"GET",credentials:"include"}));

const sendEmailURL = backendBase+env.REACT_APP_SEND_EMAIL;
export const userSendEmailRequest
    = async (userInfo:UserInfo) => sendInfoRequest(sendEmailURL,userInfo);

const UserGetURL = (page:number)=>backendBase+env.REACT_APP_USER_GET(page);
export const userGetRequest =
    async (page:number) => getRequest(UserGetURL(page));

const UserModifyPermissionURL = backendBase+env.REACT_APP_USER_MODIFY_PERMISSION;
export const userModifyPermissionRequest
    = async (userInfo:UserInfo) => sendInfoRequest(UserModifyPermissionURL, userInfo);

const userRegisterURL = backendBase+env.REACT_APP_USER_REGISTER;
export const userRegisterRequest
    = async (userInfo:UserInfo) => sendInfoRequest(userRegisterURL, userInfo);

const userLoginURL = backendBase+env.REACT_APP_USER_LOGIN;
export const userLoginRequest
    = async (userInfo:UserInfo) => sendInfoRequest(userLoginURL, userInfo);

const detachmentCreateURL = backendBase+env.REACT_APP_DETACHMENT_CREATE;
export const detachmentCreateRequest
    = async (detachmentInfo:DetachmentInfo) => sendInfoRequest(detachmentCreateURL, detachmentInfo);

const detachmentListURL = (page:number) => backendBase+env.REACT_APP_DETACHMENT_GET_ALL(page);
export const detachmentListRequest =
    async (page:number) => getRequest(detachmentListURL(page));

const detachmentListValidURL = (page:number) => backendBase+env.REACT_APP_DETACHMENT_GET_VALID(page);
export const detachmentListValidRequest =
    async (page:number) => getRequest(detachmentListValidURL(page));

const detachmentDeactivateURL = backendBase+env.REACT_APP_DETACHMENT_DEACTIVATE;
export const detachmentDeactivateRequest
    = async (detachmentInfo:DetachmentInfo) => sendInfoRequest(detachmentDeactivateURL, detachmentInfo);

const detachmentModifyURL = backendBase+env.REACT_APP_DETACHMENT_MODIFY;
export const detachmentModifyRequest
    = async (detachmentInfo:DetachmentInfo) => sendInfoRequest(detachmentModifyURL, detachmentInfo);

const detachmentDeleteURL = backendBase+env.REACT_APP_DETACHMENT_DELETE;
export const detachmentDeleteRequest
    = async (detachmentInfo:DetachmentInfo) => sendInfoRequest(detachmentDeleteURL, detachmentInfo);

const noticeGetURL = (page:number)=>backendBase+env.REACT_APP_NOTICE_GET(page);
export const noticeGetRequest =
    async (page:number) => getRequest(noticeGetURL(page));

const noticeConfirmURL = backendBase+env.REACT_APP_NOTICE_CONFIRM;
export const noticeConfirmRequest
    = async (noticeInfo:NoticeInfo) => sendInfoRequest(noticeConfirmURL, noticeInfo);

const noticeSendURL = backendBase+env.REACT_APP_NOTICE_SEND;
export const noticeSendRequest
    = async (noticeInfo:NoticeInfo) => sendInfoRequest(noticeSendURL, noticeInfo);

const noticeQueryURL = (page:number)=>backendBase+env.REACT_APP_NOTICE_QUERY(page);
export const noticeQueryRequest =
    async (page:number) => getRequest(noticeQueryURL(page));

const NoticeQueryConfirmURL = backendBase+env.REACT_APP_NOTICE_QUERY_CONFIRM;
export const noticeQueryConfirmRequest
    = async (noticeInfo:NoticeInfo) => sendInfoRequest(NoticeQueryConfirmURL, noticeInfo);

const connectionQueryURL = (page:number)=>backendBase+env.REACT_APP_CONNECTION_QUERY(page);
export const connectionQueryRequest =
    async (page:number) => getRequest(connectionQueryURL(page));

const connectionDownloadURL = backendBase+env.REACT_APP_CONNECTION_DOWNLOAD;
export const connectionDownloadRequest =
    async () => sendInfoRequest(connectionDownloadURL, {});

const connectionClearURL = backendBase+env.REACT_APP_CONNECTION_CLEAR;
export const connectionClearRequest = 
    async () => sendInfoRequest(connectionClearURL, {});

const approvalSendURL = backendBase+env.REACT_APP_APPROVAL_SEND;
export const approvalSendRequest
    = async (approvalInfo:ApprovalInfo) => sendInfoRequest(approvalSendURL, approvalInfo);

const approvalQueryURL = (page:number)=>backendBase+env.REACT_APP_APPROVAL_QUERY(page);
export const approvalQueryRequest =
    async (page:number) => getRequest(approvalQueryURL(page));

const approvalPassURL = backendBase+env.REACT_APP_APPROVAL_PASS;
export const approvalPassRequest
    = async (approvalInfo:ApprovalInfo) => sendInfoRequest(approvalPassURL, approvalInfo);

const approvalRejectURL = backendBase+env.REACT_APP_APPROVAL_REJECT;
export const approvalRejectRequest
    = async (approvalInfo:ApprovalInfo) => sendInfoRequest(approvalRejectURL, approvalInfo);

const approvalApproveURL = backendBase+env.REACT_APP_APPROVAL_APPROVE;
export const approvalApproveRequest
    = async (approvalInfo:ApprovalInfo) => sendInfoRequest(approvalApproveURL, approvalInfo);

const approvalQueryStatusURL = (page:number)=>backendBase+env.REACT_APP_APPROVAL_QUERY_STATUS(page);
export const approvalQueryStatusRequest =
    async (page:number) => getRequest(approvalQueryStatusURL(page));

const approvalModifyURL = backendBase+env.REACT_APP_APPROVAL_MODIFY;
export const approvalModifyRequest
    = async (approvalInfo:ApprovalInfo) => sendInfoRequest(approvalModifyURL, approvalInfo);

const approvalManageURL = backendBase+env.REACT_APP_APPROVAL_MANAGE;
export const approvalManageRequest
    = async (approvalManageInfo:ApprovalManageInfo) => sendInfoRequest(approvalManageURL, approvalManageInfo);

const approvalQueryReviewerURL =(page:number)=>backendBase+env.REACT_APP_APPROVAL_QUERY_REVIEWER(page);
export const approvalQueryReviewerRequest =
    async (page:number) => getRequest(approvalQueryReviewerURL(page));

const userGetAllAdminURL = backendBase+env.REACT_APP_USER_GET_ALL_ADMIN;
export const userGetAllAdminRequest =
    async () => getRequest(userGetAllAdminURL);

const handbookGetLinkURL = backendBase+env.REACT_APP_HANDBOOK_GET_LINK;
export const handbookGetLinkRequest =
    async () => getRequest(handbookGetLinkURL);

const handbookCreateURL = backendBase+env.REACT_APP_HANDBOOK_CREATE;
export const handbookCreateRequest
    = async (handbookInfo:HandbookInfo) => sendInfoRequest(handbookCreateURL, handbookInfo);

const handbookAddCoauthorURL = backendBase+env.REACT_APP_HANDBOOK_ADD_COAUTHOR;
export const handbookAddCoauthorRequest
    = async (handbookInfo:HandbookInfo) => sendInfoRequest(handbookAddCoauthorURL, handbookInfo);

const handbookDeleteURL = backendBase+env.REACT_APP_HANDBOOK_DELETE;
export const handbookDeleteRequest
    = async (handbookInfo:HandbookInfo) => sendInfoRequest(handbookDeleteURL, handbookInfo);

const handbookModifyURL = backendBase+env.REACT_APP_HANDBOOK_MODIFY;
export const handbookModifyRequest
    = async (handbookInfo:HandbookInfo) => sendInfoRequest(handbookModifyURL, handbookInfo);

const userFeishuBindURL = backendBase+env.REACT_APP_USER_FEISHU_BIND;
export const userFeishuBindRequest =
    async () => getRequest(userFeishuBindURL);

const letterDownloadURL = backendBase+env.REACT_APP_LETTER_DOWNLOAD;
export const letterDownloadRequest
    = async (letterInfo:LetterInfo) => sendInfoRequest(letterDownloadURL, letterInfo);

const letterTemplateDeleteURL = backendBase+env.REACT_APP_LETTER_TEMPLATE_DELETE;
export const letterTemplateDeleteRequest
    = async (letterInfo:LetterInfo) => sendInfoRequest(letterTemplateDeleteURL, letterInfo);

const letterTemplateGetURL = (page:number) => backendBase+env.REACT_APP_LETTER_TEMPLATE_GET(page);
export const letterTemplateGetRequest = 
    async (page:number) => getRequest(letterTemplateGetURL(page));

const letterStatusQueryURL = (page:number) => backendBase+env.REACT_APP_LETTER_STATUS_QUERY(page);
export const letterStatusQueryRequest =
    async (page:number) => getRequest(letterStatusQueryURL(page));

const letterQueryURL = (page:number) => backendBase+env.REACT_APP_LETTER_QUERY(page);
export const letterQueryRequest =
    async (page:number) => getRequest(letterQueryURL(page));

const logQueryURL = (page:number) => backendBase+env.REACT_APP_LOG_QUERY(page);
export const logQueryRequest =
    async (page:number) => getRequest(logQueryURL(page));

const logInitURL = backendBase+env.REACT_APP_LOG_INIT;
export const logInitRequest
    = async (detachmentInfo:DetachmentInfo) => sendInfoRequest(logInitURL, detachmentInfo);

const logWriteURL = backendBase+env.REACT_APP_LOG_WRITE;
export const logWriteRequest
    = async (logInfo:LogInfo) => sendInfoRequest(logWriteURL, logInfo);

const userInfoURL = backendBase+env.REACT_APP_USER_INFO;
export const userInfoRequest =
    async () => getRequest(userInfoURL);

const voteCreateURL = backendBase+env.REACT_APP_VOTE_CREATE;
export const voteCreateRequest =
    async (voteInfo:VoteInfo) => sendInfoRequest(voteCreateURL, voteInfo);

const voteUpdateURL = backendBase+env.REACT_APP_VOTE_UPDATE;
export const voteUpdateRequest = 
    async (voteInfo:VoteInfo) => sendInfoRequest(voteUpdateURL, voteInfo);

const voteGetURL = (page:number)=>backendBase+env.REACT_APP_VOTE_GET(page);
export const voteGetRequest =
    async (page:number) => getRequest(voteGetURL(page));

const votePublishURL = backendBase+env.REACT_APP_VOTE_PUBLISH;
export const votePublishRequest =
    async (voteInfo:VoteInfo) => sendInfoRequest(votePublishURL, voteInfo);

const voteCloseURL = backendBase+env.REACT_APP_VOTE_CLOSE;
export const voteCloseRequest =
    async (voteInfo:VoteInfo) => sendInfoRequest(voteCloseURL, voteInfo);

const voteSubmitURL = backendBase+env.REACT_APP_VOTE_SUBMIT;
export const voteSubmitRequest =
    async (voteAnswerInfo:VoteAnswerInfo) => sendInfoRequest(voteSubmitURL, voteAnswerInfo);

const voteResultURL = backendBase+env.REACT_APP_VOTE_RESULT;
export const voteResultRequest =
    async (voteInfo:VoteInfo) => sendInfoRequest(voteResultURL, voteInfo);

const voteDeleteURL = backendBase+env.REACT_APP_VOTE_DELETE;
export const voteDeleteRequest =
    async (voteInfo:VoteInfo) => sendInfoRequest(voteDeleteURL, voteInfo);

const userGetByIdURL = backendBase+env.REACT_APP_USER_GET_BY_ID;
export const userGetByIdRequest =
    async (userInfo:UserInfo) => sendInfoRequest(userGetByIdURL, userInfo);
