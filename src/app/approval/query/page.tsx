"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    approvalApproveRequest,
    approvalPassRequest,
    approvalQueryRequest,
    approvalRejectRequest
} from "@/utils/requests";
import {
    ApprovalInfo,
    ModalRef
} from "@/utils/types";
import { Button, Space, Tooltip, Divider, List, Col, Typography, Form } from "antd";
import React from "react";
import { ModalInfo, MultiPageList, FormItem } from '@/utils/items';
import {
    InfoCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ThunderboltOutlined
} from "@ant-design/icons";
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

const cardBodyStyle: React.CSSProperties = {
    padding: 32
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    const onOperation = async (
        approvalInfo: ApprovalInfo,
        request: (info: ApprovalInfo) => Promise<Response>
    ) => {
        request(approvalInfo).then(async response => {
            const data = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    content: data.message,
                    href: "/approval/query"
                });
            } else {
                throw data.error!;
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
                <div style={cardStyle}>
                    <div style={cardBodyStyle}>
                        <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                            待审核推送列表
                        </Title>
                        <MultiPageList<ApprovalInfo>
                            request={approvalQueryRequest}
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
                                    <Col span={12} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.link}</Col>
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
                                                                            审核详情
                                                                        </div>
                                                                    </div>
                                                                    <Divider style={{ margin: "8px 0" }} />
                                                                    <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                                        <div>
                                                                            <span style={{ color: "#888" }}>送审人：</span>
                                                                            <span style={{ fontWeight: 500 }}>{item.sender_name}</span>
                                                                        </div>
                                                                        <div>
                                                                            <span style={{ color: "#888" }}>链接：</span>
                                                                            <span>{item.link}</span>
                                                                        </div>
                                                                        <Divider style={{ margin: "8px 0" }} />
                                                                        <div>
                                                                            <span style={{ color: "#888" }}>状态：</span>
                                                                            <span>{item.status}</span>
                                                                        </div>
                                                                        <div>
                                                                            <span style={{ color: "#888" }}>审核意见：</span>
                                                                            <span>{item.message}</span>
                                                                        </div>
                                                                        <div>
                                                                            <span style={{ color: "#888" }}>审核人：</span>
                                                                            <span>{item.reviewer?.username}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ),
                                                            footer: <></>
                                                        });
                                                    }}
                                                />
                                            </Tooltip>
                                            <Tooltip title="审核通过">
                                                <Button
                                                    size="small"
                                                    type="text"
                                                    icon={<CheckCircleOutlined />}
                                                    style={{ color: "#52c41a" }}
                                                    onClick={() => onOperation(item, approvalPassRequest)}
                                                />
                                            </Tooltip>
                                            <Tooltip title="审核不通过">
                                                <Button
                                                    size="small"
                                                    type="text"
                                                    icon={<CloseCircleOutlined />}
                                                    style={{ color: "#faad14" }}
                                                    onClick={() => {
                                                        modalRef.current!.openModal({
                                                            content:
                                                                <Form
                                                                    name="basic"
                                                                    layout="vertical"
                                                                    initialValues={{ ...item, remember: true }}
                                                                    onFinish={(approvalInfo: ApprovalInfo) => {
                                                                        onOperation({ ...item, ...approvalInfo }, approvalRejectRequest);
                                                                        modalRef.current!.setIsModalOpen(false);
                                                                    }}
                                                                    autoComplete="off"
                                                                >
                                                                    <div style={{ color: '#8B0000', textAlign: 'center' }}>
                                                                        <div style={{ fontSize: 24 }}>审核不通过</div>
                                                                    </div>
                                                                    <Divider style={{ borderColor: "black" }} />
                                                                    <FormItem required
                                                                        label="理由"
                                                                        name="message" />
                                                                    <Button
                                                                        type="primary"
                                                                        style={{ opacity: 0.7 }}
                                                                        htmlType="submit" block>
                                                                        提交
                                                                    </Button>
                                                                </Form>,
                                                            footer: <></>
                                                        });
                                                    }}
                                                />
                                            </Tooltip>
                                            <Tooltip title="允许发表">
                                                <Button
                                                    size="small"
                                                    type="text"
                                                    icon={<ThunderboltOutlined />}
                                                    style={{ color: "#3052d1" }}
                                                    onClick={() => onOperation(item, approvalApproveRequest)}
                                                />
                                            </Tooltip>
                                        </Space>
                                    </Col>
                                </List.Item>
                            )}
                        />
                        <ModalInfo ref={modalRef}></ModalInfo>
                    </div>
                </div>
            </div>
        </TemplateLayout>
    );
};

export default App;
