"use client"
import '@ant-design/v5-patch-for-react-19';
import { backendBase, connectionClearRequest, connectionDownloadRequest, connectionQueryRequest } from "@/utils/requests";
import { ConnectionInfo, ConnectionUploadRespose, ModalRef } from "@/utils/types";
import { Button, Typography, Upload, Divider, Tooltip, Card, Col, List } from "antd";
import React from "react";
import { handleFileDownload, handleMessageErrorResponse, ModalInfo, MultiPageList } from '@/utils/items';
import { env } from '@/utils/envs';
import { UploadOutlined, InfoCircleOutlined, DownloadOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { TemplateLayout } from '@/utils/style';

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

// 优化后的按钮样式
const btnGroupStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: 16,
    gap: 0,
};

const btnStyle = {
    borderRadius: "8px 0 0 8px",
    borderRight: "none"
} as React.CSSProperties;

const btnStyleMiddle = {
    borderRadius: 0,
    borderLeft: "none",
    borderRight: "none"
} as React.CSSProperties;

const btnStyleRight = {
    borderRadius: "0 8px 8px 0",
    borderLeft: "none"
} as React.CSSProperties;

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
                    <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                        外联清单
                    </Title>
                    <div style={btnGroupStyle}>
                        <Button
                            type="primary"
                            icon={<DownloadOutlined />}
                            onClick={() =>
                                connectionDownloadRequest()
                                    .then(response => handleFileDownload(response))
                                    .catch(e => {
                                        modalRef.current!.openModal({
                                            content: typeof e==="string"? e:JSON.stringify(e)
                                        })
                                    })}
                            style={btnStyle}
                        >
                            下载
                        </Button>
                        <Button
                            type="primary"
                            icon={<DeleteOutlined />}
                            danger
                            onClick={() =>
                                connectionClearRequest().then(response =>
                                    handleMessageErrorResponse(modalRef.current!, response, "/connection")
                                )}
                            style={btnStyleMiddle}
                        >
                            清空
                        </Button>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={() => modalRef.current!.openModal({
                                content: (
                                    <>
                                        <p>上传格式要求：</p>
                                        <p>Excel 文档，包含列：支队名称，支队长，调研主题，实践时间、地点，实践企业、政府机构、场馆</p>
                                    </>
                                ),
                                footer: (
                                    <>
                                        <Upload
                                            withCredentials
                                            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                            action={backendBase + env.REACT_APP_CONNECTION_UPLOAD}
                                            maxCount={1}
                                            onChange={(info) => {
                                                const connectionUploadResponse: ConnectionUploadRespose = info.file.response;
                                                if (info.file.status === "done") {
                                                    modalRef.current!.openModal({
                                                        content: connectionUploadResponse.message,
                                                        href: "/connection",
                                                    })
                                                }
                                                else if (info.file.status === "error") {
                                                    modalRef.current!.openModal({
                                                        content: connectionUploadResponse.error
                                                    });
                                                }
                                            }}
                                        >
                                            <Button icon={<UploadOutlined />}>上传</Button>
                                        </Upload>
                                    </>
                                )
                            })}
                            style={btnStyleRight}
                        >
                            上传
                        </Button>
                    </div>
                    <MultiPageList<ConnectionInfo>
                        request={connectionQueryRequest}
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
                                <Col span={12} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.detachment_name}</Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                    <Tooltip title="详细信息">
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<InfoCircleOutlined />}
                                            style={{ color: "#722ed1" }}
                                            onClick={() => modalRef.current!.openModal({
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
                                                                外联信息
                                                            </div>
                                                        </div>
                                                        <Divider style={{ margin: "8px 0" }} />
                                                        <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                            <div>
                                                                <span style={{ color: "#888" }}>支队名称：</span>
                                                                <span style={{ fontWeight: 500 }}>{item.detachment_name}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>支队长：</span>
                                                                <span>{item.leader}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>出行时间：</span>
                                                                <span>{item.duration}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>实践地：</span>
                                                                <span>{item.location}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>实践主题：</span>
                                                                <span>{item.theme}</span>
                                                            </div>
                                                            <Divider style={{ margin: "8px 0" }} />
                                                            <div>
                                                                <span style={{ color: "#888" }}>参访企业：</span>
                                                                <span>{item.enterprise}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>政府机构：</span>
                                                                <span>{item.government}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>参访场馆：</span>
                                                                <span>{item.venue}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ),
                                                footer: <></>
                                            })}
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
