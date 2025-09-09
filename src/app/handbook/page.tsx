"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    userInfoRequest,
    handbookAddCoauthorRequest,
    handbookCreateRequest,
    handbookDeleteRequest,
    handbookGetLinkRequest,
    handbookModifyRequest,
    userFeishuBindRequest
} from "@/utils/requests";
import {
    UserInfoResponse,
    HandbookCreateResponse,
    HandbookGetLinkResponse,
    HandbookInfo,
    MessageErrorResponse,
    ModalRef,
    UserFeishuBindResponse
} from "@/utils/types";
import { Button, Space, Card, List, Col, Typography, Divider, Form, Dropdown, Tooltip } from "antd";
import React from "react";
import { FormItem, handleMessageErrorResponse, ModalInfo } from '@/utils/items';
import { InfoCircleOutlined, EditOutlined, DeleteOutlined, UserAddOutlined, LinkOutlined, PlusOutlined, DownOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { TemplateLayout } from '@/utils/style';

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const userFeishuBind = (modalRef: ModalRef, message: string) =>
    userFeishuBindRequest()
        .then(async response => {
            const userFeishuBindResponse: UserFeishuBindResponse = await response.json();
            if (response.ok) {
                modalRef.openModal({
                    href: userFeishuBindResponse.auth_url,
                    content: message
                });
            } else throw userFeishuBindResponse.error!;
        })
        .catch(e =>
            modalRef.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            })
        );

type HandbookUploadProps = {
    modalRef: ModalRef;
    handbookInfo: HandbookInfo;
    header: React.ReactNode;
    request: (handbookInfo: HandbookInfo) => Promise<Response>;
};

