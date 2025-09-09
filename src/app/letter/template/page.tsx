"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    backendBase,
    letterDownloadRequest,
    letterTemplateDeleteRequest,
    letterTemplateGetRequest
} from "@/utils/requests";
import { LetterInfo, ModalRef } from "@/utils/types";
import {
    Button,
    Tooltip,
    Card,
    List,
    Col,
    Upload,
    Typography
} from "antd";
import React from "react";
import { handleFileDownload, handleMessageErrorResponse, ModalInfo, MultiPageList, ModalFooter } from '@/utils/items';
import { env } from '@/utils/envs';
import { UploadOutlined, DeleteOutlined, DownloadOutlined } from '@ant-design/icons';
import { TemplateLayout } from '@/utils/style';

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    const onOperation = async (
        letterInfo: LetterInfo,
        request: (info: LetterInfo) => Promise<Response>
    ) => {
        request(letterInfo).then(async response => {
            const responseContent = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    content: responseContent.message,
                    href: "/letter/template"
                });
            } else {
                throw responseContent.error!;
            }
        }).catch(e=>modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }));
    }

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <Card
                    style={{
                        boxShadow: "0 6px 24px 0 rgba(80, 34, 97, 0.12)",
                        borderRadius: 16,
                        margin: "24px auto",
                        maxWidth: 900,
                        background: "rgba(255,255,255,0.96)",
                    }}
                    styles={{ body: { padding: 32 } }}
                >
                    <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                        公函模板
                    </Title>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                        <Button 
                            type='primary'
                            style={{
                                fontWeight: 600,
                                background: "linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116))",
                                border: "none",
                                letterSpacing: 2,
                                fontSize: 16
                            }}
                            onClick={() => modalRef.current!.openModal({
                            content: <>
                                <p>上传格式要求：</p>
                                <p>pdf 或 word 文档</p>
                            </>,
                            footer: <>
                                <Upload
                                    withCredentials
                                    accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,application/pdf"
                                    action={backendBase + env.REACT_APP_LETTER_TEMPLATE_UPLOAD}
                                    maxCount={1}
                                    onChange={(info) => info.file.response && handleMessageErrorResponse(
                                        modalRef.current!,
                                        info.file.response,
                                        "/letter/template")}
                                >
                                    <Button icon={<UploadOutlined />}>
                                        上传
                                    </Button>
                                </Upload>
                            </>
                        })}>上传公函模板</Button>
                    </div>
                    <MultiPageList<LetterInfo>
                        request={letterTemplateGetRequest}
                        onError={e => modalRef.current!.openModal({ content: e })}
                        header={<></>}
                        renderItem={item => (
                            <List.Item
                                style={{
                                    borderRadius: 12,
                                    marginBottom: 12,
                                    background: "#f8f2fa",
                                    boxShadow: "0 2px 8px 0 rgba(160, 105, 180, 0.06)",
                                    padding: "16px 0"
                                }}
                            >
                                <Col span={12} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>
                                    <span style={{ marginLeft: 8 }}>{item.filename}</span>
                                </Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                    <Tooltip title="下载">
                                        <Button 
                                            size="small"
                                            type="text"
                                            icon={<DownloadOutlined />}
                                            style={{ color: "#722ed1" }}
                                            onClick={()=>{
                                                letterDownloadRequest(item).then(response=>handleFileDownload(response))
                                                .catch(e=>
                                                    modalRef.current!.openModal({
                                                        content: typeof e==="string"? e:JSON.stringify(e)
                                                    }))
                                        }}></Button>
                                    </Tooltip>
                                    <Tooltip title="删除">
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<DeleteOutlined />}
                                            danger
                                            onClick={() => {
                                                modalRef.current!.openModal({
                                                    content: `确认要删除公函模板"${item.filename}"吗?`,
                                                    footer: <ModalFooter
                                                        onOk={() => {
                                                            onOperation(item, letterTemplateDeleteRequest);
                                                            modalRef.current!.setIsModalOpen(false);
                                                        }}
                                                        onCancel={() => modalRef.current!.setIsModalOpen(false)}
                                                    />,
                                                });
                                            }}
                                        />
                                    </Tooltip>
                                </Col>
                            </List.Item>
                        )}
                    />
                    <ModalInfo ref={modalRef}></ModalInfo>
                </Card>
            </div>
        </TemplateLayout>
    );
};

export default App;
