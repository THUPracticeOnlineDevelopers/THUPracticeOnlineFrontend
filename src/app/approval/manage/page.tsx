"use client"
import '@ant-design/v5-patch-for-react-19';
import React, { useEffect, useRef, useState } from "react";
import { Button, Divider, Form, Select, Steps, Avatar } from "antd";
import { FormList, ModalInfo } from "@/utils/items";
import { ApprovalManageInfo, ApprovalManageResponse, ApprovalReviewerInfo, ModalRef, UserGetAllAdminResponse, UserInfo } from '@/utils/types';
import { approvalManageRequest, approvalQueryReviewerRequest, userGetAllAdminRequest } from "@/utils/requests";
import { TemplateLayout } from "@/utils/style";
import { CheckCircleFilled, UserOutlined } from '@ant-design/icons';

const ApprovalFlowSteps: React.FC<{ data: ApprovalReviewerInfo[] }> = ({ data }) => {
    if (!data || data.length === 0) {
        return <div style={{ color: "#888", textAlign: "center", margin: "16px 0" }}>暂无审批流程</div>;
    }
    return (
        <Steps
            direction="vertical"
            size="small"
            style={{ margin: "20px 0", padding: "0 128px",  }}
            current={data.length}
        >
            {data.map((item, idx) => (
                <Steps.Step
                    key={item.reviewer?.username || idx}
                    title={
                        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <Avatar
                                size={32}
                                icon={<UserOutlined />}
                                style={{ background: "#f0e7fd", color: "#6716b7" }}
                            />
                            {item.reviewer?.username}
                        </span>
                    }
                    description={
                        <span style={{ color: "#888" }}>{item.reviewer?.user_permission}</span>
                    }
                />
            ))}
        </Steps>
    );
};

const App: React.FC = () => {
    const modalRef = useRef<ModalRef>(null);
    const [administrators, setAdministrators] = useState<UserInfo[]>([]);
    const [flowData, setFlowData] = useState<ApprovalReviewerInfo[]>([]);

    useEffect(() => {
        userGetAllAdminRequest().then(async response => {
            const userGetAllAdminResponse: UserGetAllAdminResponse = await response.json();
            if (response.ok) {
                setAdministrators(userGetAllAdminResponse['all-admin']!);
            } else throw userGetAllAdminResponse.error!;
        }).catch(e => {
            modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            });
        });
    }, []);

    // 拉取全部审批流程数据
    useEffect(() => {
        approvalQueryReviewerRequest(1).then(async response => {
            const json = await response.json();
            if (response.ok) {
                setFlowData(json.results || []);
            } else throw json.error;
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }));
    }, []);

    const onFinish = (approvalManageInfo: ApprovalManageInfo) => {
        approvalManageRequest(approvalManageInfo).then(async response => {
            const approvalManageResponse: ApprovalManageResponse = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    href: "/",
                    content: (
                        <div style={{ textAlign: "center", padding: 18 }}>
                            <CheckCircleFilled style={{ fontSize: 38, color: "#52c41a" }} />
                            <div style={{ marginTop: 10, fontSize: 18, fontWeight: 600 }}>
                                {approvalManageResponse.message}
                            </div>
                        </div>
                    ),
                });
            } else throw approvalManageResponse.error;
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }));
    };

    return (
        <TemplateLayout>
            <div style={{
                flex: 1,
                minHeight: 'calc(100vh - 64px)',
                paddingTop: 80,
                paddingBottom: 16,
                background: "linear-gradient(120deg, #f5e6e8 0%, #e5f0fc 100%)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
            }}>
                <div style={{
                    width: 480,
                    background: "rgba(255,255,255,0.85)",
                    borderRadius: 20,
                    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.2)",
                    backdropFilter: "blur(6px)",
                    WebkitBackdropFilter: "blur(6px)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    padding: "32px 36px 36px 36px",
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    transition: "box-shadow 0.2s"
                }}>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        flexDirection: "column",
                        gap: 8,
                        marginBottom: 20,
                    }}>
                        <div style={{ fontSize: 26, fontWeight: 800, color: "#6716b7", letterSpacing: 2, textShadow: "0 2px 6px #e3e0f2" }}>推送审核成员管理</div>
                        <div style={{
                            fontSize: 15,
                            color: "#888",
                            marginBottom: 12,
                            textAlign: "center",
                            fontWeight: 500,
                        }}>
                            请设置审核流程成员（依审核先后顺序）。每次提交将覆盖原有流程，带 * 的为必填项。
                        </div>
                    </div>
                    <Divider style={{ borderColor: "#c9baf7", margin: "12px 0 22px 0" }} />
                    <Form
                        name="approval-manage"
                        layout="vertical"
                        onFinish={onFinish}
                        autoComplete="off"
                        style={{ background: "transparent", boxShadow: "none", padding: 0, width: "100%" }}
                    >
                        <FormList
                            required
                            label="审核成员（依审核先后顺序）"
                            name="username"
                            renderItem={name =>
                                <Form.Item
                                    required
                                    name={name}
                                    rules={[{ required: true, message: '请选择审核成员' }]}
                                >
                                    <Select
                                        style={{ width: '100%' }}
                                        showSearch
                                        options={administrators.map(user => ({ label: user.username, value: user.username }))}
                                        placeholder="选择成员"
                                    ></Select>
                                </Form.Item>
                            }
                            errorCallback={e => modalRef.current!.openModal({
                                content: typeof e === "string" ? e : JSON.stringify(e)
                            })}
                        />
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            style={{
                                marginTop: 30,
                                fontWeight: 600,
                                fontSize: 17,
                                height: 42,
                                borderRadius: 10,
                                boxShadow: "0 2px 8px rgba(103,22,183,0.07)",
                                background: "linear-gradient(90deg,#ff7c7c 0%, #a98cf7 100%)",
                                border: "none",
                                transition: "background 0.2s, box-shadow 0.2s",
                                opacity: 1
                            }}
                        >
                            提交
                        </Button>
                    </Form>
                    <Divider style={{ borderColor: "#c9baf7", margin: "32px 0 12px 0" }} />
                    <div style={{ marginBottom: 16 }}>
                        <div style={{ fontWeight: 700, fontSize: 16, color: "#6716b7", marginBottom: 10, textAlign: "center" }}>
                            当前的审批流程（按审批先后顺序）
                        </div>
                        <ApprovalFlowSteps data={flowData} />
                    </div>
                </div>
                <ModalInfo ref={modalRef} />
            </div>
        </TemplateLayout>
    );
};

export default App;
