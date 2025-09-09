import React, {ReactNode, RefObject, useEffect, useRef, useState } from 'react';
import '@ant-design/v5-patch-for-react-19';
import { Button, Modal, Card, Typography, Form, DatePicker, Input, Space, Checkbox, List, Col, Divider, Select, Row } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { ApprovalInfo, DetachmentInfo, GetListResponse, ListInfo, MessageErrorResponse, ModalArgs, ModalFooterProps, ModalRef, NoticeInfo, UserInfo } from '@/utils/types';
import { patternDescriptions, patterns } from '@/utils/patterns';
import {detachmentListRequest, detachmentListValidRequest, noticeGetRequest, userGetRequest} from './requests';
import CryptoJS from 'crypto-js';

const { Title } = Typography;
const { Search } = Input;

export const sha256 = (message:string) => CryptoJS.SHA256(message);

export const handleMessageErrorResponse =
    async (modalRef:ModalRef,response:Response,href?:string) => {
    const messageErrorResponse:
        MessageErrorResponse = (("json" in response) && (typeof response.json === "function"))?
            await response.json():response;
    if(response.ok || (typeof messageErrorResponse.error === "undefined")) {
        const msg = messageErrorResponse.message;
        if(msg) {
            modalRef.openModal({
                href:href,
                content:typeof msg==="string"? msg:JSON.stringify(msg)
            })
        }
    }
    else {
        const err = messageErrorResponse.error || "网络错误";
        modalRef.openModal({
            content:typeof err==="string"? err:JSON.stringify(err)
        })
    }
}

function parseFileNameFromContentDisposition(contentDisposition:string) {
    let filename=contentDisposition.split(";")
        .map(s=>s.trim())
        .find(s=>s.toLowerCase().startsWith("filename*="))
        ?.substring("filename*=".length) || "文件";
    if(filename.startsWith("UTF-8''")) {
        filename = filename.replace("UTF-8''", "");
        const uint8Array = new Uint8Array(atob(filename).split('').map(char => char.charCodeAt(0)));
        filename = new TextDecoder("utf-8").decode(uint8Array);
    }
    return filename;
}

export const handleFileDownload = 
    async (response:Response) => {
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    const contentDisposition = response.headers.get("Content-Disposition");
    console.log(contentDisposition);
    const filename = contentDisposition?
        parseFileNameFromContentDisposition(contentDisposition):"文件";
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}

export const NoticeList:React.FC<{
        children?:(item:NoticeInfo)=>React.ReactNode,
        modalRef:React.RefObject<ModalRef|null>}> =
    ({children,modalRef}) => {

    return (<MultiPageList<NoticeInfo>
        request={noticeGetRequest}
        onError={e=>modalRef.current!.openModal({
            content:e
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
                    <Col span={12} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.title}</Col>
                    <Col span={12} style={{ textAlign: 'center' }}>{children && children(item)}</Col>
                </List.Item>
            )
        }
    />);
};

export const DetachmentList: React.FC<{
    children?: (item: DetachmentInfo) => React.ReactNode,
    modalRef: React.RefObject<ModalRef | null>
    header?: string
}> = ({ children, modalRef, header }) => {
    const [onlyValid, setOnlyValid] = React.useState(false);
    const [search, setSearch] = React.useState("");

    return (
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
                {header}
            </Title>
            <Row style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <Col span={4}><Checkbox
                    style={{ fontSize: 16 }}
                    onChange={e => setOnlyValid(e.target.checked)}
                    checked={onlyValid}
                >
                    只看进行中
                </Checkbox></Col>
                <Col span={20}>
                    <Search placeholder="搜索支队" onSearch={(s)=>setSearch(s)}/>
                </Col>
            </Row>
            <MultiPageList<DetachmentInfo>
                request={onlyValid ? detachmentListValidRequest : detachmentListRequest}
                onError={e => modalRef.current!.openModal({ content: e })}
                header={<></>}
                filter={item=>!search || item.name?.includes(search) || search.includes(item.name!)}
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
                        <Col span={8} style={{ textAlign: 'center', fontWeight: 500, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.name}</Col>
                        <Col span={8} style={{ textAlign: 'center', color: item.valid ? "#52c41a" : "#d4380d" }}>
                            {item.valid ? "进行中" : "已停用"}
                        </Col>
                        <Col span={8} style={{ textAlign: 'center' }}>{children && children(item)}</Col>
                    </List.Item>
                )}
            />
        </Card>
    );
};

