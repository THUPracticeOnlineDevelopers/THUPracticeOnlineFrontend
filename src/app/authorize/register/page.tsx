"use client"
import '@ant-design/v5-patch-for-react-19';
import React from 'react';
import type { FormProps } from 'antd';
import { Button, Form, Layout } from 'antd';
import { patternDescriptions, patterns } from '../../../utils/patterns';
import { UserInfo, ModalRef } from '../../../utils/types';
import { FormItem, handleMessageErrorResponse, ModalInfo } from '@/utils/items';
import { userSendEmailRequest, userRegisterRequest } from '@/utils/requests';
import  Image from 'next/image'

type FormSendEmailProps = {
    children: React.ReactNode;
    modalRef: React.RefObject<ModalRef | null>;
};

const FormSendEmail: React.FC<FormSendEmailProps> = ({ children, modalRef }) => {
    const [isEmailValidated,setIsEmailValidated] = React.useState(false);
    const [sendEmailCooling,setSendEmailCooling] = React.useState(0);
    const form = Form.useFormInstance();
    const email = Form.useWatch(["email"], form);

    React.useEffect(() => {
        if(sendEmailCooling > 0) {
            setTimeout(()=>{
                setSendEmailCooling(sendEmailCooling-1);
            },1000);
        }
    },[sendEmailCooling]);

    React.useEffect(() => {
        form.validateFields(["email"],{validateOnly: true})
            .then(() => setIsEmailValidated(true))
            .catch(() => setIsEmailValidated(false))
    },[form, email]);
    
    const sendEmail = async () => {
        setSendEmailCooling(60);
        userSendEmailRequest({"email": email})
            .then(async response => handleMessageErrorResponse(modalRef.current!,response))
            .catch(e => modalRef.current!.openModal({
                content: typeof e==="string"? e:JSON.stringify(e)
            }))
    };

    return (
      <Button disabled={!isEmailValidated || !!sendEmailCooling} onClick={sendEmail}>
        {children}{!!sendEmailCooling && ` (${sendEmailCooling})`}
      </Button>
    );
}

const { Header, Content } = Layout;

const App: React.FC = () => {
    const modalRef = React.useRef<ModalRef>(null);

    const onFinish: FormProps<UserInfo>['onFinish'] = async (userInfo) => {
        userRegisterRequest(userInfo)
            .then(async response => handleMessageErrorResponse(modalRef.current!,response,"/authorize"))
            .catch(e=>modalRef.current!.openModal({
                content:typeof e==="string"? e:JSON.stringify(e)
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
            height: 650,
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
            <FormItem label="用户名" name="username" required pattern={patterns.username}
                format={patternDescriptions.username}/>
            <FormItem label="邮箱" name="email" required pattern={patterns.email}
                format={patternDescriptions.email}/>
            <Form.Item label={null} name="send_verification_code">
                <FormSendEmail modalRef={modalRef}>发送验证码</FormSendEmail>
            </Form.Item>
            <FormItem label="邮箱验证码" name="verification_code" required pattern={patterns.verification_code}
                format={patternDescriptions.verification_code}/>
            <FormItem label="手机号" name="phone_number" pattern={patterns.phone_number}
                format={patternDescriptions.phone_number}/>
            <FormItem label="学号" name="student_id" pattern={patterns.student_id}
                format={patternDescriptions.student_id}/>
            <FormItem label="密码" name="password" required pattern={patterns.mima}
                format={patternDescriptions.mima}/>
            <Button type="primary" style={{ opacity: 0.7 }} htmlType="submit" block>
              注册
            </Button>
            <ModalInfo ref={modalRef}/>
          </Form>
      </Content>
    </Layout>
  );
};

export default App;
