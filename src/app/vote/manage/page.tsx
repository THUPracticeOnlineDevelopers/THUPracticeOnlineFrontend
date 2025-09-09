"use client"
import '@ant-design/v5-patch-for-react-19';
import {
    userGetByIdRequest,
    voteCloseRequest,
    voteCreateRequest,
    voteDeleteRequest,
    voteGetRequest,
    votePublishRequest,
    voteResultRequest,
} from "@/utils/requests";
import {
    ModalRef,
    UserGetByIdResponse,
    UserInfo,
    VoteInfo,
    VoteResultResponse,
    VoteSubmissionInfo,
} from "@/utils/types";
import {
    Button,
    Space,
    Card,
    List,
    Col,
    Form,
    Divider,
    Row,
    Checkbox,
    Input,
    InputNumber,
    Select,
    Typography,
    Tooltip,
    Tag,
    Progress
} from "antd";
import React from "react";
import {
    FormItem,
    handleMessageErrorResponse,
    ModalInfo,
    MultiPageList
} from '@/utils/items';
import { env } from '@/utils/envs';
import {
    CloseOutlined,
    MinusCircleOutlined,
    PlusOutlined,
    InfoCircleOutlined,
    EditOutlined,
    StopOutlined,
    DeleteOutlined,
    BarChartOutlined,
    OrderedListOutlined
} from '@ant-design/icons';
import { TemplateLayout } from '@/utils/style';

const { Title } = Typography;

const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 'calc(100vh - 64px)',
    paddingTop: 64,
    background: "linear-gradient(135deg,#f3e7e9 0%,#e3eeff 100%)"
};

const QuestionForm = ({ fieldName }: { fieldName: number }) => {
    const [type, setType] = React.useState(0);
    const [min, setMin] = React.useState(0);
    const [max, setMax] = React.useState(0);
    return <>
        <Form.Item>
            <Form.Item
                name={[fieldName, "question_text"]}
                label="题目描述"
                rules={[{ required: true, whitespace: true }]}>
                <Input />
            </Form.Item>
            <Form.Item
                label="题目类型"
                name={[fieldName, "question_type"]}
                rules={[{ required: true, whitespace: true }]}>
                <Select options={env.REACT_APP_QUESTION_TYPES} onChange={value =>
                    setType(env.REACT_APP_QUESTION_TYPES.findIndex(t => t.value === value))} />
            </Form.Item>
            <Form.Item>
                {
                    (type === 0 || type === 1) ? <Form.Item
                        name={[fieldName, "options"]}
                        rules={[{ required: true, message: "选项列表不能为空" }]}>
                        <Form.List
                            name={[fieldName, "options"]}
                        >
                            {(fields, { add, remove }, { errors, warnings }) => (
                                <>
                                    {fields.map((field, index) => <Row key={field.key}>
                                        <Form.Item
                                            name={field.name}
                                            label={`选项 ${index + 1}`}
                                            rules={[{ required: true, whitespace: true, message: "请填写该字段" }]}>
                                            <Input placeholder="选项描述" />
                                        </Form.Item>
                                        <MinusCircleOutlined onClick={() => remove(field.name)} />
                                    </Row>)}{errors}{warnings}
                                    <Form.Item>
                                        <Button
                                            type="dashed"
                                            onClick={() => add(fields.length)}
                                            block icon={<PlusOutlined />}>
                                            添加选项
                                        </Button>
                                    </Form.Item>
                                </>
                            )}
                        </Form.List>
                    </Form.Item> :
                        type == 2 ? <></> :
                            type == 3 ? <>
                                <Form.Item
                                    name={[fieldName, "min_score"]}
                                    label="最低分"
                                    rules={[{ required: true, message: "请填写该字段" }]}>
                                    <InputNumber
                                        min={-1000}
                                        max={max}
                                        changeOnBlur
                                        changeOnWheel
                                        onChange={value => value && setMin(value)} />
                                </Form.Item>
                                <Form.Item
                                    name={[fieldName, "max_score"]}
                                    label="最高分"
                                    rules={[{ required: true, message: "请填写该字段" }]}>
                                    <InputNumber
                                        min={min}
                                        max={1000}
                                        changeOnBlur
                                        changeOnWheel
                                        onChange={value => value && setMax(value)} />
                                </Form.Item>
                                <Form.Item
                                    name={[fieldName, "step"]}
                                    label="步长"
                                    rules={[{ required: true, message: "请填写该字段" }]}>
                                    <InputNumber
                                        min={1}
                                        max={1000}
                                        changeOnBlur
                                        changeOnWheel />
                                </Form.Item>
                            </> :
                                <p>错误的题目类型</p>
                }
            </Form.Item>
        </Form.Item>
    </>
}

