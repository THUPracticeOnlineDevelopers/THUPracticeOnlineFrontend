"use client"
import '@ant-design/v5-patch-for-react-19';
import { ModalFooter, ModalInfo, NoticeList } from '@/utils/items';
import { noticeConfirmRequest } from '@/utils/requests';
import { ModalRef, NoticeConfirmResponse, NoticeInfo } from '@/utils/types';
import { Button, Space, Divider, Typography, Card, Tooltip } from 'antd';
import React from 'react';
import { InfoCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";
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

    const noticeConfirm = (noticeInfo: NoticeInfo) => {
        noticeConfirmRequest(noticeInfo).then(async response => {
            const noticeConfirmResponse: NoticeConfirmResponse = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    content: noticeConfirmResponse.message,
                    href: "/notice",
                });
            }
            else {
                throw noticeConfirmResponse.error!;
            }
        }).catch(e=> {
            modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            });
        });
    };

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
                        通知列表
                    </Title>
                    <NoticeList modalRef={modalRef}>
                        {item => (
                            <Space size="small">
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
                                                            通知详情
                                                        </div>
                                                    </div>
                                                    <Divider style={{ margin: "8px 0" }} />
                                                    <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                        <div>
                                                            <span style={{ color: "#888" }}>标题：</span>
                                                            <span style={{ fontWeight: 500 }}>{item.title}</span>
                                                        </div>
                                                        <div>
                                                            <span style={{ color: "#888" }}>内容：</span>
                                                            <span>{item.content}</span>
                                                        </div>
                                                        <Divider style={{ margin: "8px 0" }} />
                                                        <div>
                                                            <span style={{ color: "#888" }}>发送人：</span>
                                                            <span>{item.sender}</span>
                                                        </div>
                                                        <div>
                                                            <span style={{ color: "#888" }}>确认状态：</span>
                                                            <span style={{ color: item.confirmed ? "#52c41a" : "#d4380d", fontWeight: 600 }}>
                                                                {item.confirmed ? "已确认" : "未确认"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                            footer: <></>
                                        })}
                                    />
                                </Tooltip>
                                <Tooltip title={item.confirmed ? "已确认" : "确认"}>
                                    <Button
                                        size="small"
                                        type="text"
                                        icon={<CheckCircleOutlined />}
                                        style={{
                                            color: item.confirmed ? "#bfbfbf" : "#faad14",
                                            cursor: item.confirmed ? "not-allowed" : "pointer",
                                            opacity: item.confirmed ? 0.5 : 1,
                                        }}
                                        disabled={item.confirmed}
                                        onClick={() => {
                                            if (item.confirmed) return;
                                            modalRef.current!.openModal({
                                                content: `确认已收到通知"${item.title}"？`,
                                                footer: <ModalFooter
                                                    onOk={() => {
                                                        noticeConfirm(item);
                                                        modalRef.current!.setIsModalOpen(false);
                                                    }}
                                                    onCancel={() => modalRef.current!.setIsModalOpen(false)}
                                                />,
                                            });
                                        }}/>
                                </Tooltip>
                            </Space>
                        )}
                    </NoticeList>
                    <ModalInfo ref={modalRef}></ModalInfo>
                </Card>
            </div>
        </TemplateLayout>
    );
};

export default App;
