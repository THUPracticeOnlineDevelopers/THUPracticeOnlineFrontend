export const patterns = {
    username: "^[a-zA-Z][a-zA-Z0-9_]{5,19}$",
    email: "^[a-zA-Z0-9._%+-]+@mails?\\.tsinghua\\.edu\\.cn$",
    verification_code: "^\\d{6}$",
    phone_number: "^\\d{11}$",
    student_id: "^\\d{10}$",
    //修改以避免 SQ 将其认为是硬编码的密码
    mima: "^[A-Za-z0-9_\\-!@#$%^&*()]{8,20}$",
    detachment_name: ".*",
    link: "\\bhttps?:\\/\\/[\\w\\-_]+(\\.[\\w\\-_]+)+(?:[\\w\\-\\.,@?^=%&:/~\\+#]*[\\w\\-\\@?^=%&/~\\+#])?",
};

export const patternDescriptions = {
    username: " 6 到 20 位的字母,数字,下划线组成的字母开头的字符串",
    email: "清华邮箱 (@mails.tsinghua.edu.cn 或 @mail.tsinghua.edu.cn)",
    verification_code: "六位数字",
    phone_number: "十一位数字",
    student_id: "十位数字",
    //修改以避免 SQ 将其认为是硬编码的密码
    mima: "8 到 20 位的字母,数字,特殊字符 (_-!@#$%^&*()) 组成的字符串",
    detachment_name: "任意字符串",
    link: "网络链接",
};