const QuestionList = ({ name }: { name: string }) => {
    return <Form.Item
        name={name}
        rules={[{ required: true, message: "问题列表不能为空" }]}>
        <Form.List name={name}>
            {(fields, { add, remove }, { errors, warnings }) => (
                <>
                    {fields.map((field, index) =>
                        <Card
                            key={field.key}
                            size="small"
                            title={`问题 ${index + 1}`}
                            extra={<CloseOutlined onClick={() => remove(field.name)} />}>
                            <QuestionForm fieldName={field.name} />
                        </Card>
                    )}{errors}{warnings}
                    <Form.Item>
                        <Button
                            type="dashed"
                            onClick={() => add(fields.length)}
                            block icon={<PlusOutlined />}>
                            添加问题
                        </Button>
                    </Form.Item>
                </>
            )}
        </Form.List>
    </Form.Item>
};

type VoteFormProps = {
    header: React.ReactNode;
    modalRef: React.RefObject<ModalRef | null>;
    request: (voteInfo: VoteInfo) => Promise<Response>;
    initialValue?: VoteInfo;
};

const VoteForm = ({ header, modalRef, request, initialValue }: VoteFormProps) => {
    return <Form
        name="basic"
        layout="horizontal"
        initialValues={{ ...{ title: "", permissions: [], questions: [] }, ...initialValue, remember: true }}
        validateMessages={{ required: "请填写该字段", whitespace: "该字段不能为空" }}
        onFinish={(voteInfo: VoteInfo) => {
            voteInfo.questions = voteInfo.questions?.map((q, i) => ({ ...q, question_idx: i }))
            request({ ...initialValue, ...voteInfo }).then(response =>
                handleMessageErrorResponse(modalRef.current!, response, "/vote/manage"))
        }}
        onFinishFailed={() => { }}
        autoComplete="off"
    >
        <div style={{ color: '#8B0000', textAlign: 'center' }}>
            <div style={{ fontSize: 24 }}>{header}</div>
        </div>
        <Divider style={{ borderColor: "black" }} />
        <FormItem required label="问卷标题" name="title" />
        <Form.Item
            rules={[{ required: true }]}
            label="可填写人员"
            name="permissions"
        >
            <Checkbox.Group
                style={{ width: "100%" }}
                options={env.REACT_APP_USER_PERMISSIONS.map((s: string) => ({ label: s, value: s }))}
            ></Checkbox.Group>
        </Form.Item>
        <QuestionList name="questions" />
        <Button
            type="primary"
            style={{ opacity: 0.7 }}
            htmlType="submit" block>
            提交
        </Button>
    </Form>
};

/** 统计图表组件，单选/多选为条形图，打分为平均分进度条 */
type QuestionType = {
    question_type?: string;
    options?: string[];
    min_score?: number;
    max_score?: number;
    question_idx?: number;
    question_text?: string;
};
type AnswerType = string | string[] | number | null | undefined;

