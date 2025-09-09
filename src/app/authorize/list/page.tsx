"use client"
import '@ant-design/v5-patch-for-react-19';
import { ModalRef, UserGetResponse, UserInfo, UserModifyPermissionResponse } from '@/utils/types';
import { Button, List, Typography, Col, Select, Card, Space, Divider, Tooltip } from 'antd';
import React, { useEffect } from 'react';
import { userGetRequest, userModifyPermissionRequest } from '@/utils/requests';
import { ModalInfo } from '@/utils/items';
import { TemplateLayout } from '@/utils/style';
import { env } from '@/utils/envs';
import { InfoCircleOutlined, EditOutlined } from "@ant-design/icons";

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const App: React.FC = () => {
    const [total, setTotal] = React.useState(0);
    const [data, setData] = React.useState<UserInfo[]>([]);
    const modalRef = React.useRef<ModalRef>(null);

    const onPageChange = (page: number) => {
        userGetRequest(page).then(async response => {
            const userGetResponse: UserGetResponse = await response.json();
            if (response.ok) {
                setTotal(userGetResponse.count!);
                setData(userGetResponse.results!);
            } else {
                throw userGetResponse.error!;
            }
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }));
    };
    useEffect(() => onPageChange(1), []);

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <Card
                    style={{
                        boxShadow: "0 6px 24px 0 rgba(80, 34, 97, 0.12)",
                        borderRadius: 16,
                        margin: "24px auto",
                        maxWidth: 1100,
                        background: "rgba(255,255,255,0.96)",
                    }}
                    styles={{ body: { padding: 32 } }}
                >
                    <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                        用户列表
                    </Title>
                    <List
                        style={{ marginTop: 24 }}
                        dataSource={data}
                        renderItem={(item, index) => (
                            <List.Item
                                style={{
                                    borderRadius: 12,
                                    marginBottom: 12,
                                    background: "#f8f2fa",
                                    boxShadow: "0 2px 8px 0 rgba(160, 105, 180, 0.06)",
                                    padding: "16px 0"
                                }}
                            >
                                <Col span={6} style={{ textAlign: 'center', fontWeight: 500 }}>{item.username}</Col>
                                <Col span={6} style={{ textAlign: 'center' }}>
                                    <Space size="small">
                                        <Tooltip title="用户信息"><Button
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
                                                                用户信息
                                                            </div>
                                                        </div>
                                                        <Divider style={{ margin: "8px 0" }} />
                                                        <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                            <div>
                                                                <span style={{ color: "#888" }}>用户名：</span>
                                                                <span style={{ fontWeight: 500 }}>{item.username}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>电子邮件：</span>
                                                                <span>{item.email || "无"}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>手机号：</span>
                                                                <span>{item.phone_number || "无"}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>学号：</span>
                                                                <span>{item.student_id || "无"}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>权限：</span>
                                                                <span>{item.user_permission}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ),
                                                footer: <></>
                                            })}
                                        /></Tooltip>
                                    </Space>
                                </Col>
                                <Col span={6} style={{ textAlign: 'center' }}>
                                    权限：
                                    <Select
                                        options={env.REACT_APP_USER_PERMISSIONS.map(s => ({
                                            value: s,
                                            label: s
                                        }))}
                                        defaultValue={item.user_permission}
                                        value={item.user_permission}
                                        style={{ minWidth: 100 }}
                                        onChange={(_, option) => {
                                            if (option && !Array.isArray(option)) {
                                                setData(data => data.map((user, i) => (
                                                    i === index ? { ...user, user_permission: option.value } : user
                                                )));
                                            }
                                        }}
                                    />
                                </Col>
                                <Col span={6} style={{ textAlign: 'center' }}>
                                    <Button
                                        size="small"
                                        type="primary"
                                        icon={<EditOutlined />}
                                        style={{ background: "#3052d1" }}
                                        onClick={() => userModifyPermissionRequest(item).then(async response => {
                                            const userModifyPermissionResponse: UserModifyPermissionResponse
                                                = await response.json();
                                            if (response.ok) {
                                                modalRef.current!.openModal({
                                                    content: userModifyPermissionResponse.message
                                                });
                                            }
                                            else {
                                                throw userModifyPermissionResponse.error!;
                                            }
                                        }).catch(e => modalRef.current!.openModal({
                                            content: typeof e==="string"? e:JSON.stringify(e)
                                        }))}
                                    >
                                        修改权限
                                    </Button>
                                </Col>
                            </List.Item>
                        )}
                        pagination={{
                            position: "bottom",
                            align: "center",
                            total: total,
                            onChange: onPageChange,
                            responsive: true,
                            hideOnSinglePage: true,
                            showQuickJumper: true,
                        }}
                    />
                    <ModalInfo ref={modalRef}></ModalInfo>
                </Card>
            </div>
        </TemplateLayout>
    );
};

export default App;
