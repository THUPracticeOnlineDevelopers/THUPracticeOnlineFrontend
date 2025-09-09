import React from 'react';
import { Layout, Space, Button } from 'antd';
import Image from 'next/image';
import { createStyles } from 'antd-style';

const { Header, Footer } = Layout;

const layoutStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
};

const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#fff',
    height: 64,
    paddingInline: 20,
    background: 'linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116))',
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 1000,
};

const footerStyle: React.CSSProperties = {
    textAlign: 'center',
    color: '#fff',
    background: 'linear-gradient(135deg,rgb(102, 8, 116),rgb(217, 51, 121))',
    height: 64,
};

const leftHeaderStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
};

const titleStyle: React.CSSProperties = {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
};

const rightHeaderStyle: React.CSSProperties = {
    marginRight: 20,
};

export const contentStyle: React.CSSProperties = {
    textAlign: 'center',
    height: 'calc(100vh - 64px)',
    lineHeight: '120px',
    color: '#000',
    background: 'linear-gradient(rgba(156, 181, 222, 0.7),rgb(231, 231, 231, 0.7))',
    display: 'flex',
    justifyContent: 'center',
    paddingTop: '64px'
};

export const siderStyle: React.CSSProperties = {
    textAlign: 'center',
    height: 'calc(100vh - 64px)',
    lineHeight: '120px',
    color: '#fff',
    background: 'linear-gradient(rgba(156, 181, 222, 0.7),rgb(231, 231, 231, 0.7))',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: '64px'
  };

export const useStyle = createStyles(({ prefixCls, css }) => ({
    linearGradientButton: css`
      &.${prefixCls}-btn-primary:not([disabled]):not(.${prefixCls}-btn-dangerous) {
        > span {
          position: relative;
        }
  
        &::before {
          content: '';
          background: linear-gradient(135deg,rgb(217, 51, 121),rgb(102, 8, 116));
          position: absolute;
          inset: -1px;
          opacity: 1;
          transition: all 0.3s;
          border-radius: inherit;
        }
  
        &:hover::before {
          opacity: 0.7;
        }
      }
    `,
  }));

interface TemplateLayoutProps {
    children: React.ReactNode;
    rightHeaderContent?: React.ReactNode;
}

export const TemplateLayout: React.FC<TemplateLayoutProps> = ({ children, rightHeaderContent }) => (
    <Layout style={layoutStyle}>
        <Header style={headerStyle}>
            
                <div style={leftHeaderStyle}>
                    <div
                    style={{
                        borderRadius: "50%",
                        background:"linear-gradient(135deg, #fff 70%, #fff0f6 100%)",
                        width: 50,
                        height: 50,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 14,
                        boxShadow: "0 2px 8px 0 rgba(217,51,121,0.12)",
                    }}
                    >
                    <Image src="/logo_department.png" alt="系徽" width={50} height={50} priority />
                    </div>
                    <Button type="link" href="/" style={titleStyle}>酒井实践在线</Button>
                </div>
                <div style={rightHeaderStyle}>{rightHeaderContent}</div>
            
        </Header>
        {children}
        <Footer style={footerStyle}>
            <Space size={'large'}>
                <div>版权所有 © 清华大学计算机系团委实践组</div>   
                <div>技术支持：紫荆学生公寓二号楼604B</div>
            </Space>
        </Footer>
    </Layout>
);
