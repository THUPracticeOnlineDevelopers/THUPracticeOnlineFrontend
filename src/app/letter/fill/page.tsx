"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    backendBase,
    letterDownloadRequest,
    letterStatusQueryRequest
} from "@/utils/requests";
import { LetterStatusInfo, ModalRef } from "@/utils/types";
import { Button, Space, Tooltip, Divider, Col, Upload, Card, List, Typography } from "antd";
import React from "react";
import { handleFileDownload, handleMessageErrorResponse, ModalInfo, MultiPageList } from '@/utils/items';
import { env } from '@/utils/envs';
import { UploadOutlined, InfoCircleOutlined, FilePdfOutlined, DownloadOutlined } from '@ant-design/icons';
import { TemplateLayout } from '@/utils/style';

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const cardStyle: React.CSSProperties = {
    boxShadow: "0 6px 24px 0 rgba(80, 34, 97, 0.12)",
    borderRadius: 16,
    margin: "24px auto",
    maxWidth: 900,
    background: "rgba(255,255,255,0.96)",
};

const cardBodyStyle = { padding: 32 };

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <Card
                    style={cardStyle}
                    styles={{ body: cardBodyStyle }}
                >
                    {/* 标题部分 */}
                    <Title level={2} style={{
                        textAlign: 'center',
                        margin: 0,
                        fontWeight: 700,
                        letterSpacing: 2,
                    }}>
                        已填写的公函模板
                    </Title>
                    {/* 操作按钮 */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24, marginBottom: 16 }}>
                    <Space>
                        <Button
                        type='primary'
                        icon={<FilePdfOutlined />}
                        href="/letter"
                        style={{
                            background: "linear-gradient(90deg, #722ed1 0%, #b37feb 100%)",
                            border: "none",
                            borderRadius: 24,
                            fontWeight: 600,
                            boxShadow: "0 2px 8px 0 rgba(114,46,209,0.15)",
                            padding: "0 28px",
                            height: 40,
                            fontSize: 16,
                            transition: "background 0.3s",
                        }}
                        onMouseOver={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(90deg, #b37feb 0%, #722ed1 100%)";
                        }}
                        onMouseOut={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(90deg, #722ed1 0%, #b37feb 100%)";
                        }}
                        >
                        公函模板下载
                        </Button>

                        <Button
                        type='primary'
                        icon={<UploadOutlined />}
                        style={{
                            background: "linear-gradient(90deg, #faad14 0%, #ffd666 100%)",
                            border: "none",
                            borderRadius: 24,
                            fontWeight: 600,
                            color: "#722ed1",
                            boxShadow: "0 2px 8px 0 rgba(250,173,20,0.15)",
                            padding: "0 28px",
                            height: 40,
                            fontSize: 16,
                            transition: "background 0.3s, color 0.3s",
                        }}
                        onMouseOver={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(90deg, #ffd666 0%, #faad14 100%)";
                            (e.currentTarget as HTMLButtonElement).style.color = "#ad6800";
                        }}
                        onMouseOut={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(90deg, #faad14 0%, #ffd666 100%)";
                            (e.currentTarget as HTMLButtonElement).style.color = "#722ed1";
                        }}
                        onClick={() => modalRef.current!.openModal({
                            content: (
                            <>
                                <p>上传格式要求：</p>
                                <p>pdf 或 word 文档</p>
                            </>
                            ),
                            footer: (
                            <Upload
                                withCredentials
                                accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,application/pdf"
                                action={backendBase + env.REACT_APP_LETTER_UPLOAD}
                                maxCount={1}
                                onChange={(info) => info.file.response && handleMessageErrorResponse(
                                modalRef.current!,
                                info.file.response,
                                "/letter/fill")}
                            >
                                <Button
                                icon={<UploadOutlined />}
                                style={{
                                    background: "#fffbe6",
                                    color: "#faad14",
                                    borderRadius: 24,
                                    fontWeight: 600,
                                    border: "1px solid #ffe58f",
                                    marginTop: 8,
                                }}
                                >
                                上传
                                </Button>
                            </Upload>
                            )
                        })}
                        >
                        上传已填写公函
                        </Button>
                    </Space>
                    </div>
                    {/* 列表部分 */}
                    <MultiPageList<LetterStatusInfo>
                        request={letterStatusQueryRequest}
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
                                    {item.letter?.filename}
                                </Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                    <Space size="small">
                                        <Tooltip title="详细信息">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<InfoCircleOutlined />}
                                                style={{ color: "#722ed1" }}
                                                onClick={() => {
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
                                                                        <span style={{ fontWeight: 500 }}>{item.letter?.filename}</span>
                                                                    </div>
                                                                    <div>
                                                                        <span style={{ color: "#888" }}>状态：</span>
                                                                        <span>{item.status}</span>
                                                                    </div>
                                                                    <Divider style={{ margin: "8px 0" }} />
                                                                    {
                                                                        item.reply && (
                                                                            <div>
                                                                                <span style={{ color: "#888" }}>盖章版本：</span>
                                                                                <span>{item.reply.filename}</span>
                                                                            </div>
                                                                        )
                                                                    }
                                                                </div>
                                                            </div>
                                                        ),
                                                        footer: <></>
                                                    });
                                                }}
                                            />
                                        </Tooltip>
                                        <Tooltip title="下载已盖章版本">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<DownloadOutlined />}
                                                style={{
                                                    color: item.reply ? "#faad14" : "#bfbfbf",
                                                    cursor: item.reply ? "pointer" : "not-allowed",
                                                    opacity: item.reply ? 1 : 0.5,
                                                }}
                                                disabled={!item.reply}
                                                onClick={() => item.reply && letterDownloadRequest(item.reply)
                                                    .then(response => handleFileDownload(response))}
                                            >
                                            </Button>
                                        </Tooltip>
                                    </Space>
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