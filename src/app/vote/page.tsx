"use client"
import '@ant-design/v5-patch-for-react-19';
import { userInfoRequest, voteGetRequest, voteSubmitRequest } from "@/utils/requests";
import { ModalRef, UserInfoResponse, VoteAnswerInfo, VoteInfo } from "@/utils/types";
import { Button, Space, Card, List, Col, Form, Checkbox, Input, Typography, Radio, Slider, Divider, Tooltip, Tag } from "antd";
import React from "react";
import { getAllMultiPageList, handleMessageErrorResponse, ModalInfo } from '@/utils/items';
import { env } from '@/utils/envs';
import { TemplateLayout } from '@/utils/style';
import {
    InfoCircleOutlined,
    EditOutlined
} from "@ant-design/icons";

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const VoteSubmitForm = ({ modalRef, voteInfo }: { modalRef: React.RefObject<ModalRef|null>, voteInfo: VoteInfo }) => {
    return (
        <Form
            name="basic"
            layout="horizontal"
            initialValues={{ remember: true }}
            validateMessages={{ required: "请填写该字段", whitespace: "该字段不能为空" }}
            onFinish={(voteAnswerInfo: VoteAnswerInfo) => {
                voteAnswerInfo.answers = voteAnswerInfo.answers?.map(({ answer }, index) => ({
                    answer: (typeof answer === "string" &&
                        voteInfo.questions![index].question_type === env.REACT_APP_QUESTION_TYPES[0].value) ?
                        answer.split("-").slice(1).join("-") :
                        (Array.isArray(answer) &&
                            voteInfo.questions![index].question_type === env.REACT_APP_QUESTION_TYPES[1].value) ?
                            answer.map(s => s.split("-").slice(1).join("-")) :
                            answer,
                    question_idx: index
                }));
                voteSubmitRequest({ id: voteInfo.id, ...voteAnswerInfo }).then(response =>
                    handleMessageErrorResponse(modalRef.current!, response, "/vote")
                );
            }}
            onFinishFailed={() => { }}
            autoComplete="off">
            <Form.List name="answers" initialValue={new Array(voteInfo.questions?.length).fill({})}>
                {(fields) => fields.map(field => {
                    const q = voteInfo.questions![field.key];
                    return (
                        <Card
                            key={field.key}
                            size="small"
                            title={q.question_text}
                            style={{ marginBottom: 12, borderRadius: 12, background: "#f8f2fa", boxShadow: "0 2px 8px 0 rgba(160, 105, 180, 0.06)", padding: "16px 0" }}
                        >
                            <Form.Item key={field.key} name={[field.name, "answer"]}>
                                {
                                    q.question_type === env.REACT_APP_QUESTION_TYPES[0].value ?
                                        <Radio.Group options={q.options?.map((option, index) => ({
                                            value: `${index}-${option}`,
                                            label: option,
                                        }))} /> :
                                        q.question_type === env.REACT_APP_QUESTION_TYPES[1].value ?
                                            <Checkbox.Group options={q.options?.map((option, index) => ({
                                                value: `${index}-${option}`,
                                                label: option,
                                            }))} /> :
                                            q.question_type === env.REACT_APP_QUESTION_TYPES[2].value ?
                                                <Input /> :
                                                q.question_type === env.REACT_APP_QUESTION_TYPES[3].value ?
                                                    <Slider
                                                        min={q.min_score}
                                                        max={q.max_score}
                                                        step={q.step} /> :
                                                    <p>未知的题目类型</p>
                                }
                            </Form.Item>
                        </Card>
                    );
                })}
            </Form.List>
            <Button
                type="primary"
                style={{ opacity: 0.7 }}
                htmlType="submit" block>
                提交
            </Button>
        </Form>
    );
};

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);
    const [userPermission, setUserPermission] = React.useState("");
    const [voteForms, setVoteForms] = React.useState<VoteInfo[]>([]);

    React.useEffect(() => {
        userInfoRequest().then(async response => {
            const userInfoResponse: UserInfoResponse = await response.json();
            if (response.ok) {
                setUserPermission(userInfoResponse['user-info']!.user_permission!);
            }
            else throw userInfoResponse.error;
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }))
    }, []);

    React.useEffect(() => {
        getAllMultiPageList<VoteInfo>(modalRef, voteGetRequest).then(voteInfos =>
            setVoteForms(voteInfos.filter(
                voteInfo => voteInfo.permissions?.includes(userPermission)
            )));
    }, [userPermission]);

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
                        问卷列表
                    </Title>
                    <List
                        dataSource={voteForms.filter(voteInfo => voteInfo.is_published && !voteInfo.is_closed)}
                        header={<></>}
                        pagination={{
                            position: "bottom",
                            align: "center",
                            responsive: true,
                            hideOnSinglePage: true,
                            showQuickJumper: true,
                        }}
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
                                    <Space size="small">
                                        <Tooltip title="问卷信息">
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
                                                                问卷信息
                                                            </div>
                                                        </div>
                                                        <Divider style={{ margin: "8px 0" }} />
                                                        <div style={{ fontSize: 16, lineHeight: 2 }}>
                                                            <div>
                                                                <span style={{ color: "#888" }}>问卷标题：</span>
                                                                <span style={{ fontWeight: 500 }}>{item.title}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>权限：</span>
                                                                <span>{item.permissions?.join("、")}</span>
                                                            </div>
                                                            <div>
                                                                <span style={{ color: "#888" }}>当前状态：</span>
                                                                <span style={{ color: item.is_published && !item.is_closed ? "#52c41a" : "#d4380d", fontWeight: 600 }}>
                                                                    {item.is_published && !item.is_closed ? "可填写" : (item.is_closed ? "已关闭" : "未发布")}
                                                                </span>
                                                            </div>
                                                            <Divider style={{ margin: "8px 0" }} />
                                                            <div>
                                                                <span style={{ color: "#888" }}>题目列表：</span>
                                                                <List
                                                                dataSource={item.questions}
                                                                style={{ background: "#fafaff", borderRadius: 8, padding: 8 }}
                                                                renderItem={q => (
                                                                    <List.Item
                                                                    style={{
                                                                        borderRadius: 6,
                                                                        marginBottom: 8,
                                                                        background: "#fff",
                                                                        boxShadow: "0 1px 4px rgba(100,0,200,0.06)",
                                                                        transition: "box-shadow 0.2s"
                                                                    }}
                                                                    >
                                                                    <List.Item.Meta
                                                                        avatar={
                                                                        <span
                                                                            style={{
                                                                            display: "inline-block",
                                                                            minWidth: 28,
                                                                            height: 28,
                                                                            borderRadius: "50%",
                                                                            background: "#f3eafd",
                                                                            color: "#722ed1",
                                                                            fontWeight: "bold",
                                                                            textAlign: "center",
                                                                            lineHeight: "28px",
                                                                            marginLeft: 12 // 这里调整左侧间距
                                                                            }}
                                                                        >
                                                                            {q.question_idx! + 1}
                                                                        </span>
                                                                        }
                                                                        title={
                                                                        <Tag color="purple" style={{ marginRight: 8 }}>
                                                                            {env.REACT_APP_QUESTION_TYPES.find(type => type.value === q.question_type)?.label}
                                                                        </Tag>
                                                                        }
                                                                        description={
                                                                        <span style={{ color: "#333" }}>{q.question_text}</span>
                                                                        }
                                                                    />
                                                                    </List.Item>
                                                                )}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ),
                                                footer: <></>
                                            })}
                                        /></Tooltip>
                                        <Tooltip title="填写">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<EditOutlined />}
                                                style={{
                                                    color: item.is_closed || !item.is_published ? "#bfbfbf" : "#722ed1",
                                                    cursor: item.is_closed || !item.is_published ? "not-allowed" : "pointer",
                                                    opacity: item.is_closed || !item.is_published ? 0.5 : 1,
                                                }}
                                                disabled={!(item.is_published && !item.is_closed)}
                                                onClick={() => {
                                                    if (!(item.is_published && !item.is_closed)) return;
                                                    modalRef.current!.openModal({
                                                        content: <VoteSubmitForm
                                                            key={item.id}
                                                            modalRef={modalRef}
                                                            voteInfo={item}
                                                        />,
                                                        footer: <></>
                                                    });
                                                }}>
                                            </Button>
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
