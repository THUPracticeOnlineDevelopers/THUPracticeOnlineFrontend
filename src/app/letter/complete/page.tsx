"use client"
import '@ant-design/v5-patch-for-react-19';
import { backendBase, letterDownloadRequest, letterQueryRequest } from "@/utils/requests";
import { LetterInfo, ModalRef } from "@/utils/types";
import { Button, Tooltip, Divider, Card, List, Col, Upload } from "antd";
import React from "react";
import { handleFileDownload, handleMessageErrorResponse, ModalInfo, MultiPageList } from '@/utils/items';
import { env } from '@/utils/envs';
import { UploadOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { TemplateLayout } from '@/utils/style';

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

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
                    <div style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 }}>已填写的公函模板</div>
                    <MultiPageList<LetterInfo>
                        request={letterQueryRequest}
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
                                <Col span={12} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.filename}</Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                    <Tooltip title="详细信息">
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<InfoCircleOutlined />}
                                            style={{ color: "#722ed1" }}
                                            onClick={() =>
                                                modalRef.current!.openModal({
                                                    content: (
                                                        <div
                                                            style={{
                                                                padding: 16,
                                                                borderRadius: 12,
                                                                background: "#fff",
                                                                boxShadow: "0 2px 12px 0 rgba(120,34,180, 0.10)",
                                                                minWidth: 320,
                                                                maxWidth: 400,
                                                                margin: "0 auto"
                                                            }}
                                                        >
                                                            <div style={{ textAlign: "center", marginBottom: 16 }}>
                                                                <InfoCircleOutlined style={{ color: "#722ed1", fontSize: 32 }} />
                                                                <div style={{ fontWeight: 700, fontSize: 20, marginTop: 8 }}>
                                                                    公函信息
                                                                </div>
                                                            </div>
                                                            <Divider style={{ margin: "8px 0" }} />
                                                            <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>文件名：</span>
                                                                    <span style={{ fontWeight: 500 }}>{item.filename}</span>
                                                                </div>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>发送人：</span>
                                                                    <span>{item.sender?.username || ''}</span>
                                                                </div>
                                                                <Divider style={{ margin: "8px 0" }} />
                                                                <div>
                                                                    <span style={{ color: "#888" }}>下载链接：</span>
                                                                    <Button
                                                                        size="small"
                                                                        type="link"
                                                                        onClick={() => letterDownloadRequest(item)
                                                                            .then(response => handleFileDownload(response))
                                                                            .catch(e => modalRef.current!.openModal({
                                                                                content: typeof e==="string"? e:JSON.stringify(e)
                                                                            }))}
                                                                    >
                                                                        下载
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ),
                                                    footer: <></>
                                                })
                                            }
                                        />
                                    </Tooltip>
                                    <Tooltip title="下载">
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<DownloadIcon />}
                                            style={{ color: "#3052d1" }}
                                            onClick={() => {
                                                letterDownloadRequest(item)
                                                    .then(response => handleFileDownload(response))
                                                    .catch(e =>
                                                        modalRef.current!.openModal({
                                                            content: typeof e==="string"? e:JSON.stringify(e)
                                                        }))
                                            }}
                                        />
                                    </Tooltip>
                                    <Tooltip title="上传已盖章版本">
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<UploadOutlined />}
                                            style={{ color: "#faad14" }}
                                            onClick={() =>
                                                modalRef.current!.openModal({
                                                    content: (
                                                        <>
                                                            <p>上传格式要求：</p>
                                                            <p>pdf 或 word 文档</p>
                                                        </>
                                                    ),
                                                    footer: (
                                                        <>
                                                            <Upload
                                                                withCredentials
                                                                accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,application/pdf"
                                                                action={backendBase + env.REACT_APP_COMPLETED_LETTER_UPLOAD(item.id!)}
                                                                maxCount={1}
                                                                onChange={(info) => info.file.response && handleMessageErrorResponse(
                                                                    modalRef.current!,
                                                                    info.file.response,
                                                                    "/letter/complete")}
                                                            >
                                                                <Button icon={<UploadOutlined />}>
                                                                    上传
                                                                </Button>
                                                            </Upload>
                                                        </>
                                                    )
                                                })
                                            }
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

// 补充DownloadIcon以保持按钮一致性
const DownloadIcon: React.FC = () => (
    <svg width="1em" height="1em" viewBox="0 0 1024 1024" fill="currentColor">
        <path d="M512 128a32 32 0 0132 32v448.064l154.064-154.064a32 32 0 0145.248 45.248l-208 208a32 32 0 01-45.248 0l-208-208a32 32 0 0145.248-45.248L480 608.064V160a32 32 0 0132-32zm-320 672a32 32 0 0132-32h576a32 32 0 0132 32v64a32 32 0 01-32 32H224a32 32 0 01-32-32v-64z"></path>
    </svg>
);

export default App;