export const ModalFooter:React.FC<ModalFooterProps> = (props) => {
    return (
        <>
            <Button
                type="primary"
                key="ok"
                onClick={props.onOk}
                {...props.href? {href:props.href}:{}}>
                确认
            </Button>
            <Button
                key="cancel"
                onClick={props.onCancel}>
                取消
            </Button>
        </>
    );
};

export const ModalInfo = React.forwardRef<ModalRef,{ref:RefObject<ModalRef|null>}>((_,ref) => {
    const [isModalOpen,setIsModalOpen] = React.useState(false);
    const [content,setContent] = React.useState<React.ReactNode>("");
    const [footer,setFooter] = React.useState<React.ReactNode>("");
    const [modalHref,setModalHref] = React.useState<string>("");

    const openModal = (args:ModalArgs) => {
        setModalHref(args.href||"");
        setContent(args.content);
        setFooter(args.footer);
        setIsModalOpen(true);
    };
    React.useImperativeHandle(ref, ()=>({
        openModal:openModal,
        setIsModalOpen:setIsModalOpen
    }));

    return (
        <Modal open={isModalOpen}
            onCancel={()=>setIsModalOpen(false)}
            footer={footer? footer:<ModalFooter
                onOk={()=>setIsModalOpen(false)}
                onCancel={()=>setIsModalOpen(false)}
                href={modalHref}/>}>
            {content}
        </Modal>
    );
});

ModalInfo.displayName = "ModalInfo";

type FormItemProps = {
    label?: string;
    name: "username" |
        "email" |
        "student_id" |
        "phone_number" |
        "password" |
        "verification_code" |
        "name" |
        "title" |
        "content" |
        "sender" |
        "link" |
        "message" |
        "sender_name" |
        "research" |
        "province" |
        "city" |
        "date" |
        number |
        (string | number)[];
    required?: boolean;
    pattern?: string;
    format?: string;
    placeholder?: string;
    initialValue?: string;
    disabled?: boolean;
};

export const FormItem: React.FC<FormItemProps> = (props) => {
    return (<Form.Item<UserInfo | DetachmentInfo | ApprovalInfo | string[]>
          initialValue={props.initialValue}
          label={props.label}
          name={props.name}
          rules={[
            {
                required: props.required,
                message: `请输入${props.label || "字段"}!`
            },
            {
                pattern: props.pattern===undefined ? undefined:new RegExp(props.pattern),
                message: `${props.label || "字段"}不符合格式! 需为${props.format}`
            }
          ]}
        >
        {props.name=="password" ?
            <Input.Password
                disabled={props.disabled}
                placeholder={props.placeholder}/>:
            <Input
                disabled={props.disabled} 
                placeholder={props.placeholder}/>}
    </Form.Item>);
}

type FormListProps = {
    label?: string;
    name: string;
    required?: boolean;
    pattern?: string;
    format?: string;
    placeholder?: string;
    errorCallback?: (msg:string)=>void;
    disabled?:boolean;
    renderField?:(field:{key:number,name:number})=>ReactNode;
    renderItem?:(name:number)=>ReactNode;
};

export const FormList: React.FC<FormListProps> = (props) => {
    return (
        <Form.Item label={props.label} required={props.required}>
            <Form.List name={props.name}>
            {(fields, { add, remove }) => (
                <>
                {fields.map(({key,name}) => (
                    props.renderField? props.renderField({key,name}) :
                    <Space key={key}>
                        {
                            props.renderItem? props.renderItem(name) :
                            <FormItem
                                required
                                name={name}
                                pattern={props.pattern}
                                disabled={props.disabled}
                                format={props.format}/>
                        }
                        <MinusCircleOutlined onClick={() => {
                            if(props.disabled) return;
                            if(fields.length > 1 || !props.required) {
                                remove(name)
                            }
                            else {
                                props.errorCallback!(`至少需要一个${props.label || "字段"}`);
                            }
                        }} />
                    </Space>
                ))}
                <Form.Item>
                    <Button
                        disabled={props.disabled}
                        type="dashed"
                        onClick={() => add()}
                        block icon={<PlusOutlined />}>
                        {`添加${props.label || "字段"}`}
                    </Button>
                </Form.Item>
                </>
            )}
            </Form.List>
        </Form.Item>
    );
}

const {RangePicker} = DatePicker;

type DetachmentInfoFormProps = {
    initialValue?: DetachmentInfo;
    onFinish: (result:DetachmentInfo)=>void;
    onFinishFailed: (error:string)=>void;
    style?: React.CSSProperties;
    header?: string;
    modify?: boolean;
};