const HandbookUpload: React.FC<HandbookUploadProps> = ({ modalRef, handbookInfo, header, request }) => {
    return <Form
        name="basic"
        layout="vertical"
        initialValues={{ ...handbookInfo, remember: true }}
        onFinish={(newHandbookInfo: HandbookInfo) => {
            request({ ...handbookInfo, ...newHandbookInfo }).then(async response => {
                const handbookCreateResponse: HandbookCreateResponse = await response.json();
                if (response.ok) {
                    modalRef.openModal({
                        href: "/handbook",
                        content: "创建成功"
                    });
                } else throw handbookCreateResponse.error;
            }).catch(e => {
                if (typeof e === "string" && e.includes("飞书") && e.includes("授权")) {
                    userFeishuBind(modalRef, e + "，是否跳转到授权飞书页面？");
                }
                else {
                    modalRef.openModal({
                        content: typeof e==="string"? e:JSON.stringify(e)
                    });
                }
            });
        }}
        autoComplete="off"
    >
        <div style={{ color: '#8B0000', textAlign: 'center' }}>
            <div style={{ fontSize: 24 }}>
                {header}
            </div>
        </div>
        <Divider style={{ borderColor: "black" }} />
        <FormItem required
            label="标题"
            name="title" />
        <Button
            type="primary"
            style={{ opacity: 0.7 }}
            htmlType="submit" block>
            提交
        </Button>
    </Form>;
}

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);
    const [data, setData] = React.useState<HandbookInfo[]>([]);
    const [userPermission,setUserPermission] = React.useState("");

    React.useEffect(() => {
        userInfoRequest().then(async response => {
            const userInfoResponse
                :UserInfoResponse = await response.json();
            if(response.ok) {
                const {user_permission} = userInfoResponse['user-info']!;
                setUserPermission(user_permission!);
            }
            else throw userInfoResponse.error;
        }).catch(e=>modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }))
    },[])
    
    React.useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const messageValue = queryParams.get('message');
        const errorValue = queryParams.get("error");
        if (messageValue || errorValue) {
            window.history.replaceState({}, document.title, "/handbook");
            modalRef.current!.openModal({
                content: messageValue || errorValue,
                href: "/handbook"
            })
        }
        handbookGetLinkRequest().then(async response => {
            const handbookGetLinkResponse: HandbookGetLinkResponse = await response.json();
            if (response.ok) {
                setData(handbookGetLinkResponse.handbook!);
            }
            else throw handbookGetLinkResponse.error!;
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }));
    }, []);

    // 菜单项只设置key和icon/label, 不要onClick
    const headerActions = [
        {
            key: 'feishu',
            icon: <UserAddOutlined />,
            label: "授权飞书账号",
        },
        {
            key: 'create',
            icon: <PlusOutlined />,
            label: "创建支队长手册",
        }
    ];

    return (
        <TemplateLayout>
            <div style={contentStyle}>
                <Card
                    style={{
                        boxShadow: "0 6px 24px 0 rgba(80, 34, 97, 0.12)",
                        borderRadius: 16,
                        margin: "24px auto",
                        maxWidth: 900,
                        background: "rgba(255,255,255,0.96)"
                    }}
                    styles={{ body: { padding: 32 } }}
                >
                    <Title level={2} style={{ textAlign: 'center', margin: 0, fontWeight: 700, letterSpacing: 2 }}>
                        支队长手册
                    </Title>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                        {["超级管理员", "普通管理员"].includes(userPermission) ? <Dropdown
                            menu={{
                                items: headerActions,
                                onClick: ({ key }) => {
                                    if (key === 'feishu') {
                                        userFeishuBind(modalRef.current!, "是否跳转到授权飞书页面？");
                                    } else if (key === 'create') {
                                        modalRef.current!.openModal({
                                            content: <HandbookUpload
                                                header="创建支队长手册"
                                                modalRef={modalRef.current!}
                                                handbookInfo={{}}
                                                request={handbookCreateRequest}
                                            />,
                                            footer: <></>
                                        });
                                    }
                                }
                            }}
                            placement="bottomRight"
                            arrow
                        >
                            <Button
                                type="primary"
                                icon={<DownOutlined />}
                                style={{
                                    fontWeight: 500,
                                    letterSpacing: 1,
                                    padding: '0 20px',
                                    background: 'linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116))',
                                    border: 'none'
                                }}>
                                操作
                            </Button>
                        </Dropdown> : <></>}
                    </div>
                    <List
                        dataSource={data}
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
                                <Col span={12} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.title}</Col>
                                <Col span={12} style={{ textAlign: 'center' }}>
                                <Tooltip title="详细信息">
                                    <Button
                                        size="small"
                                        type="text"
                                        style={{ color: "#722ed1" }}
                                        icon={<InfoCircleOutlined />}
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
                                                            手册信息
                                                        </div>
                                                    </div>
                                                    <Divider style={{ margin: "8px 0" }} />
                                                    <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                        <div>
                                                            <span style={{ color: "#888" }}>标题：</span>
                                                            <span style={{ fontWeight: 500 }}>{item.title}</span>
                                                        </div>
                                                        <div>
                                                            <span style={{ color: "#888" }}>创建时间：</span>
                                                            <span>{item.created_at}</span>
                                                        </div>
                                                        <div>
                                                            <span style={{ color: "#888" }}>手册ID：</span>
                                                            <span>{item.id}</span>
                                                        </div>
                                                        <div>
                                                            <span style={{ color: "#888" }}>链接：</span>
                                                            <span>{item.url}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                            footer: <></>
                                        })}
                                    >
                                    </Button>
                                </Tooltip>
                                <Tooltip title="打开">
                                    <Button
                                        size="small"
                                        type="text"
                                        style={{ color: "#722ed1" }}
                                        icon={<LinkOutlined />}
                                        href={item.url}
                                        target="_blank"
                                    >
                                    </Button>
                                </Tooltip>
                                <Tooltip title="启用编辑">
                                    <Button
                                        size="small"
                                        type="text"
                                        style={{ color: "#722ed1" }}
                                        icon={<PlusCircleOutlined />}
                                        onClick={() => {
                                            handbookAddCoauthorRequest(item).then(
                                                async response => {
                                                    const messageErrorResponse: MessageErrorResponse = await response.json();
                                                    if (response.ok) {
                                                        handleMessageErrorResponse(modalRef.current!, messageErrorResponse as Response, "/handbook");
                                                    }
                                                    else throw messageErrorResponse.error;
                                                }).catch(e => {
                                                    if (typeof e === "string" && e.includes("飞书") && e.includes("授权")) {
                                                        userFeishuBind(modalRef.current!, e + "，是否跳转到授权飞书页面？");
                                                    }
                                                    else {
                                                        modalRef.current!.openModal({
                                                            content: typeof e==="string"? e:JSON.stringify(e)
                                                        });
                                                    }
                                                });
                                        }}>
                                    </Button>
                                </Tooltip>
                                <Tooltip title="修改标题">
                                    <Button
                                        size="small"
                                        type="text"
                                        style={{ color: "#722ed1" }}
                                        icon={<EditOutlined />}
                                        onClick={() => modalRef.current!.openModal({
                                            content: <HandbookUpload
                                                header="修改支队长手册标题"
                                                modalRef={modalRef.current!}
                                                handbookInfo={item}
                                                request={handbookModifyRequest}
                                            />,
                                            footer: <></>
                                        })}>
                                    </Button>
                                </Tooltip>
                                <Tooltip title="删除">
                                    <Button
                                        size="small"
                                        type="text"
                                        icon={<DeleteOutlined />}
                                        danger
                                        onClick={() => {
                                            modalRef.current!.openModal({
                                                content: `确认要删除手册"${item.title}"吗?`,
                                                footer: (
                                                    <Space style={{ display: 'flex', justifyContent: 'center' }}>
                                                        <Button type="primary" danger onClick={() => {
                                                            handbookDeleteRequest(item).then(
                                                                async response => handleMessageErrorResponse(modalRef.current!, response, "/handbook")
                                                            );
                                                            modalRef.current!.setIsModalOpen(false);
                                                        }}>
                                                            确认
                                                        </Button>
                                                        <Button onClick={() => modalRef.current!.setIsModalOpen(false)}>
                                                            取消
                                                        </Button>
                                                    </Space>
                                                )
                                            })
                                        }}>
                                    </Button>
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
