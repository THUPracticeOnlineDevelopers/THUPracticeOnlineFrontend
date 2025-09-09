"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    letterDownloadRequest,
    letterTemplateGetRequest
} from "@/utils/requests";
import { LetterInfo, ModalRef } from "@/utils/types";
import {
    Button,
    Tooltip,
    Card,
    List,
    Col,
    Typography,
} from "antd";
import React from "react";
import { handleFileDownload, ModalInfo, MultiPageList } from '@/utils/items';
import { DownloadOutlined } from '@ant-design/icons';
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
                        公函模板
                    </Title>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                        <Button
                            type='primary'
                            href="/letter/fill"
                            style={{
                                fontWeight: 600,
                                background: "linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116))",
                                border: "none",
                                letterSpacing: 2,
                                fontSize: 16
                            }}>公函填写</Button>
                    </div>
                    <MultiPageList<LetterInfo>
                        request={letterTemplateGetRequest}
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
                                    <span style={{ marginLeft: 8 }}>{item.filename}</span>
                                </Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                    <Tooltip title="下载">
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<DownloadOutlined />}
                                            style={{ color: "#722ed1" }}
                                            onClick={() => {
                                                letterDownloadRequest(item)
                                                    .then(response => handleFileDownload(response))
                                                    .catch(e =>
                                                        modalRef.current!.openModal({
                                                            content: typeof e==="string"? e:JSON.stringify(e)
                                                        }))
                                            }}></Button>
                                    </Tooltip>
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
