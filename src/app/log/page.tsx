"use client"
import '@ant-design/v5-patch-for-react-19';
import { logInitRequest, logQueryRequest, logWriteRequest } from "@/utils/requests";
import { DetachmentInfo, LogInfo, LogsInfo, ModalRef } from "@/utils/types";
import { Button, Space, Divider, Col, List, Form, InputNumber, Tooltip, Card, Typography } from "antd";
import React from "react";
import { FormItem, handleMessageErrorResponse, ModalInfo, MultiPageList } from '@/utils/items';
import TextArea from 'antd/es/input/TextArea';
import { env } from '@/utils/envs';
import { InfoCircleOutlined, FileTextOutlined, EditOutlined, PlusCircleOutlined } from "@ant-design/icons";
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
    background: "rgba(255,255,255,0.96)"
};

const cardBodyStyle: React.CSSProperties = {
    padding: 32
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <Card style={cardStyle} styles={{ body: cardBodyStyle }}>
                    <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                        支队实践日报列表
                    </Title>
                    <MultiPageList<LogsInfo>
                        request={logQueryRequest}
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
                                    {item.detachment?.name}
                                </Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                    <Space size="small">
                                        {/* 支队信息 */}
                                        <Tooltip title="支队信息">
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
                                                                    支队信息
                                                                </div>
                                                            </div>
                                                            <Divider style={{ margin: "8px 0" }} />
                                                            <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>支队名称：</span>
                                                                    <span style={{ fontWeight: 500 }}>{item.detachment?.name}</span>
                                                                </div>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>起始日期：</span>
                                                                    <span>{item.detachment?.start_date}</span>
                                                                </div>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>结束日期：</span>
                                                                    <span>{item.detachment?.end_date}</span>
                                                                </div>
                                                                <Divider style={{ margin: "8px 0" }} />
                                                                <div>
                                                                    <span style={{ color: "#888" }}>地区：</span>
                                                                    <span>{item.detachment?.province} {item.detachment?.city}</span>
                                                                </div>
                                                                <div>
                                                                    <span style={{ color: "#888" }}>成员数：</span>
                                                                    <span>{item.detachment?.member_num}</span>
                                                                </div>
                                                                <Divider style={{ margin: "8px 0" }} />
                                                                <div>
                                                                    <span style={{ color: "#888" }}>是否在进行中：</span>
                                                                    <span style={{
                                                                        color: item.detachment?.valid ? "#52c41a" : "#d4380d",
                                                                        fontWeight: 600
                                                                    }}>
                                                                        {item.detachment?.valid ? "是" : "否"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ),
                                                    footer: <></>
                                                })}
                                            />
                                        </Tooltip>
                                        {/* 查看实践日报 */}
                                        <Tooltip title="查看实践日报">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<FileTextOutlined />}
                                                style={{ color: "#3052d1" }}
                                                onClick={() => modalRef.current!.openModal({
                                                    content: (
                                                        <div
                                                            style={{
                                                                padding: 8,
                                                                background: "#fff",
                                                                borderRadius: 12,
                                                                maxWidth: 400,
                                                                margin: "0 auto"
                                                            }}
                                                        >
                                                            <div style={{ fontWeight: 700, marginBottom: 8 }}>实践日报</div>
                                                            <List
                                                                dataSource={item.logs}
                                                                renderItem={log => (
                                                                    <div style={{ padding: "4px 0", borderBottom: "1px dashed #e2e2e2" }}>
                                                                        <span style={{ color: "#888" }}>{log.date}</span>
                                                                        <span style={{ marginLeft: 8 }}>{log.content}</span>
                                                                    </div>
                                                                )}
                                                            />
                                                        </div>
                                                    ),
                                                    footer: <></>
                                                })}
                                            />
                                        </Tooltip>
                                        {/* 初始化实践日报 */}
                                        <Tooltip title="初始化实践日报">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<PlusCircleOutlined />}
                                                style={{ color: "#52c41a" }}
                                                onClick={() => modalRef.current!.openModal({
                                                    content: (
                                                        <div
                                                            style={{
                                                                padding: 16,
                                                                borderRadius: 12,
                                                                background: "#fff",
                                                                boxShadow: "0 2px 12px 0 rgba(120,34,180, 0.10)",
                                                                minWidth: 320,
                                                                maxWidth: 420,
                                                                margin: "0 auto"
                                                            }}
                                                        >
                                                            <div style={{ textAlign: "center", marginBottom: 16 }}>
                                                                <PlusCircleOutlined style={{ color: "#52c41a", fontSize: 32 }} />
                                                                <div style={{ fontWeight: 700, fontSize: 20, marginTop: 8 }}>
                                                                    初始化实践日报
                                                                </div>
                                                            </div>
                                                            <Divider style={{ margin: "8px 0" }} />
                                                            <Form
                                                                name="logInit"
                                                                layout="vertical"
                                                                initialValues={{ remember: true }}
                                                                onFinish={(detachmentInfo: DetachmentInfo) => {
                                                                    logInitRequest({ ...item.detachment, ...detachmentInfo }).then(response =>
                                                                        handleMessageErrorResponse(modalRef.current!, response, "/log"))
                                                                }}
                                                                onFinishFailed={e => modalRef.current!.openModal({
                                                                    content: JSON.stringify(e)
                                                                })}
                                                                autoComplete="off"
                                                                style={{ maxWidth: 360, margin: "0 auto" }}
                                                            >
                                                                <FormItem label="实践内容" name="research" />
                                                                <Form.Item label="实践人数" name="number">
                                                                    <InputNumber style={{ width: "100%" }} />
                                                                </Form.Item>
                                                                <FormItem label="省级行政区划" name="province" />
                                                                <FormItem label="市级行政区划" name="city" />
                                                                <Button
                                                                    type="primary"
                                                                    style={{
                                                                        opacity: 0.85,
                                                                        marginTop: 8,
                                                                        fontWeight: 600,
                                                                        borderRadius: 8,
                                                                        width: "100%",
                                                                        letterSpacing: 2
                                                                    }}
                                                                    htmlType="submit"
                                                                    block>
                                                                    提交
                                                                </Button>
                                                            </Form>
                                                        </div>
                                                    ),
                                                    footer: <></>
                                                })}
                                            />
                                        </Tooltip>
                                        {/* 填写实践日报 */}
                                        <Tooltip title="填写实践日报">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<EditOutlined />}
                                                style={{ color: "#faad14" }}
                                                onClick={() => modalRef.current!.openModal({
                                                    content: "",
                                                    footer: (
                                                        <Form
                                                            name="logWrite"
                                                            layout="vertical"
                                                            initialValues={{ content: env.REACT_APP_LOG_TEMPLATE, remember: true }}
                                                            onFinish={(logInfo: LogInfo) => {
                                                                logWriteRequest({ id: item.detachment?.id, ...logInfo }).then(response =>
                                                                    handleMessageErrorResponse(modalRef.current!, response, "/log"))
                                                            }}
                                                            onFinishFailed={e => modalRef.current!.openModal({
                                                                content: JSON.stringify(e)
                                                            })}
                                                            autoComplete="off"
                                                        >
                                                            <div style={{ color: '#8B0000', textAlign: 'center' }}>
                                                                <div style={{ fontSize: 20, fontWeight: 700 }}>填写实践日报</div>
                                                            </div>
                                                            <Divider style={{ borderColor: "black", margin: "8px 0" }} />
                                                            <FormItem label="日期" name="date" placeholder="格式如 yyyy-mm-dd，默认为今天" />
                                                            <Form.Item label="日报内容" name="content">
                                                                <TextArea placeholder="今天干了啥" autoSize={{ minRows: 3, maxRows: 6 }} />
                                                            </Form.Item>
                                                            <Button
                                                                type="primary"
                                                                style={{ opacity: 0.7 }}
                                                                htmlType="submit"
                                                                block>
                                                                提交
                                                            </Button>
                                                        </Form>
                                                    )
                                                })}
                                            />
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