const VoteResultChart: React.FC<{
    question: QuestionType,
    answers: AnswerType[]
}> = ({ question, answers }) => {
    // 单选/多选统计
    if (
        question.question_type === env.REACT_APP_QUESTION_TYPES[0].value ||
        question.question_type === env.REACT_APP_QUESTION_TYPES[1].value
    ) {
        const stat: { [key: string]: number } = {};
        question.options!.forEach((option: string) => { stat[option] = 0; });
        answers.forEach(ans => {
            if (typeof ans === "string") {
                stat[ans] = (stat[ans] ?? 0) + 1;
            } else if (Array.isArray(ans)) {
                ans.forEach((v: string) => { stat[v] = (stat[v] ?? 0) + 1; });
            }
        });
        const total = answers.length || 1;
        return (
            <div>
                <div style={{ marginBottom: 12 }}>
                    {question.options?.map((option: string, idx: number) => (
                        <div key={idx} style={{ display: "flex", alignItems: "center", marginBottom: 6 }}>
                            <div style={{ flex: 1 }}>{option}</div>
                            <div style={{ flex: 4, marginLeft: 8 }}>
                                <div style={{
                                    background: "#e3eeff",
                                    borderRadius: 8,
                                    height: 18,
                                    width: `${Math.max((stat[option] / total) * 90, 4)}%`,
                                    minWidth: 10,
                                    display: "inline-block"
                                }}>
                                    <span style={{
                                        marginLeft: 6,
                                        color: "#3052d1",
                                        fontWeight: 600
                                    }}>{stat[option] || 0}</span>
                                </div>
                            </div>
                            <div style={{ marginLeft: 10, color: "#888" }}>
                                {((stat[option] / total) * 100).toFixed(1)}%
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    // 打分题统计
    if (question.question_type === env.REACT_APP_QUESTION_TYPES[3].value) {
        const validNums = answers.filter(a => typeof a === "number");
        const avgScore =
            validNums.length > 0
                ? validNums.reduce((a: number, b: number) => a + b, 0) / validNums.length
                : 0;
        return (
            <div style={{ margin: "18px 0" }}>
                <Progress
                    percent={validNums.length > 0 && question.max_score !== undefined && question.min_score !== undefined
                        ? ((avgScore - question.min_score) / (question.max_score - question.min_score)) * 100
                        : 0}
                    format={() => `平均分：${avgScore.toFixed(2)}`}
                    status="active"
                />
                <div style={{ color: "#888", marginTop: 6, fontSize: 14 }}>
                    有效填写人数：{validNums.length}
                </div>
            </div>
        );
    }
    // 填空题
    if (question.question_type === env.REACT_APP_QUESTION_TYPES[2].value) {
        return <div style={{ color: "#888" }}>（文本题不展示统计图）</div>
    }
    return <p>未知题型</p>
}

/** 结果展示弹窗 */
const VoteResultList = ({ modalRef, voteInfo }: { modalRef: React.RefObject<ModalRef | null>, voteInfo: VoteInfo }) => {
    const intervalId = React.useRef<number | NodeJS.Timeout>(0);
    const [refreshInterval, setRefreshInterval] = React.useState(10000);
    const [refreshTime, setRefreshTime] = React.useState(0);
    const [submissions, setSubmissions] = React.useState<VoteSubmissionInfo[]>([]);

    const refresh = () => {
        voteResultRequest(voteInfo).then(async response => {
            const voteResultResponse
                : VoteResultResponse = await response.json();
            if (response.ok) {
                setSubmissions(voteResultResponse.results!);
            }
            else throw voteResultResponse.error;
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }))
    };

    React.useEffect(() => {
        setRefreshTime(Date.now())
    }, []);
    React.useEffect(refresh, [refreshTime, modalRef, voteInfo]);

    React.useEffect(() => {
        clearInterval(intervalId.current);
        intervalId.current = setInterval(() => setRefreshTime(Date.now()), refreshInterval);
        return () => clearInterval(intervalId.current);
    }, [refreshInterval]);

    return (
        <div style={{ minWidth: 350, maxWidth: 600, padding: 8 }}>
            <div style={{ textAlign: "center", marginBottom: 12 }}>
                <BarChartOutlined style={{ color: "#722ed1", fontSize: 32 }} />
                <div style={{ fontWeight: 700, fontSize: 20, marginTop: 8 }}>
                    问卷统计 - {voteInfo.title}
                </div>
                <div style={{ color: "#888", fontSize: 14, marginTop: 2 }}>
                    有效提交：{submissions.length}
                </div>
            </div>
            <Divider style={{ margin: "8px 0" }} />
            <Form.Item label="刷新间隔（毫秒）" style={{ marginBottom: 4 }}>
                <InputNumber
                    min={1000}
                    max={2147483647}
                    defaultValue={10000}
                    onChange={i => i && setRefreshInterval(i)} />
            </Form.Item>
            <div style={{ color: "#888", fontSize: 13, marginBottom: 8 }}>
                刷新时间：{new Date(refreshTime).toLocaleString()}
            </div>
            <List
                size="small"
                dataSource={voteInfo.questions}
                style={{ background: "#fafaff", borderRadius: 8, padding: 8 }}
                renderItem={question => {
                    // 当前题目所有作答
                    const now_answers = submissions.map(submission =>
                        submission.answers?.find(answer => answer.question_idx === question.question_idx)?.answer
                    );
                    return (
                        <Card
                            size="small"
                            key={question.question_idx}
                            style={{
                                borderRadius: 8,
                                marginBottom: 12,
                                background: "#fff",
                                boxShadow: "0 1px 4px rgba(100,0,200,0.06)",
                                transition: "box-shadow 0.2s",
                                padding: "8px 0"
                            }}
                            title={
                                <div>
                                    <Tag color="purple" style={{ marginRight: 8 }}>
                                        {env.REACT_APP_QUESTION_TYPES.find(type => type.value === question.question_type)?.label}
                                    </Tag>
                                    <span style={{ color: "#333", wordBreak: "break-word", whiteSpace: "pre-line" }}>
                                        {question.question_idx! + 1} . {question.question_text}
                                    </span>
                                </div>
                            }
                        >
                            <VoteResultChart question={question} answers={now_answers} />
                        </Card>
                    );
                }}
            />
        </div>
    )
}

/** 已填写弹窗，美化视觉风格，分卡片、分段、头像、色块、清晰分隔 */
const VoteSubmissionsList = ({ modalRef, voteInfo }: { modalRef: React.RefObject<ModalRef|null>, voteInfo: VoteInfo }) => {
    const [users, setUsers] = React.useState<Map<number,UserInfo>>(new Map());
    const [answers, setAnswers] = React.useState<VoteSubmissionInfo[]>([]);

    React.useEffect(() => {
        voteResultRequest(voteInfo).then(async response => {
            const voteResultResponse
                : VoteResultResponse = await response.json();
            if (response.ok) {
                setAnswers(voteResultResponse.results!);
                voteResultResponse.results!.forEach(submission=>{
                    userGetByIdRequest({id:submission.user_id}).then(async r=>{
                        const userGetByIdResponse:
                            UserGetByIdResponse = await r.json();
                        console.log(userGetByIdResponse);
                        if(r.ok) {
                            setUsers(users=>{
                                const new_users = new Map(users);
                                new_users.set(userGetByIdResponse.user_info!.id!,
                                              userGetByIdResponse.user_info!);
                                return new_users;
                            })
                        }
                    })
                })
            }
            else throw voteResultResponse.error;
        }).catch(e => modalRef.current!.openModal({
            content: typeof e==="string"? e:JSON.stringify(e)
        }))
    }, [modalRef, voteInfo]);

    // 获取用户头像（如有）
    const getUserAvatar = (user: UserInfo | undefined) => (
        <span style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "#f3eafd",
            display: "inline-block",
            textAlign: "center",
            lineHeight: "36px",
            fontWeight: 700,
            color: "#722ed1"
        }}>
            {user?.username?.[0]?.toUpperCase() || "?"}
        </span>
    );

    return (
        <div
            style={{
                padding: 0,
                borderRadius: 16,
                background: "#fafaff",
                minWidth: 340,
                maxWidth: 540,
                margin: "0 auto"
            }}
        >
            <div style={{ textAlign: "center", padding: 24, borderRadius: "16px 16px 0 0", background: "#fff" }}>
                <OrderedListOutlined style={{ color: "#722ed1", fontSize: 32 }} />
                <div style={{ fontWeight: 700, fontSize: 22, marginTop: 8, letterSpacing: 1 }}>
                    已填写问卷
                </div>
                <div style={{ color: "#722ed1", fontWeight: 500, fontSize: 16, margin: "4px 0 2px 0" }}>
                    {voteInfo.title}
                </div>
                <div style={{ color: "#888", fontSize: 13 }}>
                    共 <span style={{ color: "#3052d1", fontWeight: 600 }}>{answers.length}</span> 份
                </div>
            </div>
            <Divider style={{ margin: "0 0 10px 0" }} />
            <List
                size="small"
                style={{ background: "transparent", padding: "0 16px 16px 16px" }}
                pagination={{
                    position: "top",
                    align: "center",
                    simple: true,
                    pageSize: 1,
                    style: { margin: '8px 0' }
                }}
                dataSource={answers}
                renderItem={(answer, idx) => {
                    const user = users.get(answer.user_id!);
                    return (
                        <Card
                            key={idx}
                            style={{
                                borderRadius: 12,
                                marginBottom: 8,
                                background: "#fff",
                                boxShadow: "0 2px 8px 0 rgba(120, 34, 180, 0.06)",
                                border: "none"
                            }}
                            styles={{ body:{padding: "20px 14px 14px 14px"} }}
                        >
                            <Row align="middle" style={{ marginBottom: 12 }}>
                                <Col flex="36px">
                                    {getUserAvatar(user)}
                                </Col>
                                <Col flex="auto" style={{ marginLeft: 12 }}>
                                    <span style={{ fontWeight: 600, fontSize: 16, color: "#3052d1" }}>
                                        {user?.username || "匿名用户"}
                                    </span>
                                    <span style={{
                                        color: "#aaa",
                                        fontSize: 13,
                                        marginLeft: 10
                                    }}>
                                        {user?.email && <>{user.email}</>}
                                    </span>
                                </Col>
                            </Row>
                            <Divider style={{ margin: "10px 0" }} />
                            <List
                                size="small"
                                dataSource={voteInfo.questions?.toSorted(
                                    (a, b) => a.question_idx! - b.question_idx!
                                )}
                                renderItem={question => (
                                    <List.Item
                                        style={{
                                            borderRadius: 7,
                                            marginBottom: 7,
                                            background: "#f8f2fa",
                                            border: "1px solid #e7e3f3",
                                            boxShadow: "0 1px 2px rgba(160,105,180,0.04)",
                                            padding: "8px 12px",
                                            alignItems: "flex-start"
                                        }}
                                    >
                                        <div style={{ flex: 1 }}>
                                            <Tag color="purple" style={{ marginRight: 8 }}>
                                                {env.REACT_APP_QUESTION_TYPES.find(type => type.value === question.question_type)?.label}
                                            </Tag>
                                            <span style={{ color: "#333", fontWeight: 500 }}>
                                                {question.question_idx! + 1}. {question.question_text}
                                            </span>
                                        </div>
                                        <div style={{
                                            color: "#3052d1",
                                            fontWeight: 600,
                                            paddingLeft: 10,
                                            maxWidth: 180,
                                            wordBreak: "break-all"
                                        }}>
                                            {(() => {
                                                const ans = answer.answers![question.question_idx!]?.answer;
                                                if (ans === undefined || ans === "" || ans === null)
                                                    return <span style={{ color: "#aaa" }}>未填写</span>;
                                                if (Array.isArray(ans))
                                                    return ans.length === 0
                                                        ? <span style={{ color: "#aaa" }}>未选择</span>
                                                        : ans.join("、");
                                                return String(ans);
                                            })()}
                                        </div>
                                    </List.Item>
                                )}
                            />
                        </Card>
                    );
                }}
            />
        </div>
    )
}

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
                        问卷列表
                    </Title>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                        <Button
                            size="middle"
                            type="primary"
                            style={{
                                fontWeight: 600,
                                background: "linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116))",
                                border: "none",
                                letterSpacing: 2,
                                fontSize: 16 }}
                            onClick={() => modalRef.current!.openModal({
                                content: <VoteForm
                                    header="创建新问卷"
                                    modalRef={modalRef}
                                    request={voteCreateRequest}
                                    initialValue={{}} />,
                                footer: <></>
                            })}
                        >创建新问卷</Button>
                    </div>
                    <MultiPageList<VoteInfo>
                        request={voteGetRequest}
                        onError={e => modalRef.current!.openModal({
                            content: typeof e==="string"? e:JSON.stringify(e)
                        })}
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
                                <Col span={5} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.title}</Col>
                                <Col span={5} style={{ textAlign: 'center', color: (!item.is_published) ? "#faad14" : item.is_closed ? "#d4380d" : "#52c41a" }}>
                                    {(!item.is_published) ? "未发布" : item.is_closed ? "已截止" : "进行中"}
                                </Col>
                                <Col span={7} style={{ textAlign: 'center' }}>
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
                                                                    <span style={{ color: item.is_published && !item.is_closed ? "#52c41a" : item.is_closed ? "#d4380d" : "#faad14", fontWeight: 600 }}>
                                                                        {item.is_published && !item.is_closed ? "可填写" : (item.is_closed ? "已截止" : "未发布")}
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
                                                                                                marginLeft: 12 // 左侧间距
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
                                            />
                                        </Tooltip>
                                        <Tooltip title="截止问卷">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<StopOutlined />}
                                                style={{
                                                    color: item.is_closed || !item.is_published ? "#bfbfbf" : "#faad14",
                                                    cursor: item.is_closed || !item.is_published ? "not-allowed" : "pointer",
                                                    opacity: item.is_closed || !item.is_published ? 0.5 : 1,
                                                }}
                                                disabled={item.is_closed || !item.is_published}
                                                onClick={() => {
                                                    if (item.is_closed || !item.is_published) return;
                                                    modalRef.current!.openModal({
                                                        content: `确认要截止问卷"${item.title}"的收集吗?`,
                                                        footer: <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                            <Button type="primary" onClick={() => voteCloseRequest(item)
                                                                .then(response => handleMessageErrorResponse(modalRef.current!, response, "/vote/manage"))
                                                                .catch(e => modalRef.current!.openModal({
                                                                    content: typeof e==="string"? e:JSON.stringify(e)
                                                                }))}>
                                                                确定
                                                            </Button>
                                                            <Button onClick={() => modalRef.current!.setIsModalOpen(false)}>取消</Button>
                                                        </div>,
                                                    });
                                                }}
                                            />
                                        </Tooltip>
                                        <Tooltip title="删除问卷">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<DeleteOutlined />}
                                                danger
                                                onClick={() => {
                                                    modalRef.current!.openModal({
                                                        content: `确认要删除问卷"${item.title}"吗?`,
                                                        footer: <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                            <Button type="primary" danger onClick={() => voteDeleteRequest(item)
                                                                .then(response => handleMessageErrorResponse(modalRef.current!, response, "/vote/manage"))
                                                                .catch(e => modalRef.current!.openModal({
                                                                    content: typeof e==="string"? e:JSON.stringify(e)
                                                                }))}>
                                                                确定
                                                            </Button>
                                                            <Button onClick={() => modalRef.current!.setIsModalOpen(false)}>取消</Button>
                                                        </div>,
                                                    });
                                                }}
                                            />
                                        </Tooltip>
                                        <Tooltip title="查看统计">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<BarChartOutlined />}
                                                style={{ color: "#722ed1" }}
                                                onClick={() => modalRef.current!.openModal({
                                                    content: <VoteResultList
                                                        modalRef={modalRef}
                                                        voteInfo={item} />,
                                                    footer: <></>
                                                })}
                                            />
                                        </Tooltip>
                                        <Tooltip title="查看填写列表">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<OrderedListOutlined />}
                                                style={{ color: "#3052d1" }}
                                                onClick={() => modalRef.current!.openModal({
                                                    content: <VoteSubmissionsList
                                                        key={item.id}
                                                        modalRef={modalRef}
                                                        voteInfo={item} />,
                                                    footer: <></>
                                                })}
                                            />
                                        </Tooltip>
                                        <Tooltip title="发布问卷">
                                            <Button
                                                size="small"
                                                type="text"
                                                style={{
                                                    color: item.is_published && !item.is_closed ? "#bfbfbf" : "#52c41a",
                                                    cursor: item.is_published && !item.is_closed ? "not-allowed" : "pointer",
                                                    opacity: item.is_published && !item.is_closed ? 0.5 : 1,
                                                }}
                                                icon={<EditOutlined />}
                                                disabled={item.is_published && !item.is_closed}
                                                onClick={() => {
                                                    if (item.is_published && !item.is_closed) return;
                                                    modalRef.current!.openModal({
                                                        content: `确认要发布问卷"${item.title}"吗?`,
                                                        footer: <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                            <Button type="primary" onClick={() => votePublishRequest(item)
                                                                .then(response => handleMessageErrorResponse(modalRef.current!, response, "/vote/manage"))
                                                                .catch(e => modalRef.current!.openModal({
                                                                    content: typeof e==="string"? e:JSON.stringify(e)
                                                                }))}>
                                                                确定
                                                            </Button>
                                                            <Button onClick={() => modalRef.current!.setIsModalOpen(false)}>取消</Button>
                                                        </div>,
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
                </Card>
            </div>
        </TemplateLayout>
    );
};

export default App;