export const DetachmentInfoForm:React.FC<DetachmentInfoFormProps> =
    ({initialValue,onFinish,onFinishFailed,style,header,modify}) => {
    const modalRef = useRef<ModalRef>(null);
    const [users, setUsers] = useState<UserInfo[]>([]);

    useEffect(() => {
        getAllMultiPageList<UserInfo>(modalRef,userGetRequest)
        .then(async users_now => {
            setUsers(users_now);
        }).catch(e => {
            modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            });
        });
    }, []);

    return (
        <Form
        name="basic"
        layout="vertical"
        style={style}
        initialValues={{...initialValue, remember: true }}
        onFinish={(detachmentInfo:DetachmentInfo) => {
            if(!detachmentInfo.detachment_member) {
                detachmentInfo = {
                    ...detachmentInfo,
                    detachment_member:[],
                }
            }
            onFinish(detachmentInfo);
        }}
        onFinishFailed={e=>onFinishFailed(JSON.stringify(e))}
        autoComplete="off"
            >
            <div style={{ color: '#8B0000', textAlign: 'center' }}>
                <div style={{fontSize: 24 }}>{header}</div>
            </div>
            <Divider style={{borderColor: "black"}}/>
            <FormItem required
                label="支队名称"
                name="name"
                pattern={patterns.detachment_name}
                format={patternDescriptions.detachment_name}/>
            <Form.Item required label="起止日期" name="date">
                <RangePicker required/>
            </Form.Item>
            <FormList
                required
                label="支队长"
                name="detachment_leader"
                disabled={modify}
                pattern={patterns.username}
                format={patternDescriptions.username}
                renderItem={name =>
                    <Form.Item
                        required
                        name={name}
                        rules={[{ required: true, message: '请选择支队长' }]}
                    >
                        <Select
                            style={{ width: '160px' }}
                            showSearch
                            options={users.map(user => ({ label: user.username, value: user.username }))}
                            placeholder="选择支队长"
                        ></Select>
                    </Form.Item>
                }
                errorCallback={e=>onFinishFailed(e)}/>
            <FormList
                label="支队员"
                name="detachment_member"
                pattern={patterns.username}
                format={patternDescriptions.username}
                renderItem={name =>
                    <Form.Item
                        required
                        name={name}
                        rules={[{ required: true, message: '请选择支队员' }]}
                    >
                        <Select
                            style={{ width: '160px' }}
                            showSearch
                            options={users.map(user => ({ label: user.username, value: user.username }))}
                            placeholder="选择支队员"
                        ></Select>
                    </Form.Item>
                }/>
            <Button
                type="primary"
                style={{ opacity: 0.7 }}
                htmlType="submit" block>
                提交
            </Button>
        </Form>
    );
};


export const getAllMultiPageList =
    async <ItemType extends ListInfo>(modalRef:React.RefObject<ModalRef | null>,request:(page:number)=>Promise<Response>) => {
    const result = [];
    try{
        for(let i=1;;++i) {
            const response = await request(i);
            const requestResponse:GetListResponse<ItemType>
                = await response.json();
            if(response.ok) {
                result.push(...requestResponse.results!);
                if(!requestResponse.next) {
                    break;
                }
            }
            else throw requestResponse.error;
        }
    }
    catch(e){
        modalRef.current!.openModal({
            content:JSON.stringify(e)
        });
    }
    return result;
};

export type MultiPageListProps<ItemType extends ListInfo> = {
    header:ReactNode;
    filter?:(item:ItemType)=>boolean;
    request:(page:number)=> Promise<Response>;
    onError:(error:string)=>void;
    renderItem:(item:ItemType,index:number)=>ReactNode;
};

export const MultiPageList =
    <ItemType extends ListInfo>(props:MultiPageListProps<ItemType>) => {
    const [total,setTotal] = React.useState(0);
    const [data,setData] = React.useState<ItemType[] | undefined>();
    
    const onPageChange = React.useCallback((page:number)=>{
        props.request(page).then(async response => {
            const requestResponse:GetListResponse<ItemType>
                = await response.json();
            if(response.ok) {
                setTotal(requestResponse.count!);
                setData(requestResponse.results);
            }
            else {
                throw requestResponse.error!;
            }
        }).catch(e=>props.onError(e));
    },[props]);
    React.useEffect(()=>onPageChange(1),[onPageChange]);

    return <List
        header={props.header}
        dataSource={props.filter? data?.filter(props.filter):data}
        renderItem={props.renderItem}
        pagination={{
            position:"bottom",
            align:"center",
            total:total,
            onChange:onPageChange,
            responsive:true,
            hideOnSinglePage:true,
            showQuickJumper:true,
        }}
    />;
};
