"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    approvalModifyRequest,
    approvalQueryStatusRequest,
    approvalSendRequest
} from "@/utils/requests";
import { ApprovalInfo, ApprovalModifyResponse, ApprovalSendResponse, ModalRef } from "@/utils/types";
import { Button, Space, Tooltip, Divider, Typography, Col, Form, List } from "antd";
import React from "react";
import { ModalInfo, MultiPageList, FormItem } from '@/utils/items';
import { patternDescriptions, patterns } from '@/utils/patterns';
import {
    InfoCircleOutlined,
    EditOutlined,
    SendOutlined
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

    // 发送推送申请操作
    const onSend = async (approvalInfo: ApprovalInfo) => {
        approvalSendRequest(approvalInfo).then(async response => {
            const approvalSendResponse: ApprovalSendResponse = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    href: "/approval",
                    content: approvalSendResponse.message!
                });
            } else throw approvalSendResponse.error!
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }))
    }

    // 修改链接操作
    const onModify = async (item: ApprovalInfo, approvalInfo: ApprovalInfo) => {
        approvalModifyRequest({ ...item, ...approvalInfo }).then(async response => {
            const approvalModifyResponse: ApprovalModifyResponse = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    href: "/approval",
                    content: approvalModifyResponse.message!
                });
            } else throw approvalModifyResponse.error!
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }))
    }

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <div style={cardStyle}>
                    <div style={cardBodyStyle}>
                        <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                            推送列表
                        </Title>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                            <Button
                                type='primary'
                                icon={<SendOutlined />}
                                style={{
                                    fontWeight: 600,
                                    background: "linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116))",
                                    border: "none",
                                    letterSpacing: 2,
                                    fontSize: 16
                                }}
                                onClick={() => modalRef.current!.openModal({
                                    content: (
                                        <Form
                                            layout="vertical"
                                            onFinish={(approvalInfo: ApprovalInfo) => {
                                                onSend(approvalInfo);
                                            }}
                                            autoComplete="off"
                                        >
                                            <div style={{ color: '#8B0000', textAlign: 'center' }}>
                                                <div style={{ fontSize: 24 }}>推送审核</div>
                                            </div>
                                            <Divider style={{ borderColor: "black" }} />
                                            <FormItem required
                                                label="推送链接"
                                                name="link"
                                                pattern={patterns.link}
                                                format={patternDescriptions.link}
                                            />
                                            <FormItem required
                                                label="送审人"
                                                name="sender_name"
                                            />
                                            <Button
                                                type="primary"
                                                htmlType="submit"
                                                style={{ opacity: 0.85, marginTop: 12 }}
                                                block
                                            >
                                                提交
                                            </Button>
                                        </Form>
                                    ),
                                    footer: <></>
                                })}
                            >
                                发送推送申请
                            </Button>
                        </div>
                        <MultiPageList<ApprovalInfo>
                            request={approvalQueryStatusRequest}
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
                                                                            审核信息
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
                                                                            <span>{item.reviewer?.username || '-'}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ),
                                                            footer: <></>
                                                        });
                                                    }}
                                                />
                                            </Tooltip>
                                            <Tooltip title="修改链接">
                                                <Button
                                                    size="small"
                                                    type="text"
                                                    icon={<EditOutlined />}
                                                    style={{ color: "#3052d1" }}
                                                    onClick={() => {
                                                        modalRef.current!.openModal({
                                                            content: (
                                                                <Form
                                                                    layout="vertical"
                                                                    onFinish={(approvalInfo: ApprovalInfo) => {
                                                                        onModify(item, {
                                                                            link: approvalInfo.link,
                                                                            sender_name: item.sender_name
                                                                        });
                                                                    }}
                                                                    autoComplete="off"
                                                                >
                                                                    <div style={{ color: '#8B0000', textAlign: 'center' }}>
                                                                        <div style={{ fontSize: 24 }}>链接修改</div>
                                                                    </div>
                                                                    <Divider style={{ borderColor: "black" }} />
                                                                    <FormItem required
                                                                        label="推送链接"
                                                                        name="link"
                                                                        pattern={patterns.link}
                                                                        format={patternDescriptions.link}
                                                                        initialValue={item.link}
                                                                    />
                                                                    <Button
                                                                        type="primary"
                                                                        htmlType="submit"
                                                                        style={{ opacity: 0.85, marginTop: 12 }}
                                                                        block
                                                                    >
                                                                        提交
                                                                    </Button>
                                                                </Form>
                                                            ),
                                                            footer: <></>
                                                        });
                                                    }}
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
