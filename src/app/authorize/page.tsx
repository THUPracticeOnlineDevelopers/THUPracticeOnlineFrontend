"use client"
import '@ant-design/v5-patch-for-react-19';
import React from 'react';
import type { FormProps } from 'antd';
import { Button, Form, Typography, Layout, Space, Divider } from 'antd';
import { LoginOutlined } from '@ant-design/icons';
import { ModalRef, UserInfo } from '../../utils/types'
import { FormItem, handleMessageErrorResponse, ModalInfo } from '@/utils/items';
import { patternDescriptions, patterns } from '@/utils/patterns';
import { userLoginRequest } from '@/utils/requests';
import  Image from 'next/image'

const { Header, Content } = Layout;
const { Link } = Typography;

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    const onFinish: FormProps<UserInfo>['onFinish'] = async (userInfo) => {
        const identity = userInfo.username!;
        userInfo.username = undefined;
        if(new RegExp(patterns.username).test(identity)) (userInfo.username = identity);
        if(new RegExp(patterns.email).test(identity)) (userInfo.email= identity);
        if(new RegExp(patterns.phone_number).test(identity)) (userInfo.phone_number= identity);
        if(new RegExp(patterns.student_id).test(identity)) (userInfo.student_id= identity);

        userLoginRequest(userInfo)
            .then(async response => handleMessageErrorResponse(modalRef.current!,response,"/"))
            .catch(e => modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            }))
    };

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f58267, #f8c94c)', alignItems: 'center'}}>
      <Header style={{ padding: '20px', background: 'transparent'}}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Image src="/logo_department.png" alt="系徽" width={50} height={50} style={{marginRight: 10}} />
          <div style={{fontSize: 30, fontWeight: "bold"}}>清华大学计算机科学与技术系</div>
        </div>
      </Header>
      <Content style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}>
          <Form
          name="basic"
          layout="vertical"
          style={{ 
            width: 800,
            height: 600,
            background: '#f3dcd4', 
            borderRadius: 10, 
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '10%'
          }}
          initialValues={{ remember: true }}
          onFinish={onFinish}
          autoComplete="off"
          >
            <Space direction="vertical" size="large" style={{ display: 'flex' }}>
            <div style={{ color: '#8B0000', marginBottom: 20, textAlign: 'center' }}>
              <Space>
                <div style={{fontSize: 30 }}>您即将登录</div>
                <LoginOutlined style={{fontSize: 30 }}/>
                <div style={{fontSize: 30 }}>酒井实践在线</div>
              </Space>
            </div>
            <Divider style={{borderColor: "black"}}/>
            <Space  direction="vertical" size="small" style={{ display: 'flex' }}>
              <FormItem label="用户名/清华邮箱/学号/手机号" name="username" required pattern={
                  [
                      patterns.username,
                      patterns.email,
                      patterns.student_id,
                      patterns.phone_number,
                  ].join("|")}
                  format="用户名,清华邮箱,清华学号,手机号其一"
                  placeholder="用户名、邮箱、学号或手机号"/>
              <FormItem label="密码" name="password" required pattern={patterns.mima}
                  format={patternDescriptions.mima}
                  placeholder="密码"/>
            </Space>
            <Button type="primary" style={{ opacity: 0.7 }} htmlType="submit" block>
              登录
            </Button>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div>没有账户？</div>
              <Link href="/authorize/register">立即注册</Link>
            </div>
          </Space>
          </Form>
          <ModalInfo ref={modalRef}/>
      </Content>
    </Layout>
  );
};

export default App;
