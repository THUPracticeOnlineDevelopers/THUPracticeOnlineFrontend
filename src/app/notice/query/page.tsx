"use client"
import '@ant-design/v5-patch-for-react-19';
import { ModalRef, NoticeInfo, NoticeQueryConfirmResponse } from '@/utils/types';
import { Button, List, Typography, Col, Divider, Space, Card, Tooltip } from 'antd';
import React from 'react';
import { noticeQueryConfirmRequest, noticeQueryRequest } from '@/utils/requests';
import { ModalInfo, MultiPageList } from '@/utils/items';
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
                    <MultiPageList<NoticeInfo>
                        request={noticeQueryRequest}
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
                                <Col span={8} style={{ textAlign: 'center', fontWeight: 500 }}>{item.title}</Col>
                                <Col span={8} style={{ textAlign: 'center' }}>
                                    <Space size="small">
                                        <Tooltip title="详细信息"><Button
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
                                                                    通知信息
                                                                </div>
                                                            </div>
                                                            <Divider style={{ margin: "8px 0" }} />
                                                            <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>通知标题：</span>
                                                                    <span style={{ fontWeight: 500 }}>{item.title}</span>
                                                                </div>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>内容：</span>
                                                                    <span>{item.content}</span>
                                                                </div>
                                                                <Divider style={{ margin: "8px 0" }} />
                                                                <div>
                                                                    <span style={{ color: "#888" }}>发件人：</span>
                                                                    <span>{item.sender}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ),
                                                    footer: <></>
                                                });
                                            }}
                                        >
                                        </Button></Tooltip>
                                        <Tooltip title="确认情况"><Button
                                            size="small"
                                            type="text"
                                            icon={<CheckCircleOutlined />}
                                            style={{ color: "#3052d1" }}
                                            onClick={() => {
                                                noticeQueryConfirmRequest(item)
                                                    .then(async response => {
                                                        const noticeQueryConfirmResponse: NoticeQueryConfirmResponse = await response.json();
                                                        if (response.ok) {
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
                                                                            <CheckCircleOutlined style={{ color: "#3052d1", fontSize: 32 }} />
                                                                            <div style={{ fontWeight: 700, fontSize: 20, marginTop: 8 }}>
                                                                                通知确认情况
                                                                            </div>
                                                                        </div>
                                                                        <Divider style={{ margin: "8px 0" }} />
                                                                        <div style={{ fontSize: 16 }}>
                                                                            <List
                                                                                dataSource={noticeQueryConfirmResponse.all_user}
                                                                                renderItem={name =>
                                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                                                                                        <span>{name}</span>
                                                                                        <span style={{
                                                                                            color: noticeQueryConfirmResponse.confirmed_user!.includes(name) ? "#52c41a" : "#d4380d",
                                                                                            fontWeight: 600
                                                                                        }}>
                                                                                            {noticeQueryConfirmResponse.confirmed_user!.includes(name) ? "已确认" : "未确认"}
                                                                                        </span>
                                                                                    </div>
                                                                                }
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                ),
                                                                footer: <></>
                                                            });
                                                        } else {
                                                            throw noticeQueryConfirmResponse.error!;
                                                        }
                                                    }).catch(e => modalRef.current!.openModal({
                                                        content: typeof e==="string"? e:JSON.stringify(e)
                                                    }));
                                            }}
                                        >
                                        </Button></Tooltip>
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
