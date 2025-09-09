"use client"
import '@ant-design/v5-patch-for-react-19';
import React from "react";
import { DetachmentList, FormItem, ModalInfo } from '@/utils/items';
import { noticeSendRequest } from '@/utils/requests';
import { ModalRef, NoticeInfo, NoticeSendResponse } from '@/utils/types';
import { Button, Checkbox, Form, FormProps } from 'antd';
import { TemplateLayout } from "@/utils/style";
import { CheckCircleFilled } from '@ant-design/icons';

const contentStyle: React.CSSProperties = {
    flex: 1,
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 80,
    paddingBottom: 16,
    background: "linear-gradient(120deg, #f5e6e8 0%, #e5f0fc 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
};

const glassBoxStyle: React.CSSProperties = {
    width: 880,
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
};

const titleRowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    flexDirection: "column",
    gap: 8,
    marginBottom: 20,
};

const formTitleStyle: React.CSSProperties = {
    fontSize: 26,
    fontWeight: 800,
    color: "#6716b7",
    letterSpacing: 2,
    textShadow: "0 2px 6px #e3e0f2"
};

const descStyle: React.CSSProperties = {
    fontSize: 15,
    color: "#888",
    marginBottom: 12,
    textAlign: "center",
    fontWeight: 500,
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);
    const detachment = React.useRef<number[]>([]);

    const onFinish: FormProps<NoticeInfo>['onFinish'] = async (noticeInfo) => {
        noticeInfo.detachment = detachment.current;
        noticeSendRequest(noticeInfo).then(async response => {
            const noticeSendResponse: NoticeSendResponse = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    content: (
                        <div style={{ textAlign: "center", padding: 18 }}>
                            <CheckCircleFilled style={{ fontSize: 38, color: "#52c41a" }} />
                            <div style={{ marginTop: 10, fontSize: 18, fontWeight: 600 }}>
                                {noticeSendResponse.message}
                            </div>
                        </div>
                    ),
                    href: "/"
                });
            } else {
                modalRef.current!.openModal({
                    content: noticeSendResponse.error
                });
            }
        }).catch(e => {
            modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            });
        });
    };

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <div style={glassBoxStyle}>
                    <div style={titleRowStyle}>
                        <div style={formTitleStyle}>通知发布</div>
                        <div style={descStyle}>
                            请填写通知的相关信息，带 * 的为必填项。
                        </div>
                    </div>
                    <Form
                        name="notice"
                        layout="vertical"
                        style={{
                            background: "transparent",
                            boxShadow: "none",
                            padding: 0,
                            width: "100%"
                        }}
                        initialValues={{ sender: "团委实践组" }}
                        onFinish={onFinish}
                        autoComplete="off"
                    >
                        <FormItem required label="通知标题" name="title"></FormItem>
                        <FormItem required label="通知内容" name="content"></FormItem>
                        <FormItem label="发送者" name="sender"></FormItem>
                        <div style={{ fontWeight: 700, color: "#6716b7", marginTop: 8, marginBottom: 6, letterSpacing: 1 }}>
                            需要发送到的支队
                        </div>
                        <DetachmentList modalRef={modalRef}>
                            {item => (
                                <div style={{ marginBottom: 8 }}>
                                    <Checkbox
                                        onChange={e => {
                                            if (e.target.checked) {
                                                detachment.current.push(item.id!);
                                            } else {
                                                detachment.current =
                                                    detachment.current.filter(k => k != item.id!);
                                            }
                                        }}
                                    >
                                    </Checkbox>
                                </div>
                            )}
                        </DetachmentList>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            style={{ marginTop: 18 }}
                        >
                            提交
                        </Button>
                    </Form>
                    <ModalInfo ref={modalRef} />
                </div>
            </div>
            <style jsx global>{`
                ::-webkit-scrollbar {
                    width: 8px;
                }
                ::-webkit-scrollbar-track {
                    border-radius: 4px;
                    background: #ede8f5;
                }
                ::-webkit-scrollbar-thumb {
                    border-radius: 4px;
                    background:rgba(103,22,183,0.10);
                }
                .ant-form-item-label > label {
                    font-weight: 700 !important;
                    color: #6716b7 !important;
                    letter-spacing: 1px;
                }
                .ant-btn-primary {
                    background: linear-gradient(90deg,#ff7c7c 0%, #a98cf7 100%);
                    border: none;
                    font-weight: 600;
                    font-size: 17px;
                    height: 42px;
                    border-radius: 10px;
                    box-shadow: 0 2px 8px rgba(103,22,183,0.07);
                    transition: background 0.2s, box-shadow 0.2s;
                }
                .ant-btn-primary:hover, .ant-btn-primary:focus {
                    background: linear-gradient(90deg,#a98cf7 0%, #ff7c7c 100%);
                    box-shadow: 0 4px 20px rgba(103,22,183,0.20);
                }
                .ant-picker {
                    border-radius: 8px !important;
                }
                .ant-input, .ant-select-selector, .ant-picker {
                    background: rgba(245,245,245,0.7) !important;
                    border: 1.2px solid #e9e9f0 !important;
                }
                .ant-input:focus, .ant-select-focused .ant-select-selector, .ant-picker-focused {
                    border-color: #a98cf7 !important;
                    box-shadow: 0 0 0 2px rgba(169,140,247,0.10) !important;
                }
            `}</style>
        </TemplateLayout>
    );
};

export default App;
