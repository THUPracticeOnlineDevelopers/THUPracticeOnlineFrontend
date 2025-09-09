"use client"
import '@ant-design/v5-patch-for-react-19';
import React from 'react';
import { Avatar, Button, ConfigProvider, Space, Layout, Card, Typography, List, Descriptions, DescriptionsProps } from "antd";
import {
  UnorderedListOutlined,
  PlusSquareOutlined,
  NotificationOutlined,
  SendOutlined,
  CheckCircleOutlined,
  IdcardOutlined,
  PhoneOutlined,
  FileTextOutlined,
  AuditOutlined,
  NodeIndexOutlined,
  BookOutlined,
  FileDoneOutlined,
  FileAddOutlined,
  EditOutlined,
  FileProtectOutlined,
  ScheduleOutlined,
  FormOutlined,
  ContainerOutlined,
  ProductOutlined,
  UserOutlined
} from '@ant-design/icons';
import { TemplateLayout, useStyle, contentStyle, siderStyle } from '@/utils/style';
import {userInfoRequest} from '@/utils/requests';
import {ModalInfo} from '@/utils/items';
import {ModalRef, UserInfoResponse} from '@/utils/types';

const { Content, Sider } = Layout;
const { Link, Title } = Typography;

const card = [
  {
    title: '支队列表',
    href: '/detachment',
    icon: <UnorderedListOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '支队创建',
    href: '/detachment/create',
    icon: <PlusSquareOutlined />,
    authorize: ["普通管理员","超级管理员"]
  },
  {
    title: '支队通知',
    href: '/notice',
    icon: <NotificationOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '通知发布',
    href: '/notice/send',
    icon: <SendOutlined />,
    authorize: ["普通管理员","超级管理员"]
  },
  {
    title: '通知确认情况',
    href: '/notice/query',
    icon: <CheckCircleOutlined />,
    authorize: ["普通管理员","超级管理员"]
  },
  {
    title: '用户权限管理',
    href: '/authorize/list',
    icon: <IdcardOutlined />,
    authorize: ["超级管理员"]
  },
  {
    title: '外联清单',
    href: '/connection',
    icon: <PhoneOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '推送申请',
    href: '/approval',
    icon: <FileTextOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '推送审核',
    href: '/approval/query',
    icon: <AuditOutlined />,
    authorize: ["普通管理员","超级管理员"]
  },
  {
    title: '推送审核流程管理',
    href: '/approval/manage',
    icon: <NodeIndexOutlined />,
    authorize: ["超级管理员"]
  },
  {
    title: '支队长手册',
    href: '/handbook',
    icon: <BookOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '公函模板管理',
    href: '/letter/template',
    icon: <FileDoneOutlined />,
    authorize: ["普通管理员","超级管理员"]
  },
  {
    title: '公函模板下载',
    href: '/letter',
    icon: <FileAddOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '公函填写',
    href: '/letter/fill',
    icon: <EditOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '公函盖章',
    href: '/letter/complete',
    icon: <FileProtectOutlined />,
    authorize: ["普通管理员","超级管理员"]
  },
  {
    title: '实践日报列表',
    href: '/log',
    icon: <ScheduleOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
  {
    title: '问卷管理',
    href: '/vote/manage',
    icon: <FormOutlined />,
    authorize: ["超级管理员"]
  },
  {
    title: '问卷填写',
    href: '/vote',
    icon: <ContainerOutlined />,
    authorize: ["普通用户","普通管理员","超级管理员"]
  },
];

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);
    const [userName,setUserName] = React.useState<string | null>("")
    const [userEmail,setUserEmail] = React.useState<string | null>("")
    const [userStuendID,setUserStudentID] = React.useState<string | null>("")
    const [userPhone,setUserPhone] = React.useState<string | null>("")
    const [userPermission,setUserPermission] = React.useState("");

    React.useEffect(() => {
        userInfoRequest().then(async response => {
            const userInfoResponse
                :UserInfoResponse = await response.json();
            if(response.ok) {
                const {username,email,student_id,phone_number,user_permission} = userInfoResponse['user-info']!;
                setUserPermission(user_permission!);
                setUserName(username!);
                setUserEmail(email!);
                setUserStudentID(student_id!);
                setUserPhone(phone_number!);
            }
            else throw userInfoResponse.error;
        }).catch(e=>modalRef.current!.openModal({
            content:typeof e==="string"? e:JSON.stringify(e)
        }))
    },[])

    const items: DescriptionsProps['items'] = [
    {
        key: '1',
        label: '用户名',
        children: userName,
        span: 'filled',
    },
    {
        key: '2',
        label: '邮箱',
        children: userEmail,
        span: 'filled',
    },
    {
        key: '3',
        label: '手机号',
        children: userPhone,
        span: 'filled',
    },
    {
        key: '4',
        label: '学号',
        children: userStuendID,
        span: 'filled',
    },
    {
        key: '5',
        label: '权限',
        children: userPermission,
        span: 'filled',
    },
    ];

    const { styles } = useStyle();
    const rightHeaderContent = (
        <ConfigProvider
            button={{
                className: styles.linearGradientButton,
            }}
        >
        <Space>
            <>
            {
                userPermission?
                    <Button type="primary" href="/authorize">切换账号</Button>
                    :
                    <Button type="primary" href="/authorize">登录</Button>
            }
            </>
        </Space>
        </ConfigProvider>
    );

    return (
        <TemplateLayout rightHeaderContent={rightHeaderContent}>
            <Layout>
                <Content style={contentStyle}>
                    <Card title={<Title style={{ fontSize: 24 }}><ProductOutlined /> 应用导航</Title>} style={{ paddingTop: '20px', flexGrow: 1, backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3)), url(/background.png)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                        <List
                            grid={{ gutter: 12, column: 3 }}
                            dataSource={card.filter(item=>(!item.authorize || item.authorize.includes(userPermission)))}
                            renderItem={(item) => (
                            <List.Item>
                                <Link href={item.href}>
                                    <Card hoverable style={{ fontSize: 16, background: 'rgba(255, 255, 255, 0.8)' }}>{item.icon} {item.title}</Card>
                                </Link>
                            </List.Item>
                            )}
                        />
                    </Card>
                </Content>
                <Sider width="30%" style={siderStyle}>
                    <Descriptions title={<Title style={{ fontSize: 24 }}><Avatar size={64} icon={<UserOutlined />} /></Title>} bordered items={items} style={{ paddingTop: '40%', flexGrow: 1 }}/>
                </Sider>
            </Layout>
            <ModalInfo ref={modalRef}></ModalInfo>
        </TemplateLayout>
    );
}

export default App;
