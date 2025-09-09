"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    detachmentDeactivateRequest,
    detachmentDeleteRequest,
    detachmentModifyRequest
} from "@/utils/requests";
import { DetachmentInfo, DetachmentOperationResponse, ModalRef } from "@/utils/types";
import { Button, Space, Tooltip, Divider } from "antd";
import React from "react";
import {
    DetachmentInfoForm,
    DetachmentList,
    ModalFooter,
    ModalInfo
} from '@/utils/items';
import {
    InfoCircleOutlined,
    EditOutlined,
    StopOutlined,
    DeleteOutlined
} from "@ant-design/icons";
import { TemplateLayout } from '@/utils/style';

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    const onOperation = async (
        detachmentInfo: DetachmentInfo,
        request: (info: DetachmentInfo) => Promise<Response>
    ) => {
        if (detachmentInfo.date) {
            detachmentInfo.start_date = detachmentInfo.date[0].format("YYYY-MM-DD");
            detachmentInfo.end_date = detachmentInfo.date[1].format("YYYY-MM-DD");
            detachmentInfo.date = undefined;
        }
        request(detachmentInfo).then(async response => {
            const responseContent: DetachmentOperationResponse = await response.json();
            if (response.ok) {
                modalRef.current!.openModal({
                    content: responseContent.message,
                    href: "/detachment"
                });
            } else {
                throw responseContent.error!;
            }
        }).catch(e=> {
            modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            });
        });
    }

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <DetachmentList modalRef={modalRef} header='支队列表'>
                    {item => (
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
                                                支队信息
                                              </div>
                                            </div>
                                            <Divider style={{ margin: "8px 0" }} />
                                            <div style={{ fontSize: 16, lineHeight: 2 }}>
                                              <div>
                                                <span style={{ color: "#888" }}>支队名称：</span>
                                                <span style={{ fontWeight: 500 }}>{item.name}</span>
                                              </div>
                                              <div>
                                                <span style={{ color: "#888" }}>起始日期：</span>
                                                <span>{item.start_date}</span>
                                              </div>
                                              <div>
                                                <span style={{ color: "#888" }}>结束日期：</span>
                                                <span>{item.end_date}</span>
                                              </div>
                                              <Divider style={{ margin: "8px 0" }} />
                                              <div>
                                                <span style={{ color: "#888" }}>支队长：</span>
                                                <span>{item.detachment_leader.join("，")}</span>
                                              </div>
                                              <div>
                                                <span style={{ color: "#888" }}>支队员：</span>
                                                <span>{item.detachment_member.join("，")}</span>
                                              </div>
                                              <Divider style={{ margin: "8px 0" }} />
                                              <div>
                                                <span style={{ color: "#888" }}>是否在进行中：</span>
                                                <span style={{ color: item.valid ? "#52c41a" : "#d4380d", fontWeight: 600 }}>
                                                  {item.valid ? "是" : "否"}
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        ),
                                            footer: <></>
                                        });
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title="修改">
                                <Button
                                    size="small"
                                    type="text"
                                    icon={<EditOutlined />}
                                    style={{ color: "#3052d1" }}
                                    onClick={() => {
                                        modalRef.current!.openModal({
                                            content: <DetachmentInfoForm
                                                initialValue={item}
                                                onFinish={i => { onOperation({ ...item, ...i }, detachmentModifyRequest); }}
                                                onFinishFailed={() => { }}
                                                header='支队信息修改'
                                            />,
                                            footer: <></>
                                        });
                                    }}
                                />
                            </Tooltip>
                            <Tooltip
                                title={item.valid ? "停用" : "已停用"}>
                                <Button
                                    size="small"
                                    type="text"
                                    icon={<StopOutlined />}
                                    style={{
                                        color: item.valid ? "#faad14" : "#bfbfbf",
                                        cursor: item.valid ? "pointer" : "not-allowed",
                                        opacity: item.valid ? 1 : 0.5,
                                    }}
                                    disabled={!item.valid}
                                    onClick={() => {
                                        if (!item.valid) return;
                                        modalRef.current!.openModal({
                                            content: `确认要停用支队"${item.name}"吗?`,
                                            footer: <ModalFooter
                                                onOk={() => {
                                                    onOperation(item, detachmentDeactivateRequest);
                                                    modalRef.current!.setIsModalOpen(false);
                                                }}
                                                onCancel={() => modalRef.current!.setIsModalOpen(false)}
                                            />,
                                        });
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title="删除">
                                <Button
                                    size="small"
                                    type="text"
                                    icon={<DeleteOutlined />}
                                    danger
                                    onClick={() => {
                                        modalRef.current!.openModal({
                                            content: `确认要删除支队"${item.name}"吗?`,
                                            footer: <ModalFooter
                                                onOk={() => {
                                                    onOperation(item, detachmentDeleteRequest);
                                                    modalRef.current!.setIsModalOpen(false);
                                                }}
                                                onCancel={() => modalRef.current!.setIsModalOpen(false)}
                                            />,
                                        });
                                    }}
                                />
                            </Tooltip>
                        </Space>
                    )}
                </DetachmentList>
                <ModalInfo ref={modalRef}></ModalInfo>
            </div>
        </TemplateLayout>
    );
};

export default App;
